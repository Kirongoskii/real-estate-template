"use client";

import React, { useEffect, useMemo, useState, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Calendar,
  Check,
  ChevronRight,
  Compass,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  CONTACT_EMAIL,
  PROPERTY_LISTINGS,
  RESIDENCE_TIERS,
  STUDIO_ADDRESS,
  WHATSAPP_NUMBER,
  formatKsh,
  formatKshCompact,
  formatUsd,
  type PropertyListing,
  type ResidenceTierId,
} from "@/lib/properties";
import AiConcierge from "@/components/AiConcierge";
import { MobileStickyCta } from "@/components/MobileStickyCta";

const TIER_PHOTOS: Record<ResidenceTierId, string> = {
  "Garden Townhouses": "/images/karen-villa.webp",
  "Mid-Rise 2BR Suites": "/images/tier-suite.webp",
  "Sky 3BR Residences": "/images/tier-sky.webp",
  "Duplex Penthouse": "/images/tier-penthouse.webp",
};

const NAV_LINKS = [
  { href: "#residences", label: "Homes" },
  { href: "#explorer", label: "Kibo Tower" },
  { href: "#amenities", label: "Amenities" },
  { href: "#calculator", label: "Payment plans" },
];

const AMENITIES = [
  {
    num: "01",
    title: "Heated Rooftop Infinity Pool",
    body: "25-metre cantilevered basalt lap pool overlooking the Westlands canopy and Ngong Hills skyline.",
  },
  {
    num: "02",
    title: "Private Residents' Timber Club",
    body: "Bespoke oak library lounge, private dining room, wine cellar lockers, and executive boardroom.",
  },
  {
    num: "03",
    title: "Borehole & Full Solar Hybrid",
    body: "Uninterrupted water filtration, solar microgrid backup, and acoustic-insulated full-load generators.",
  },
  {
    num: "04",
    title: "Diplomatic-Grade Security & EV",
    body: "Biometric lifts, round-the-clock security, a visitor concierge and electric car charging.",
  },
];

export default function KiboExperience() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);

  // Quick finder & portfolio filters
  const [locationFilter, setLocationFilter] = useState<string>("All");
  const [bedroomFilter, setBedroomFilter] = useState<string>("All");
  const [budgetFilter, setBudgetFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  // Modal detail
  const [activeListing, setActiveListing] = useState<PropertyListing | null>(null);

  // 3D Explorer synced state
  const [selectedTier, setSelectedTier] = useState<ResidenceTierId>("Sky 3BR Residences");

  // Calculator state
  const [calcPrice, setCalcPrice] = useState<number>(42000000);
  const [depositPct, setDepositPct] = useState<number>(20);
  const [planMode, setPlanMode] = useState<"offplan" | "mortgage">("offplan");
  const [mortgageRate, setMortgageRate] = useState<number>(13.8);
  const [mortgageYears, setMortgageYears] = useState<number>(15);

  // Viewing form state
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [viewingListing, setViewingListing] = useState("Riverside Canopy 3BR Sky Suite");
  const [preferredDate, setPreferredDate] = useState("2026-12-29");
  const [preferredSlot, setPreferredSlot] = useState("11:00 AM EAT");
  const [viewingBudget, setViewingBudget] = useState<number>(42000000);
  const [financingType, setFinancingType] = useState("Developer Off-Plan (0%)");
  const [viewingNotes, setViewingNotes] = useState("");
  const [viewStep, setViewStep] = useState<1 | 2>(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [confirmation, setConfirmation] = useState<{
    refCode: string;
    whatsappUrl: string;
    listingName: string;
    date: string;
    slot: string;
  } | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const activeTierObj = useMemo(
    () => RESIDENCE_TIERS.find((t) => t.id === selectedTier) || RESIDENCE_TIERS[2],
    [selectedTier]
  );

  // Sync 3D tier selection with viewing form
  function handleSelectTier(tier: ResidenceTierId, scrollToViewing = false) {
    setSelectedTier(tier);
    const tierData = RESIDENCE_TIERS.find((t) => t.id === tier);
    const matchingListing = PROPERTY_LISTINGS.find((p) => p.tier === tier);
    if (matchingListing) {
      setViewingListing(matchingListing.name);
      setViewingBudget(matchingListing.priceKsh);
      setCalcPrice(matchingListing.priceKsh);
    } else if (tierData) {
      setViewingBudget(tierData.priceKsh);
      setCalcPrice(tierData.priceKsh);
    }
    if (scrollToViewing) {
      document.getElementById("viewing")?.scrollIntoView({ behavior: "smooth" });
    }
  }

  // Filter listings
  const filteredListings = useMemo(() => {
    return PROPERTY_LISTINGS.filter((item) => {
      if (locationFilter !== "All" && item.location !== locationFilter) return false;
      if (bedroomFilter !== "All" && item.bedrooms !== Number(bedroomFilter)) return false;
      if (statusFilter !== "All" && item.status !== statusFilter) return false;
      if (budgetFilter === "under30" && item.priceKsh >= 30000000) return false;
      if (
        budgetFilter === "30to60" &&
        (item.priceKsh < 30000000 || item.priceKsh > 60000000)
      )
        return false;
      if (budgetFilter === "over60" && item.priceKsh <= 60000000) return false;
      return true;
    });
  }, [locationFilter, bedroomFilter, budgetFilter, statusFilter]);

  // Financial math
  const calcStats = useMemo(() => {
    const depositAmount = calcPrice * (depositPct / 100);
    const balance = calcPrice - depositAmount;
    const stampDuty = calcPrice * 0.04; // 4% Nairobi urban municipality
    const legalEstimate = calcPrice * 0.015;

    let monthlyInstallment = 0;
    if (planMode === "offplan") {
      monthlyInstallment = balance / 24;
    } else {
      const r = mortgageRate / 100 / 12;
      const n = mortgageYears * 12;
      monthlyInstallment =
        r > 0 ? (balance * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1) : balance / n;
    }

    return {
      depositAmount,
      balance,
      monthlyInstallment,
      stampDuty,
      legalEstimate,
      totalUpfront: depositAmount + stampDuty + legalEstimate,
    };
  }, [calcPrice, depositPct, planMode, mortgageRate, mortgageYears]);

  function handleSendPlanToAdvisor() {
    const planLabel =
      planMode === "offplan"
        ? "Developer Off-Plan (0%)"
        : `Kenyan Mortgage (${mortgageRate.toFixed(1)}%)`;
    setViewingBudget(calcPrice);
    setFinancingType(planLabel);
    setViewingNotes(
      `Modelled ${formatKsh(calcPrice)} with ${depositPct}% deposit (${formatKsh(
        calcStats.depositAmount
      )}) via ${planLabel} — approx. ${formatKsh(calcStats.monthlyInstallment)}/mo.`
    );
    document.getElementById("viewing")?.scrollIntoView({ behavior: "smooth" });
  }

  function handleBookFromListing(item: PropertyListing) {
    setSelectedTier(item.tier);
    setViewingListing(item.name);
    setViewingBudget(item.priceKsh);
    setCalcPrice(item.priceKsh);
    setActiveListing(null);
    document.getElementById("viewing")?.scrollIntoView({ behavior: "smooth" });
  }

  const viewStep1Ref = useRef<HTMLDivElement>(null);

  const validateViewStep1 = (): boolean => {
    const container = viewStep1Ref.current;
    if (!container) return true;
    const controls = Array.from(
      container.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea")
    );
    for (const el of controls) {
      if (!el.checkValidity()) {
        el.reportValidity();
        el.focus();
        return false;
      }
    }
    return true;
  };

  const advanceViewStep = () => {
    if (validateViewStep1()) setViewStep(2);
  };

  async function handleViewingSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (viewStep === 1) {
      advanceViewStep();
      return;
    }
    if (!validateViewStep1()) {
      setViewStep(1);
      setTimeout(() => validateViewStep1(), 0);
      return;
    }
    setSubmitError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/viewings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_name: clientName,
          email: clientEmail,
          phone: clientPhone,
          residence_tier: selectedTier,
          listing_name: viewingListing,
          preferred_date: preferredDate,
          preferred_slot: preferredSlot,
          budget_ksh: viewingBudget,
          financing_type: financingType,
          notes: viewingNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Unable to submit viewing request.");
      } else {
        setConfirmation({
          refCode: data.ref_code,
          whatsappUrl: data.whatsappUrl,
          listingName: viewingListing,
          date: preferredDate,
          slot: preferredSlot,
        });
        setClientName("");
        setClientEmail("");
        setClientPhone("");
        setViewingNotes("");
      }
    } catch {
      setSubmitError("Network error while scheduling your viewing. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0F1F33] text-[#F7F8FA]">
      <header
        className="fixed top-0 right-0 left-0 z-40 border-b border-white/10 bg-[#0F1F33] transition-colors duration-300"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#top" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#F7F8FA] font-display text-lg font-medium text-[#0F1F33]">
              K
            </span>
            <span className="whitespace-nowrap font-display text-xl tracking-[-0.01em] text-[#F7F8FA]">
              Kibo Residences
            </span>
          </a>

          <nav className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} className="whitespace-nowrap text-[14px] text-[#D5DDE7] transition hover:text-[#F7F8FA]">
                {l.label}
              </a>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <a
              href="#viewing"
              className="whitespace-nowrap bg-[#F7F8FA] px-4 py-2.5 text-[14px] font-medium text-[#0F1F33] transition hover:bg-[#C3D5EA]"
            >
              Book a viewing
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="Toggle menu"
            className="flex cursor-pointer items-center justify-center border border-white/20 p-2 text-[#F7F8FA] lg:hidden"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileNavOpen && (
          <div className="border-t border-white/10 bg-[#0F1F33] px-5 py-5 lg:hidden">
            <div className="flex flex-col gap-4">
              {NAV_LINKS.map((l) => (
                <a key={l.href} href={l.href} onClick={() => setMobileNavOpen(false)} className="text-[16px] text-[#F7F8FA]">
                  {l.label}
                </a>
              ))}
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    setConciergeOpen(true);
                  }}
                  className="flex cursor-pointer items-center justify-center gap-2 border border-white/30 py-3 text-[14px] text-[#F7F8FA]"
                >
                  Ask a question
                </button>
                <a
                  href="#viewing"
                  onClick={() => setMobileNavOpen(false)}
                  className="flex items-center justify-center bg-[#F7F8FA] py-3 text-[14px] font-semibold text-[#0F1F33]"
                >
                  Book a viewing
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ARCHITECTURAL MONOGRAPH HERO — LIGHT LIMESTONE */}
      <section
        id="top"
        className="bg-[#F6F5F1] pt-24 pb-12 text-[#0F1F33] sm:pt-28 lg:pt-32"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-8 pb-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="font-mono-tabular text-[12.5px] font-semibold uppercase tracking-[0.14em] text-[#2F5480]">
                Westlands · Karen · Lavington · Kilimani
              </p>
              <h1 className="mt-4 font-display text-[clamp(2.9rem,5.6vw,5.2rem)] leading-[0.95] font-normal tracking-[-0.03em] text-[#0F1F33]">
                Apartments and garden villas across Nairobi.
              </h1>
            </div>
            <div className="flex flex-col items-start gap-5 lg:col-span-4 lg:pb-1">
              <p className="text-[15.5px] leading-relaxed text-[#3B4C61]">
                Two- to four-bedroom residences starting from KSh 18.5M, with a 0% interest 24-month developer payment plan.
              </p>
              <a
                href="#residences"
                className="inline-flex items-center gap-2.5 bg-[#0F1F33] px-7 py-3.5 text-[14.5px] font-semibold text-[#F7F8FA] transition hover:bg-[#1E3B5C]"
              >
                Browse available homes
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="overflow-hidden border border-[#0F1F33]/12 bg-[#0F1F33] shadow-[0_24px_60px_-28px_rgba(15,31,51,0.28)]">
            <img
              src="/images/hero-residence.webp"
              alt="Kibo Residences monolithic limestone and glass twilight exterior in Nairobi"
              className="aspect-[16/9] max-h-[540px] w-full object-cover object-center"
            />
          </div>

          {/* Integrated Quick Property Finder Strip */}
          <div className="mt-5 border border-[#0F1F33]/15 bg-white">
            <div className="grid grid-cols-2 divide-y divide-[#0F1F33]/10 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              <div className="p-3.5 sm:px-5">
                <label htmlFor="hero-location" className="font-mono-tabular block text-[12px] font-semibold uppercase tracking-[0.08em] text-[#2F5480]">
                  Location
                </label>
                <select
                  id="hero-location"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="mt-1 w-full bg-transparent text-sm font-semibold text-[#0F1F33] focus:outline-none"
                >
                  <option value="All">All areas</option>
                  <option value="Westlands">Westlands / Riverside</option>
                  <option value="Karen">Karen (Mbagathi Ridge)</option>
                  <option value="Lavington">Lavington</option>
                  <option value="Kilimani">Kilimani</option>
                </select>
              </div>
              <div className="p-3.5 sm:px-5">
                <label htmlFor="hero-beds" className="font-mono-tabular block text-[12px] font-semibold uppercase tracking-[0.08em] text-[#2F5480]">
                  Bedrooms
                </label>
                <select
                  id="hero-beds"
                  value={bedroomFilter}
                  onChange={(e) => setBedroomFilter(e.target.value)}
                  className="mt-1 w-full bg-transparent text-sm font-semibold text-[#0F1F33] focus:outline-none"
                >
                  <option value="All">2 – 4 Bedrooms</option>
                  <option value="2">2 Bedroom Suites</option>
                  <option value="3">3 Bedroom Sky Suites</option>
                  <option value="4">4 Bedroom Villas &amp; Duplex</option>
                </select>
              </div>
              <div className="p-3.5 sm:px-5">
                <label htmlFor="hero-budget" className="font-mono-tabular block text-[12px] font-semibold uppercase tracking-[0.08em] text-[#2F5480]">
                  Budget (KSh)
                </label>
                <select
                  id="hero-budget"
                  value={budgetFilter}
                  onChange={(e) => setBudgetFilter(e.target.value)}
                  className="mt-1 w-full bg-transparent text-sm font-semibold text-[#0F1F33] focus:outline-none"
                >
                  <option value="All">KSh 18M – 90M+</option>
                  <option value="under30">Under KSh 30M</option>
                  <option value="30to60">KSh 30M – 60M</option>
                  <option value="over60">Above KSh 60M</option>
                </select>
              </div>
              <div className="flex items-center justify-end p-3 sm:px-4">
                <a
                  href="#residences"
                  className="flex w-full items-center justify-center gap-2 bg-[#0F1F33] px-4 py-3 font-mono-tabular text-[13px] font-semibold text-[#F7F8FA] transition hover:bg-[#1E3B5C]"
                >
                  Show {filteredListings.length} homes
                  <ChevronRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 02: CURATED PORTFOLIO & INTERACTIVE FLOOR PLAN DRAWER (WARM LIMESTONE) */}

      <section
        id="residences"
        className="border-y border-[#0F1F33]/15 bg-[#F7F8FA] py-20 text-[#0F1F33] lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-[#0F1F33]/15 pb-8 lg:flex-row lg:items-end">
            <div>
              <h2 className="font-display text-4xl font-normal tracking-tight text-[#0F1F33] sm:text-5xl">
                Homes for sale
              </h2>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-wrap items-center gap-2">
              {["All", "Westlands", "Karen", "Lavington", "Kilimani"].map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setLocationFilter(loc)}
                  className={`cursor-pointer border px-3 py-1.5 font-mono-tabular text-[13px] transition font-medium ${
                    locationFilter === loc
                      ? "border-[#0F1F33] bg-[#0F1F33] text-[#F7F8FA]"
                      : "border-[#0F1F33]/20 bg-transparent text-[#3F4C5C] hover:border-[#0F1F33]"
                  }`}
                >
                  {loc}
                </button>
              ))}
              <select
                aria-label="Filter by Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-[#0F1F33]/20 bg-transparent px-3 py-1.5 font-mono-tabular text-[13px] text-[#0F1F33] focus:border-[#0F1F33] focus:outline-none font-medium"
              >
                <option value="All">Any status</option>
                <option value="Available">Available</option>
                <option value="Off-Plan">Off-Plan</option>
                <option value="Last 2 Units">Last 2 Units</option>
              </select>
              {(locationFilter !== "All" ||
                bedroomFilter !== "All" ||
                budgetFilter !== "All" ||
                statusFilter !== "All") && (
                <button
                  type="button"
                  onClick={() => {
                    setLocationFilter("All");
                    setBedroomFilter("All");
                    setBudgetFilter("All");
                    setStatusFilter("All");
                  }}
                  className="cursor-pointer px-2 py-1.5 font-mono-tabular text-[13px] text-[#2F5480] underline font-medium "
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {filteredListings.length === 0 ? (
            <div className="mt-12 border border-[#0F1F33]/15 bg-[#E8EDF3] p-12 text-center">
              <p className="font-display text-2xl text-[#0F1F33]">
                No residences match those exact filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setLocationFilter("All");
                  setBedroomFilter("All");
                  setBudgetFilter("All");
                  setStatusFilter("All");
                }}
                className="mt-4 cursor-pointer bg-[#0F1F33] px-5 py-2.5 font-mono-tabular text-[13px] text-[#F7F8FA] font-medium "
              >
                View All 6 Residences
              </button>
            </div>
          ) : (
            <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filteredListings.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col justify-between border border-[#0F1F33]/15 bg-[#FFFFFF] transition hover:border-[#9DB8D9]"
                >
                  <div>
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#0F1F33]">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="bg-[#0F1F33]/90 px-2.5 py-1 font-mono-tabular text-[13px] text-[#F7F8FA] font-medium ">
                          {item.status}
                        </span>
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="flex items-center justify-between font-mono-tabular text-[13px] text-[#556274] font-medium ">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-[#2F5480]" />
                          {item.location}
                        </span>
                        <span>{item.yieldPct} yield</span>
                      </div>

                      <h3 className="font-display mt-2 text-2xl font-medium text-[#0F1F33]">
                        {item.name}
                      </h3>

                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#3F4C5C]">
                        {item.architectNote}
                      </p>

                      <div className="mt-5 grid grid-cols-3 divide-x divide-[#0F1F33]/10 border-y border-[#0F1F33]/10 py-3 font-mono-tabular text-xs">
                        <div className="pr-2">
                          <span className="block text-[13px] text-[#6B7888] font-medium ">Area</span>
                          <span className="font-medium text-[#0F1F33]">{item.areaSqm} sq m</span>
                        </div>
                        <div className="px-3">
                          <span className="block text-[13px] text-[#6B7888] font-medium ">Layout</span>
                          <span className="font-medium text-[#0F1F33]">
                            {item.bedrooms} bd / {item.bathrooms} ba
                          </span>
                        </div>
                        <div className="pl-3">
                          <span className="block text-[13px] text-[#6B7888] font-medium ">Handover</span>
                          <span className="font-medium text-[#0F1F33]">
                            {item.completion.replace("Ready for Occupation", "Ready")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#0F1F33]/10 bg-[#F7F8FA]/70 px-6 py-4">
                    <div>
                      <span className="font-mono-tabular block text-base font-semibold text-[#0F1F33]">
                        {formatKsh(item.priceKsh)}
                      </span>
                      <span className="font-mono-tabular text-[11px] text-[#556274]">
                        {formatUsd(item.priceUsd)}
                      </span>
                      <span className="block text-[11.5px] text-[#556274]">{item.paymentBadge}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveListing(item)}
                      className="inline-flex cursor-pointer items-center gap-1.5 border border-[#0F1F33] bg-[#0F1F33] px-3.5 py-2 font-mono-tabular text-[13px] text-[#F7F8FA] transition hover:bg-[#9DB8D9] hover:border-[#9DB8D9] hover:text-[#0F1F33] font-medium"
                    >
                      Details
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CHAPTER 01: INTERACTIVE 3D ARCHITECTURAL TOWER & RESIDENCE EXPLORER (BASALT) */}
      <section id="explorer" className="bg-[#0F1F33] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
            <div>
              <h2 className="font-display text-4xl font-light tracking-tight text-[#F7F8FA] sm:text-5xl">
                Kibo Tower &amp; Garden Villas
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#A3B1C2]">
              Choose a type of home to see prices, sizes and how many are still available.
            </p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            <div className="flex flex-col lg:col-span-7">
              <div className="relative min-h-[300px] flex-1 overflow-hidden bg-[#16283F] sm:min-h-[420px]">
                {RESIDENCE_TIERS.map((t) => (
                  <img
                    key={t.id}
                    src={TIER_PHOTOS[t.id]}
                    alt={selectedTier === t.id ? t.id : ""}
                    aria-hidden={selectedTier !== t.id}
                    className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out ${
                      selectedTier === t.id ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"
                    }`}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-px border-x border-b border-white/10 bg-white/10 sm:grid-cols-4">
                {RESIDENCE_TIERS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={selectedTier === t.id}
                    onClick={() => handleSelectTier(t.id, false)}
                    className={`cursor-pointer px-3 py-3.5 text-left text-[13px] font-medium leading-snug transition ${
                      selectedTier === t.id ? "bg-[#F7F8FA] text-[#0F1F33]" : "bg-[#16283F] text-[#D5DDE7] hover:bg-[#0F1F33]"
                    }`}
                  >
                    {t.id}
                  </button>
                ))}
              </div>
            </div>

            {/* Right-Hand Architectural Dossier */}
            <div className="flex flex-col justify-between border border-white/10 bg-[#16283F] p-6 sm:p-8 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="font-mono-tabular text-[13px] text-[#C3D5EA] font-medium ">
                    {activeTierObj.floors}
                  </span>
                  <span className="border border-[#9DB8D9]/50 bg-[#9DB8D9]/15 px-2.5 py-1 font-mono-tabular text-[13px] text-[#C3D5EA] font-medium ">
                    {activeTierObj.availableUnits} of {activeTierObj.totalUnits} Available
                  </span>
                </div>

                <h3 className="font-display mt-5 text-3xl font-light text-[#F7F8FA] sm:text-4xl">
                  {activeTierObj.id}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#B6C2D0]">
                  {activeTierObj.summary}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-px border border-white/10 bg-white/10">
                  <div className="bg-[#0F1F33] p-4">
                    <span className="font-mono-tabular block text-[13px] text-[#A3B1C2] font-medium ">
                      Starting price
                    </span>
                    <span className="font-mono-tabular mt-1 block text-lg font-medium text-[#F7F8FA]">
                      {formatKshCompact(activeTierObj.priceKsh)}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[#9DB8D9]">
                      {formatUsd(activeTierObj.priceUsd)}
                    </span>
                  </div>
                  <div className="bg-[#0F1F33] p-4">
                    <span className="font-mono-tabular block text-[13px] text-[#A3B1C2] font-medium ">
                      Size and rental yield
                    </span>
                    <span className="font-mono-tabular mt-1 block whitespace-nowrap text-base font-medium text-[#F7F8FA]">
                      {activeTierObj.areaSqm}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[#9DB8D9]">
                      {activeTierObj.yieldEstimate}
                    </span>
                  </div>
                </div>

                <ul className="mt-6 space-y-2.5">
                  {activeTierObj.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-sm text-[#D5DDE7]">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#9DB8D9]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-col gap-2.5 border-t border-white/10 pt-6">
                <button
                  type="button"
                  onClick={() => handleSelectTier(activeTierObj.id, true)}
                  className="flex w-full cursor-pointer items-center justify-between bg-[#9DB8D9] px-5 py-3.5 font-mono-tabular text-[13px] font-semibold text-[#0F1F33] transition hover:bg-[#C3D5EA]"
                >
                  <span>Book a viewing</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 03: FULL-BLEED ROOFTOP SANCTUARY & AMENITIES (BASALT) */}
      <section id="amenities" className="border-y border-[#0F1F33]/10 bg-[#F3F0E9] py-20 text-[#0F1F33] lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 border-b border-[#0F1F33]/20 pb-10 lg:grid-cols-12 lg:items-end">
            <h2 className="font-display text-[clamp(2.6rem,5.4vw,5rem)] font-light leading-[1.0] tracking-[-0.025em] text-[#0F1F33] lg:col-span-8">
              Everything residents need.
            </h2>
            <p className="max-w-sm text-[14.5px] leading-relaxed text-[#3F4C5C] lg:col-span-4 lg:justify-self-end">
              Shared spaces and building services at Kibo Tower and the garden villas, planned with the same care as the homes themselves.
            </p>
          </div>

          <div className="grid gap-12 pt-4 lg:grid-cols-12 lg:gap-16">
            <ol className="lg:col-span-8">
              {AMENITIES.map((a) => (
                <li
                  key={a.num}
                  className="grid grid-cols-[2.4rem_1fr] gap-x-3 border-b border-[#0F1F33]/20 py-8 sm:grid-cols-[3.5rem_1fr] sm:gap-x-6 lg:py-10"
                >
                  <span className="pt-2 font-mono-tabular text-[13px] font-medium text-[#2F5480] sm:pt-3">{a.num}</span>
                  <div className="grid gap-3 md:grid-cols-12 md:items-baseline md:gap-8">
                    <h3 className="font-display text-[clamp(1.9rem,3.6vw,3.4rem)] font-light leading-[1.04] tracking-[-0.02em] text-[#0F1F33] md:col-span-7">
                      {a.title}
                    </h3>
                    <p className="text-[14.5px] leading-relaxed text-[#3F4C5C] md:col-span-5">{a.body}</p>
                  </div>
                </li>
              ))}
            </ol>

            <figure className="lg:col-span-4">
              <div className="relative overflow-hidden lg:sticky lg:top-24">
                <img
                  src="/images/courtyard-amenities.webp"
                  alt="Kibo Residences rooftop infinity pool and private timber pavilion overlooking Nairobi at sunset"
                  className="aspect-[4/3] w-full object-cover lg:aspect-[3/4]"
                />
              </div>
              <figcaption className="mt-3 flex justify-between gap-4 font-mono-tabular text-[12.5px] text-[#556274]">
                <span>Rooftop pool</span>
                <span>Westlands</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* CHAPTER 04: INTERACTIVE KSH MORTGAGE & OFF-PLAN PAYMENT CALCULATOR (WARM LIMESTONE) */}
      <section
        id="calculator"
        className="border-y border-[#0F1F33]/15 bg-[#F7F8FA] py-20 text-[#0F1F33] lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-[#0F1F33]/15 pb-8 lg:flex-row lg:items-end">
            <div>
              <h2 className="font-display text-4xl font-normal text-[#0F1F33] sm:text-5xl">
                Plan your payments
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#3F4C5C]">
              Compare our 0% interest 24-month off-plan milestone schedule against Kenyan commercial
              bank mortgage financing, including Nairobi 4% urban stamp duty.
            </p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {/* Controls */}
            <div className="space-y-7 border border-[#0F1F33]/15 bg-[#FFFFFF] p-6 sm:p-8 lg:col-span-7">
              <div className="grid grid-cols-2 gap-2 border border-[#0F1F33]/15 p-1">
                <button
                  type="button"
                  onClick={() => setPlanMode("offplan")}
                  className={`cursor-pointer py-2.5 font-mono-tabular text-[13px] transition font-medium ${
                    planMode === "offplan"
                      ? "bg-[#0F1F33] text-[#F7F8FA]"
                      : "text-[#3F4C5C] hover:text-[#0F1F33]"
                  }`}
                >
                  0% Developer 24-Mo Off-Plan
                </button>
                <button
                  type="button"
                  onClick={() => setPlanMode("mortgage")}
                  className={`cursor-pointer py-2.5 font-mono-tabular text-[13px] transition font-medium ${
                    planMode === "mortgage"
                      ? "bg-[#0F1F33] text-[#F7F8FA]"
                      : "text-[#3F4C5C] hover:text-[#0F1F33]"
                  }`}
                >
                  Kenyan Bank Mortgage
                </button>
              </div>

              {/* Property Price Slider */}
              <div>
                <div className="flex items-baseline justify-between">
                  <label
                    htmlFor="calc-price"
                    className="font-mono-tabular text-[13px] text-[#3F4C5C] font-medium "
                  >
                    Residence Price (KSh)
                  </label>
                  <span className="font-mono-tabular text-xl font-semibold text-[#0F1F33]">
                    {formatKsh(calcPrice)}
                  </span>
                </div>
                <input
                  id="calc-price"
                  type="range"
                  min={12000000}
                  max={95000000}
                  step={500000}
                  value={calcPrice}
                  onChange={(e) => setCalcPrice(Number(e.target.value))}
                  className="kibo-slider mt-3 w-full"
                />
                <div className="mt-1.5 flex justify-between font-mono-tabular text-[10px] text-[#6B7888]">
                  <span>KSh 12M</span>
                  <span>KSh 42M</span>
                  <span>KSh 95M</span>
                </div>
              </div>

              {/* Deposit % Slider */}
              <div>
                <div className="flex items-baseline justify-between">
                  <label
                    htmlFor="calc-deposit"
                    className="font-mono-tabular text-[13px] text-[#3F4C5C] font-medium "
                  >
                    Initial Deposit ({depositPct}%)
                  </label>
                  <span className="font-mono-tabular text-base font-semibold text-[#0F1F33]">
                    {formatKsh(calcStats.depositAmount)}
                  </span>
                </div>
                <input
                  id="calc-deposit"
                  type="range"
                  min={20}
                  max={50}
                  step={5}
                  value={depositPct}
                  onChange={(e) => setDepositPct(Number(e.target.value))}
                  className="kibo-slider mt-3 w-full"
                />
                <div className="mt-1.5 flex justify-between font-mono-tabular text-[10px] text-[#6B7888]">
                  <span>20% Min</span>
                  <span>35%</span>
                  <span>50%</span>
                </div>
              </div>

              {/* Mortgage Specific Controls */}
              {planMode === "mortgage" && (
                <div className="grid gap-6 border-t border-[#0F1F33]/10 pt-5 sm:grid-cols-2">
                  <div>
                    <div className="flex items-baseline justify-between">
                      <label
                        htmlFor="calc-rate"
                        className="font-mono-tabular text-[13px] text-[#3F4C5C] font-medium "
                      >
                        Interest Rate p.a.
                      </label>
                      <span className="font-mono-tabular text-sm font-semibold text-[#0F1F33]">
                        {mortgageRate.toFixed(1)}%
                      </span>
                    </div>
                    <input
                      id="calc-rate"
                      type="range"
                      min={13}
                      max={16}
                      step={0.1}
                      value={mortgageRate}
                      onChange={(e) => setMortgageRate(Number(e.target.value))}
                      className="kibo-slider mt-3 w-full"
                    />
                  </div>
                  <div>
                    <div className="flex items-baseline justify-between">
                      <label
                        htmlFor="calc-years"
                        className="font-mono-tabular text-[13px] text-[#3F4C5C] font-medium "
                      >
                        Tenor
                      </label>
                      <span className="font-mono-tabular text-sm font-semibold text-[#0F1F33]">
                        {mortgageYears} Years
                      </span>
                    </div>
                    <input
                      id="calc-years"
                      type="range"
                      min={10}
                      max={20}
                      step={1}
                      value={mortgageYears}
                      onChange={(e) => setMortgageYears(Number(e.target.value))}
                      className="kibo-slider mt-3 w-full"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Dark Basalt Readout Card */}
            <div className="flex flex-col justify-between border border-[#0F1F33] bg-[#0F1F33] p-6 text-[#F7F8FA] sm:p-8 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="font-mono-tabular text-[13px] text-[#C3D5EA] font-medium ">
                    {planMode === "offplan"
                      ? "0% Off-Plan · 24 Monthly Installments"
                      : `Kenyan Mortgage · ${mortgageRate.toFixed(1)}% / ${mortgageYears} Yrs`}
                  </span>
                  <SlidersHorizontal className="h-4 w-4 text-[#9DB8D9]" />
                </div>

                <div className="mt-6">
                  <span className="font-mono-tabular block text-[13px] text-[#A3B1C2] font-medium ">
                    Estimated Monthly Installment
                  </span>
                  <div className="font-mono-tabular mt-1 text-3xl font-semibold text-[#F7F8FA] sm:text-4xl">
                    {formatKsh(calcStats.monthlyInstallment)}
                  </div>
                  <span className="font-mono-tabular text-xs text-[#C3D5EA]">
                    ≈ {formatUsd(calcStats.monthlyInstallment / 129.5)} / month
                  </span>
                </div>

                <div className="mt-6 space-y-3 border-t border-white/10 pt-5 font-mono-tabular text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#A3B1C2]">Booking Deposit ({depositPct}%)</span>
                    <span className="text-[#F7F8FA]">{formatKsh(calcStats.depositAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A3B1C2]">Balance Financed</span>
                    <span className="text-[#F7F8FA]">{formatKsh(calcStats.balance)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A3B1C2]">Nairobi Stamp Duty (4% Urban)</span>
                    <span className="text-[#C3D5EA]">{formatKsh(calcStats.stampDuty)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A3B1C2]">Est. Legal &amp; Conveyancing (~1.5%)</span>
                    <span className="text-[#F7F8FA]">{formatKsh(calcStats.legalEstimate)}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSendPlanToAdvisor}
                className="mt-8 flex w-full cursor-pointer items-center justify-between bg-[#9DB8D9] px-5 py-3.5 font-mono-tabular text-[13px] font-semibold text-[#0F1F33] transition hover:bg-[#C3D5EA]"
              >
                <span>Send Plan to Advisor</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 05: PRIVATE VIEWING & OFF-PLAN INQUIRY SCHEDULER (BASALT) */}
      <section id="viewing" className="bg-[#0F1F33] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-4xl font-light text-[#F7F8FA] sm:text-5xl">
                Book a private viewing
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#A3B1C2]">
                Private show-suite viewings at Riverside Drive and Mbagathi Ridge are hosted by our
                senior sales directors seven days a week. You&apos;ll get a booking reference straight away.
              </p>

              <div className="mt-8 space-y-4 border-t border-white/10 pt-6 text-sm text-[#D5DDE7]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9DB8D9]" />
                  <div>
                    <div className="font-medium text-[#F7F8FA]">Sales Gallery &amp; Show Suite</div>
                    <div className="text-xs text-[#A3B1C2]">{STUDIO_ADDRESS}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#9DB8D9]" />
                  <div>
                    <div className="font-medium text-[#F7F8FA]">Direct WhatsApp &amp; Private Line</div>
                    <div className="font-mono-tabular text-xs text-[#C3D5EA]">+254 113 196 070</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#9DB8D9]" />
                  <div>
                    <div className="font-medium text-[#F7F8FA]">Diaspora Virtual Walkthroughs</div>
                    <div className="text-xs text-[#A3B1C2]">
                      Live 4K WhatsApp &amp; Zoom tours available for UK, US, and UAE buyers.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-white/10 bg-[#16283F] p-6 sm:p-8 lg:col-span-7">
              {confirmation ? (
                <div className="space-y-6 py-4">
                  <div className="inline-flex items-center gap-2 border border-[#9DB8D9] bg-[#9DB8D9]/15 px-3 py-1 font-mono-tabular text-[13px] text-[#C3D5EA] font-medium ">
                    <Check className="h-3.5 w-3.5" />
                    Private Viewing Confirmed
                  </div>
                  <h3 className="font-display text-3xl font-light text-[#F7F8FA]">
                    Reference{" "}
                    <span className="font-mono-tabular text-[#C3D5EA]">{confirmation.refCode}</span>
                  </h3>
                  <p className="text-sm leading-relaxed text-[#B6C2D0]">
                    Your private architectural tour for{" "}
                    <strong className="text-[#F7F8FA]">{confirmation.listingName}</strong> on{" "}
                    <strong className="text-[#F7F8FA]">
                      {confirmation.date} at {confirmation.slot}
                    </strong>{" "}
                    has been received by our sales team.
                  </p>
                  <div className="border border-white/12 bg-[#0F1F33]/60 p-4 text-[13px] leading-relaxed text-[#B6C2D0]">
                    <p className="font-semibold text-[#F7F8FA]">What happens next</p>
                    <ul className="mt-1.5 space-y-1">
                      <li>1. Keep reference <strong className="font-mono-tabular text-[#C3D5EA]">{confirmation.refCode}</strong> handy for your viewing.</li>
                      <li>2. Our sales team has your request and you can confirm directly on WhatsApp below.</li>
                    </ul>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={confirmation.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#9DB8D9] px-5 py-3 font-mono-tabular text-[13px] font-semibold text-[#0F1F33] transition-all hover:bg-[#C3D5EA] active:scale-[0.98]"
                    >
                      Confirm on WhatsApp
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => { setConfirmation(null); setViewStep(1); }}
                      className="cursor-pointer border border-white/20 px-5 py-3 font-mono-tabular text-[13px] text-[#F7F8FA] transition-all hover:border-[#9DB8D9] active:scale-[0.98] font-medium"
                    >
                      Book Another Tour
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleViewingSubmit}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && viewStep === 1 && (e.target as HTMLElement).tagName !== "TEXTAREA" && (e.target as HTMLElement).tagName !== "BUTTON") {
                      e.preventDefault();
                      advanceViewStep();
                    }
                  }}
                  onInvalidCapture={(e) => {
                    if (viewStep === 2 && viewStep1Ref.current?.contains(e.target as Node)) {
                      e.preventDefault();
                      const target = e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
                      setViewStep(1);
                      setTimeout(() => { target.reportValidity(); target.focus(); }, 0);
                    }
                  }}
                  className="space-y-5"
                >
                  <div>
                    <div className="flex items-center justify-between text-[12px] font-medium text-[#A3B1C2]">
                      <span>Step {viewStep} of 2 · {viewStep === 1 ? "Residence & schedule" : "Your contact details"}</span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden bg-white/10" role="progressbar" aria-valuenow={viewStep} aria-valuemin={1} aria-valuemax={2} aria-valuetext={`Step ${viewStep} of 2`}>
                      <div className="h-full bg-[#C3D5EA] transition-all duration-300" style={{ width: viewStep === 1 ? "35%" : "80%" }} />
                    </div>
                  </div>
                  <div ref={viewStep1Ref} className={viewStep === 1 ? "space-y-5" : "hidden"}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="font-mono-tabular block text-[13px] text-[#9DB8D9] font-medium ">
                        Selected Residence Tier
                      </label>
                      <select
                        value={selectedTier}
                        onChange={(e) => handleSelectTier(e.target.value as ResidenceTierId, false)}
                        className="mt-1.5 w-full border border-white/15 bg-[#0F1F33] px-3.5 py-2.5 text-sm text-[#F7F8FA] focus:border-[#9DB8D9] focus:outline-none"
                      >
                        {RESIDENCE_TIERS.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.id} ({formatKshCompact(t.priceKsh)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="font-mono-tabular block text-[13px] text-[#9DB8D9] font-medium ">
                        Specific Residence
                      </label>
                      <select
                        value={viewingListing}
                        onChange={(e) => setViewingListing(e.target.value)}
                        className="mt-1.5 w-full border border-white/15 bg-[#0F1F33] px-3.5 py-2.5 text-sm text-[#F7F8FA] focus:border-[#9DB8D9] focus:outline-none"
                      >
                        {PROPERTY_LISTINGS.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name} ({p.location})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={advanceViewStep}
                    data-step-next
                    className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 bg-[#F7F8FA] px-6 py-3.5 text-[14px] font-semibold text-[#0F1F33] transition-all hover:bg-[#C3D5EA] active:scale-[0.98]"
                  >
                    Continue to contact &amp; schedule <ArrowRight className="h-4 w-4" />
                  </button>
                  </div>
                  <div className={viewStep === 2 ? "space-y-5" : "hidden"}>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="font-mono-tabular block text-[13px] text-[#A3B1C2] font-medium ">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="e.g. Dr. Wanjiku Njoroge"
                        className="mt-1.5 w-full border border-white/15 bg-[#0F1F33] px-3.5 py-2.5 text-sm text-[#F7F8FA] placeholder:text-[#556274] focus:border-[#9DB8D9] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="font-mono-tabular block text-[13px] text-[#A3B1C2] font-medium ">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        placeholder="name@company.co.ke"
                        className="mt-1.5 w-full border border-white/15 bg-[#0F1F33] px-3.5 py-2.5 text-sm text-[#F7F8FA] placeholder:text-[#556274] focus:border-[#9DB8D9] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="font-mono-tabular block text-[13px] text-[#A3B1C2] font-medium ">
                        Phone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder="+254 7XX XXX XXX"
                        className="mt-1.5 w-full border border-white/15 bg-[#0F1F33] px-3.5 py-2.5 text-sm text-[#F7F8FA] placeholder:text-[#556274] focus:border-[#9DB8D9] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="font-mono-tabular block text-[13px] text-[#A3B1C2] font-medium ">
                        Preferred Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="mt-1.5 w-full border border-white/15 bg-[#0F1F33] px-3.5 py-2.5 text-sm text-[#F7F8FA] focus:border-[#9DB8D9] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="font-mono-tabular block text-[13px] text-[#A3B1C2] font-medium ">
                        Time Slot (EAT)
                      </label>
                      <select
                        value={preferredSlot}
                        onChange={(e) => setPreferredSlot(e.target.value)}
                        className="mt-1.5 w-full border border-white/15 bg-[#0F1F33] px-3.5 py-2.5 text-sm text-[#F7F8FA] focus:border-[#9DB8D9] focus:outline-none"
                      >
                        <option value="10:00 AM EAT">10:00 AM EAT</option>
                        <option value="11:00 AM EAT">11:00 AM EAT</option>
                        <option value="2:00 PM EAT">2:00 PM EAT</option>
                        <option value="4:00 PM EAT">4:00 PM EAT</option>
                        <option value="Virtual 4K Tour">Virtual 4K Tour</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-mono-tabular block text-[13px] text-[#A3B1C2] font-medium ">
                        Financing Track
                      </label>
                      <select
                        value={financingType}
                        onChange={(e) => setFinancingType(e.target.value)}
                        className="mt-1.5 w-full border border-white/15 bg-[#0F1F33] px-3.5 py-2.5 text-sm text-[#F7F8FA] focus:border-[#9DB8D9] focus:outline-none"
                      >
                        <option value="Developer Off-Plan (0%)">Developer Off-Plan (0%)</option>
                        <option value="Kenyan Mortgage (13.8%)">Kenyan Mortgage (13.8%)</option>
                        <option value="Cash / Milestone Split">Cash / Milestone Split</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="font-mono-tabular block text-[13px] text-[#A3B1C2] font-medium ">
                      Notes or Payment Plan Summary
                    </label>
                    <textarea
                      rows={3}
                      value={viewingNotes}
                      onChange={(e) => setViewingNotes(e.target.value)}
                      placeholder="Floor preference, investment yield goals, or diaspora viewing instructions..."
                      className="mt-1.5 w-full border border-white/15 bg-[#0F1F33] px-3.5 py-2.5 text-sm text-[#F7F8FA] placeholder:text-[#556274] focus:border-[#9DB8D9] focus:outline-none"
                    />
                  </div>

                  {submitError && (
                    <div className="border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
                      {submitError}
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setViewStep(1)}
                      className="min-h-[48px] cursor-pointer border border-white/20 px-4 text-[13.5px] font-medium text-[#F7F8FA] hover:border-[#C3D5EA]"
                    >
                      ← Back
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-between bg-[#F7F8FA] px-6 py-3.5 font-mono-tabular text-[13px] font-semibold text-[#0F1F33] transition-all hover:bg-[#C3D5EA] active:scale-[0.98] disabled:opacity-50"
                    >
                      <span>
                        {submitting
                          ? "Confirming Private Viewing..."
                          : `Confirm Private Viewing · ${formatKshCompact(viewingBudget)}`}
                      </span>
                      <Calendar className="h-4 w-4" />
                    </button>
                  </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* MONUMENTAL EDITORIAL FOOTER */}
      <footer className="border-t border-white/10 bg-[#0B1726] pt-16 pb-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 border-b border-white/10 pb-12 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="font-mono-tabular text-[13px] text-[#9DB8D9] font-medium ">
                Kibo Residences
              </div>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#A3B1C2]">
                Architectural residences crafted for generational permanence across Riverside Drive,
                Karen, Lavington, and Kilimani.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setConciergeOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-2 border border-[#9DB8D9]/60 px-4 py-2 font-mono-tabular text-[13px] text-[#C3D5EA] transition hover:bg-[#9DB8D9] hover:text-[#0F1F33] font-medium"
                >
                  Ask a question
                </button>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 border border-white/15 px-4 py-2 font-mono-tabular text-[13px] text-[#D5DDE7] transition hover:border-[#F7F8FA] font-medium"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  Sales team login
                </Link>
              </div>
            </div>

            <div>
              <div className="font-mono-tabular text-[13px] text-[#9DB8D9] font-medium ">
                Sales Gallery
              </div>
              <p className="mt-3 text-sm text-[#D5DDE7]">{STUDIO_ADDRESS}</p>
              <p className="mt-1 font-mono-tabular text-xs text-[#A3B1C2]">+254 113 196 070</p>
              <p className="mt-1 font-mono-tabular text-xs text-[#A3B1C2]">{CONTACT_EMAIL}</p>
            </div>

            <div>
              <div className="font-mono-tabular text-[13px] text-[#9DB8D9] font-medium ">
                Explore
              </div>
              <ul className="mt-3 space-y-2 text-sm text-[#A3B1C2]">
                <li>
                  <a href="#explorer" className="transition hover:text-[#F7F8FA]">
                    Kibo Tower
                  </a>
                </li>
                <li>
                  <a href="#residences" className="transition hover:text-[#F7F8FA]">
                    Homes for sale
                  </a>
                </li>
                <li>
                  <a href="#calculator" className="transition hover:text-[#F7F8FA]">
                    Payment plans
                  </a>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-[#C3D5EA]"
                  >
                    WhatsApp us
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="font-display whitespace-nowrap text-[clamp(2rem,6vw,5rem)] leading-none text-white/10 select-none">
              KIBO RESIDENCES
            </div>
            <div className="font-mono-tabular text-[13px] text-[#6B7888] font-medium ">
              Website by Origin Technologies
            </div>
          </div>
        </div>
      </footer>

      {/* INTERACTIVE FLOOR PLAN & RESIDENCE DOSSIER MODAL */}
      {activeListing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={activeListing.name}
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-[#9DB8D9]/40 bg-[#0F1F33] text-[#F7F8FA] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#0F1F33]/95 px-6 py-4 backdrop-blur-sm">
              <div>
                <span className="font-mono-tabular text-[13px] text-[#C3D5EA] font-medium ">
                  {activeListing.address}
                </span>
                <h3 className="font-display text-2xl font-light text-[#F7F8FA]">
                  {activeListing.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveListing(null)}
                aria-label="Close floor plan modal"
                className="cursor-pointer border border-white/15 p-2 text-[#A3B1C2] hover:border-[#9DB8D9] hover:text-[#F7F8FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-6 p-6 md:grid-cols-2">
              <div>
                <img
                  src={activeListing.image}
                  alt={activeListing.name}
                  className="aspect-[4/3] w-full border border-white/10 object-cover"
                />
                <p className="mt-4 text-sm leading-relaxed text-[#B6C2D0]">
                  {activeListing.architectNote}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 font-mono-tabular text-xs">
                  <div>
                    <span className="block text-[13px] text-[#A3B1C2] font-medium ">Guide Price</span>
                    <span className="text-sm font-semibold text-[#F7F8FA]">
                      {formatKsh(activeListing.priceKsh)}
                    </span>
                    <span className="block text-[11px] text-[#C3D5EA]">
                      {formatUsd(activeListing.priceUsd)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[13px] text-[#A3B1C2] font-medium ">
                      Projected Yield
                    </span>
                    <span className="text-sm font-semibold text-[#F7F8FA]">
                      {activeListing.yieldPct} Net p.a.
                    </span>
                    <span className="block text-[11px] text-[#A3B1C2]">
                      {activeListing.completion}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 font-mono-tabular text-[13px] text-[#C3D5EA] font-medium ">
                    <Compass className="h-3.5 w-3.5" />
                    Architectural Floor Plate ({activeListing.areaSqm} sq m)
                  </div>

                  {/* Schematic Architectural Room Breakdown */}
                  <div className="mt-3 divide-y divide-white/10 border border-white/10 bg-[#16283F]">
                    {activeListing.floorPlanRooms.map((room) => (
                      <div
                        key={room.label}
                        className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                      >
                        <span className="text-[#D5DDE7]">{room.label}</span>
                        <span className="font-mono-tabular text-[#C3D5EA]">{room.size}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5">
                    <span className="font-mono-tabular text-[13px] text-[#A3B1C2] font-medium ">
                      Signature Specifications
                    </span>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-[#D5DDE7]">
                      {activeListing.features.map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <Check className="h-3.5 w-3.5 shrink-0 text-[#9DB8D9]" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleBookFromListing(activeListing)}
                  className="mt-6 flex w-full cursor-pointer items-center justify-between bg-[#9DB8D9] px-5 py-3.5 font-mono-tabular text-[13px] font-semibold text-[#0F1F33] transition hover:bg-[#C3D5EA]"
                >
                  <span>Book Private Viewing</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI PROPERTY CONCIERGE DRAWER (TRIGGERED CLEANLY FROM HEADER & FOOTER) */}
      <MobileStickyCta hidden={conciergeOpen || mobileNavOpen} />
      <AiConcierge
        open={conciergeOpen}
        onClose={() => setConciergeOpen(false)}
        onApplySuggestion={(payload) => {
          if (payload.tier) setSelectedTier(payload.tier);
          if (payload.listing) setViewingListing(payload.listing);
          if (payload.budgetKsh) {
            setViewingBudget(payload.budgetKsh);
            setCalcPrice(payload.budgetKsh);
          }
          if (payload.financing) setFinancingType(payload.financing);
          document.getElementById("viewing")?.scrollIntoView({ behavior: "smooth" });
        }}
      />
    </div>
  );
}
