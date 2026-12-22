"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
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
  Sparkles,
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

const ResidenceExplorer3D = dynamic(
  () => import("@/components/ResidenceExplorer3D"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[380px] w-full items-center justify-center border border-white/10 bg-[#171614] lg:h-[500px]">
        <span className="font-mono-tabular text-[11px] tracking-[0.24em] text-[#A87C4F] uppercase">
          Initialising Architectural 3D Maquette...
        </span>
      </div>
    ),
  }
);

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
    body: "Biometric lift cores, 24/7 perimeter telemetry, visitor concierge, and dedicated EV charging bays.",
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

  async function handleViewingSubmit(e: React.FormEvent) {
    e.preventDefault();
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
    <div className="min-h-screen bg-[#121211] text-[#F4F0E8]">
      {/* STICKY EDITORIAL HEADER */}
      <header
        className={`fixed top-0 right-0 left-0 z-40 transition-all duration-300 ${
          scrolled
            ? "border-b border-white/10 bg-[#121211]/95 backdrop-blur-md"
            : "border-b border-white/10 bg-gradient-to-b from-[#121211]/85 to-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#top" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#A87C4F] font-display text-lg font-medium text-[#F4F0E8]">
              K
            </span>
            <div className="leading-none">
              <span className="block whitespace-nowrap font-display text-base tracking-[0.15em] text-[#F4F0E8] uppercase xl:text-lg">
                Kibo Residences
              </span>
              <span className="font-mono-tabular mt-0.5 block whitespace-nowrap text-[8px] tracking-[0.2em] text-[#A87C4F] uppercase xl:text-[9px]">
                Nairobi · Architectural Living
              </span>
            </div>
          </a>

          <nav className="hidden items-center gap-5 lg:flex xl:gap-7">
            <a
              href="#explorer"
              className="whitespace-nowrap font-mono-tabular text-[10px] tracking-[0.15em] text-[#D8D2C7] uppercase transition hover:text-[#C89763] xl:text-[11px]"
            >
              3D Tower
            </a>
            <a
              href="#residences"
              className="whitespace-nowrap font-mono-tabular text-[10px] tracking-[0.15em] text-[#D8D2C7] uppercase transition hover:text-[#C89763] xl:text-[11px]"
            >
              Residences
            </a>
            <a
              href="#calculator"
              className="whitespace-nowrap font-mono-tabular text-[10px] tracking-[0.15em] text-[#D8D2C7] uppercase transition hover:text-[#C89763] xl:text-[11px]"
            >
              Payment Plan
            </a>
            <Link
              href="/admin"
              className="whitespace-nowrap font-mono-tabular text-[10px] tracking-[0.15em] text-[#A59E92] uppercase transition hover:text-[#F4F0E8] xl:text-[11px]"
            >
              Ops CRM
            </Link>
          </nav>

          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <button
              type="button"
              onClick={() => setConciergeOpen(true)}
              className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap border border-[#A87C4F]/60 bg-[#121211]/70 px-3 py-2 font-mono-tabular text-[10px] tracking-[0.14em] text-[#C89763] uppercase transition hover:bg-[#A87C4F] hover:text-[#121211]"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              AI Concierge
            </button>
            <a
              href="#viewing"
              className="whitespace-nowrap bg-[#F4F0E8] px-3.5 py-2 font-mono-tabular text-[10px] font-medium tracking-[0.14em] text-[#121211] uppercase transition hover:bg-[#C89763]"
            >
              Book Viewing
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="flex cursor-pointer items-center justify-center border border-white/20 p-2 text-[#F4F0E8] lg:hidden"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div className="border-t border-white/10 bg-[#121211] px-5 py-5 lg:hidden">
            <div className="flex flex-col gap-4">
              <a
                href="#explorer"
                onClick={() => setMobileNavOpen(false)}
                className="font-mono-tabular text-xs tracking-[0.22em] text-[#F4F0E8] uppercase"
              >
                01 · 3D Tower Explorer
              </a>
              <a
                href="#residences"
                onClick={() => setMobileNavOpen(false)}
                className="font-mono-tabular text-xs tracking-[0.22em] text-[#F4F0E8] uppercase"
              >
                02 · Residences Portfolio
              </a>
              <a
                href="#calculator"
                onClick={() => setMobileNavOpen(false)}
                className="font-mono-tabular text-xs tracking-[0.22em] text-[#F4F0E8] uppercase"
              >
                03 · KSh Payment Calculator
              </a>
              <Link
                href="/admin"
                onClick={() => setMobileNavOpen(false)}
                className="font-mono-tabular text-xs tracking-[0.22em] text-[#A87C4F] uppercase"
              >
                04 · Live Sales CRM (/admin)
              </Link>
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    setConciergeOpen(true);
                  }}
                  className="flex cursor-pointer items-center justify-center gap-2 border border-[#A87C4F] py-2.5 font-mono-tabular text-[10px] tracking-[0.16em] text-[#C89763] uppercase"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Concierge
                </button>
                <a
                  href="#viewing"
                  onClick={() => setMobileNavOpen(false)}
                  className="flex items-center justify-center bg-[#F4F0E8] py-2.5 font-mono-tabular text-[10px] font-semibold tracking-[0.16em] text-[#121211] uppercase"
                >
                  Book Viewing
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* FULL-BLEED CINEMATIC HERO — CRISPLY FRAMED AT 1024x540 & 390x844 */}
      <section
        id="top"
        className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#121211] pt-16"
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src="/images/hero-residence.webp"
            alt="Kibo Residences monolithic limestone and glass twilight exterior in Nairobi"
            className="h-full w-full object-cover object-center animate-ken-burns"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#121211] via-[#121211]/55 to-[#121211]/45" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#121211]/85 via-[#121211]/30 to-transparent" />
        </div>

        {/* Center-Left Monumental Editorial Copy */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-3 border-l-2 border-[#A87C4F] pl-3">
              <span className="font-mono-tabular text-[10px] tracking-[0.28em] text-[#C89763] uppercase">
                Westlands · Karen · Lavington · Kilimani
              </span>
            </div>

            <h1 className="font-display mt-3 text-[clamp(2.5rem,5.4vw,5.1rem)] leading-[0.94] font-light tracking-[-0.015em] text-[#F4F0E8]">
              Monolithic Stone.
              <br />
              <span className="italic text-[#E4D5BC]">Nairobi</span> Elevated.
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#D8D2C7] sm:text-[15px]">
              Architectural residences and private acacia-canopied villas engineered in honed
              limestone, dark timber, and burnished bronze. From{" "}
              <span className="font-mono-tabular text-[#F4F0E8]">KSh 18.5M</span> with 0%
              24-month developer off-plan milestones.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href="#explorer"
                className="inline-flex items-center gap-2.5 bg-[#A87C4F] px-5 py-2.5 font-mono-tabular text-[11px] font-medium tracking-[0.18em] text-[#121211] uppercase transition hover:bg-[#C89763]"
              >
                Explore 3D Tower
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setConciergeOpen(true)}
                className="inline-flex cursor-pointer items-center gap-2 border border-white/25 bg-[#121211]/55 px-5 py-2.5 font-mono-tabular text-[11px] tracking-[0.18em] text-[#F4F0E8] uppercase backdrop-blur-sm transition hover:border-[#A87C4F] hover:text-[#C89763]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#C89763]" />
                Ask AI Advisor
              </button>
            </div>
          </div>
        </div>

        {/* Integrated Bottom Quick Property Finder Strip */}
        <div className="relative z-10 border-t border-white/15 bg-[#121211]/90 backdrop-blur-md">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-white/10 px-4 sm:grid-cols-4 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
            <div className="py-3 pr-3 sm:px-4">
              <label
                htmlFor="hero-location"
                className="font-mono-tabular block text-[9px] tracking-[0.24em] text-[#A87C4F] uppercase"
              >
                Location
              </label>
              <select
                id="hero-location"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="mt-1 w-full bg-transparent text-xs font-medium text-[#F4F0E8] focus:outline-none sm:text-sm"
              >
                <option value="All" className="bg-[#121211]">
                  All Nairobi Enclaves
                </option>
                <option value="Westlands" className="bg-[#121211]">
                  Westlands / Riverside
                </option>
                <option value="Karen" className="bg-[#121211]">
                  Karen (Mbagathi Ridge)
                </option>
                <option value="Lavington" className="bg-[#121211]">
                  Lavington
                </option>
                <option value="Kilimani" className="bg-[#121211]">
                  Kilimani
                </option>
              </select>
            </div>

            <div className="py-3 pl-3 sm:px-4">
              <label
                htmlFor="hero-beds"
                className="font-mono-tabular block text-[9px] tracking-[0.24em] text-[#A87C4F] uppercase"
              >
                Bedrooms
              </label>
              <select
                id="hero-beds"
                value={bedroomFilter}
                onChange={(e) => setBedroomFilter(e.target.value)}
                className="mt-1 w-full bg-transparent text-xs font-medium text-[#F4F0E8] focus:outline-none sm:text-sm"
              >
                <option value="All" className="bg-[#121211]">
                  2 – 4 Bedrooms
                </option>
                <option value="2" className="bg-[#121211]">
                  2 Bedroom Suites
                </option>
                <option value="3" className="bg-[#121211]">
                  3 Bedroom Sky Suites
                </option>
                <option value="4" className="bg-[#121211]">
                  4 Bedroom Villas &amp; Duplex
                </option>
              </select>
            </div>

            <div className="py-3 pr-3 sm:px-4">
              <label
                htmlFor="hero-budget"
                className="font-mono-tabular block text-[9px] tracking-[0.24em] text-[#A87C4F] uppercase"
              >
                Budget (KSh)
              </label>
              <select
                id="hero-budget"
                value={budgetFilter}
                onChange={(e) => setBudgetFilter(e.target.value)}
                className="mt-1 w-full bg-transparent text-xs font-medium text-[#F4F0E8] focus:outline-none sm:text-sm"
              >
                <option value="All" className="bg-[#121211]">
                  KSh 18M – 90M+
                </option>
                <option value="under30" className="bg-[#121211]">
                  Under KSh 30M
                </option>
                <option value="30to60" className="bg-[#121211]">
                  KSh 30M – 60M
                </option>
                <option value="over60" className="bg-[#121211]">
                  Above KSh 60M
                </option>
              </select>
            </div>

            <div className="flex items-center justify-end py-2.5 pl-3 sm:pl-4">
              <a
                href="#residences"
                className="flex w-full items-center justify-center gap-2 bg-[#F4F0E8] px-4 py-2.5 font-mono-tabular text-[11px] font-semibold tracking-[0.18em] text-[#121211] uppercase transition hover:bg-[#C89763]"
              >
                Explore Units ({filteredListings.length})
                <ChevronRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ARCHITECTURAL MARQUEE BAND */}
      <div className="overflow-hidden border-y border-white/10 bg-[#171614] py-3">
        <div className="flex w-max items-center gap-10 whitespace-nowrap animate-marquee">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="flex items-center gap-10 font-mono-tabular text-[11px] tracking-[0.26em] text-[#A59E92] uppercase"
            >
              <span>Riverside Drive · Westlands</span>
              <span className="text-[#A87C4F]">◆</span>
              <span>Mbagathi Ridge · Karen</span>
              <span className="text-[#A87C4F]">◆</span>
              <span>0% 24-Month Off-Plan Payment Schedules</span>
              <span className="text-[#A87C4F]">◆</span>
              <span>Up to 9.4% Net Projected Nairobi Rental Yield</span>
              <span className="text-[#A87C4F]">◆</span>
              <span>Clean Sectional &amp; Freehold Titles</span>
              <span className="text-[#A87C4F]">◆</span>
            </div>
          ))}
        </div>
      </div>

      {/* CHAPTER 01: INTERACTIVE 3D ARCHITECTURAL TOWER & RESIDENCE EXPLORER (BASALT) */}
      <section id="explorer" className="bg-[#121211] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
            <div>
              <span className="font-mono-tabular text-[11px] tracking-[0.28em] text-[#A87C4F] uppercase">
                Chapter 01 · Interactive 3D Architectural Maquette
              </span>
              <h2 className="font-display mt-2 text-4xl font-light tracking-tight text-[#F4F0E8] sm:text-5xl">
                Kibo Tower &amp; Garden Villas
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#A59E92]">
              Orbit the sculptural limestone maquette and select any vertical tier to inspect floor
              elevations, live unit availability, and sync directly with our private viewing desk.
            </p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {/* Left/Center 3D Canvas */}
            <div className="lg:col-span-7">
              <ResidenceExplorer3D
                selectedTier={selectedTier}
                onSelectTier={(tier) => handleSelectTier(tier, false)}
              />
            </div>

            {/* Right-Hand Architectural Dossier */}
            <div className="flex flex-col justify-between border border-white/10 bg-[#171614] p-6 sm:p-8 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="font-mono-tabular text-[11px] tracking-[0.24em] text-[#C89763] uppercase">
                    {activeTierObj.code} · {activeTierObj.floors}
                  </span>
                  <span className="border border-[#A87C4F]/50 bg-[#A87C4F]/15 px-2.5 py-1 font-mono-tabular text-[10px] tracking-[0.16em] text-[#C89763] uppercase">
                    {activeTierObj.availableUnits} of {activeTierObj.totalUnits} Available
                  </span>
                </div>

                <h3 className="font-display mt-5 text-3xl font-light text-[#F4F0E8] sm:text-4xl">
                  {activeTierObj.id}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#B5AEA2]">
                  {activeTierObj.summary}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-px border border-white/10 bg-white/10">
                  <div className="bg-[#121211] p-4">
                    <span className="font-mono-tabular block text-[10px] tracking-[0.2em] text-[#A59E92] uppercase">
                      Starting Price
                    </span>
                    <span className="font-mono-tabular mt-1 block text-lg font-medium text-[#F4F0E8]">
                      {formatKshCompact(activeTierObj.priceKsh)}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[#A87C4F]">
                      {formatUsd(activeTierObj.priceUsd)}
                    </span>
                  </div>
                  <div className="bg-[#121211] p-4">
                    <span className="font-mono-tabular block text-[10px] tracking-[0.2em] text-[#A59E92] uppercase">
                      Floor Plate · Yield
                    </span>
                    <span className="font-mono-tabular mt-1 block whitespace-nowrap text-base font-medium text-[#F4F0E8]">
                      {activeTierObj.areaSqm}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[#A87C4F]">
                      {activeTierObj.yieldEstimate}
                    </span>
                  </div>
                </div>

                <ul className="mt-6 space-y-2.5">
                  {activeTierObj.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-sm text-[#D8D2C7]">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#A87C4F]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-col gap-2.5 border-t border-white/10 pt-6">
                <button
                  type="button"
                  onClick={() => handleSelectTier(activeTierObj.id, true)}
                  className="flex w-full cursor-pointer items-center justify-between bg-[#A87C4F] px-5 py-3.5 font-mono-tabular text-[11px] font-semibold tracking-[0.18em] text-[#121211] uppercase transition hover:bg-[#C89763]"
                >
                  <span>Schedule Private Viewing for {activeTierObj.id}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <span className="font-mono-tabular text-center text-[10px] tracking-[0.16em] text-[#8E877C] uppercase">
                  Synced live with the Private Viewing Scheduler below
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 02: CURATED PORTFOLIO & INTERACTIVE FLOOR PLAN DRAWER (WARM LIMESTONE) */}
      <section
        id="residences"
        className="border-y border-[#121211]/15 bg-[#F4F0E8] py-20 text-[#121211] lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-[#121211]/15 pb-8 lg:flex-row lg:items-end">
            <div>
              <span className="font-mono-tabular text-[11px] tracking-[0.28em] text-[#8A6136] uppercase">
                Chapter 02 · Nairobi Collection
              </span>
              <h2 className="font-display mt-2 text-4xl font-normal tracking-tight text-[#121211] sm:text-5xl">
                Curated Residences &amp; Villas
              </h2>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-wrap items-center gap-2">
              {["All", "Westlands", "Karen", "Lavington", "Kilimani"].map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setLocationFilter(loc)}
                  className={`cursor-pointer border px-3 py-1.5 font-mono-tabular text-[10px] tracking-[0.18em] uppercase transition ${
                    locationFilter === loc
                      ? "border-[#121211] bg-[#121211] text-[#F4F0E8]"
                      : "border-[#121211]/20 bg-transparent text-[#4F4A42] hover:border-[#121211]"
                  }`}
                >
                  {loc}
                </button>
              ))}
              <select
                aria-label="Filter by Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-[#121211]/20 bg-transparent px-3 py-1.5 font-mono-tabular text-[10px] tracking-[0.16em] text-[#121211] uppercase focus:border-[#121211] focus:outline-none"
              >
                <option value="All">All Statuses</option>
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
                  className="cursor-pointer px-2 py-1.5 font-mono-tabular text-[10px] tracking-[0.16em] text-[#8A6136] underline uppercase"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {filteredListings.length === 0 ? (
            <div className="mt-12 border border-[#121211]/15 bg-[#EAE3D5] p-12 text-center">
              <p className="font-display text-2xl text-[#121211]">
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
                className="mt-4 cursor-pointer bg-[#121211] px-5 py-2.5 font-mono-tabular text-[11px] tracking-[0.18em] text-[#F4F0E8] uppercase"
              >
                View All 6 Residences
              </button>
            </div>
          ) : (
            <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filteredListings.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col justify-between border border-[#121211]/15 bg-[#FAF8F4] transition hover:border-[#A87C4F]"
                >
                  <div>
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#121211]">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="bg-[#121211]/90 px-2.5 py-1 font-mono-tabular text-[10px] tracking-[0.18em] text-[#F4F0E8] uppercase">
                          {item.status}
                        </span>
                        <span className="bg-[#A87C4F] px-2.5 py-1 font-mono-tabular text-[10px] font-medium tracking-[0.14em] text-[#121211] uppercase">
                          {item.yieldPct} Yield
                        </span>
                      </div>
                      <span className="absolute right-3 bottom-3 bg-[#121211]/85 px-2.5 py-1 font-mono-tabular text-[10px] tracking-[0.14em] text-[#E4D5BC]">
                        {item.paymentBadge}
                      </span>
                    </div>

                    <div className="p-6">
                      <div className="flex items-center justify-between font-mono-tabular text-[10px] tracking-[0.2em] text-[#635C52] uppercase">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-[#8A6136]" />
                          {item.location}
                        </span>
                        <span>{item.code}</span>
                      </div>

                      <h3 className="font-display mt-2 text-2xl font-medium text-[#121211]">
                        {item.name}
                      </h3>

                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#524C44]">
                        {item.architectNote}
                      </p>

                      <div className="mt-5 grid grid-cols-3 divide-x divide-[#121211]/10 border-y border-[#121211]/10 py-3 font-mono-tabular text-xs">
                        <div className="pr-2">
                          <span className="block text-[9px] text-[#7A7368] uppercase">Area</span>
                          <span className="font-medium text-[#121211]">{item.areaSqm} sq m</span>
                        </div>
                        <div className="px-3">
                          <span className="block text-[9px] text-[#7A7368] uppercase">Layout</span>
                          <span className="font-medium text-[#121211]">
                            {item.bedrooms}BR · {item.bathrooms}BA
                          </span>
                        </div>
                        <div className="pl-3">
                          <span className="block text-[9px] text-[#7A7368] uppercase">Handover</span>
                          <span className="font-medium text-[#121211]">
                            {item.completion.replace("Ready for Occupation", "Ready")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#121211]/10 bg-[#F4F0E8]/70 px-6 py-4">
                    <div>
                      <span className="font-mono-tabular block text-base font-semibold text-[#121211]">
                        {formatKsh(item.priceKsh)}
                      </span>
                      <span className="font-mono-tabular text-[11px] text-[#635C52]">
                        {formatUsd(item.priceUsd)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveListing(item)}
                      className="inline-flex cursor-pointer items-center gap-1.5 border border-[#121211] bg-[#121211] px-3.5 py-2 font-mono-tabular text-[10px] tracking-[0.16em] text-[#F4F0E8] uppercase transition hover:bg-[#A87C4F] hover:border-[#A87C4F] hover:text-[#121211]"
                    >
                      Floor Plan
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CHAPTER 03: FULL-BLEED ROOFTOP SANCTUARY & AMENITIES (BASALT) */}
      <section id="amenities" className="bg-[#121211] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="relative overflow-hidden border border-white/10">
                <img
                  src="/images/courtyard-amenities.webp"
                  alt="Kibo Residences rooftop infinity pool and private timber pavilion overlooking Nairobi at sunset"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="absolute right-4 bottom-4 border border-white/15 bg-[#121211]/85 px-4 py-2 backdrop-blur-sm">
                  <span className="font-mono-tabular text-[10px] tracking-[0.22em] text-[#C89763] uppercase">
                    Level 17 · Residents&apos; Sky Pavilion
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <span className="font-mono-tabular text-[11px] tracking-[0.28em] text-[#A87C4F] uppercase">
                Chapter 03 · Architectural Infrastructure
              </span>
              <h2 className="font-display mt-2 text-4xl font-light text-[#F4F0E8] sm:text-5xl">
                Quiet Permanence,
                <br />
                Engineered for Nairobi.
              </h2>

              <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
                {AMENITIES.map((a) => (
                  <div key={a.num} className="flex gap-4 py-4">
                    <span className="font-mono-tabular text-xs font-medium text-[#A87C4F]">
                      {a.num}
                    </span>
                    <div>
                      <h3 className="text-sm font-medium tracking-wide text-[#F4F0E8]">
                        {a.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#A59E92]">{a.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 04: INTERACTIVE KSH MORTGAGE & OFF-PLAN PAYMENT CALCULATOR (WARM LIMESTONE) */}
      <section
        id="calculator"
        className="border-y border-[#121211]/15 bg-[#F4F0E8] py-20 text-[#121211] lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-[#121211]/15 pb-8 lg:flex-row lg:items-end">
            <div>
              <span className="font-mono-tabular text-[11px] tracking-[0.28em] text-[#8A6136] uppercase">
                Chapter 04 · Acquisition Structuring
              </span>
              <h2 className="font-display mt-2 text-4xl font-normal text-[#121211] sm:text-5xl">
                KSh Payment &amp; Mortgage Calculator
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#524C44]">
              Compare our 0% interest 24-month off-plan milestone schedule against Kenyan commercial
              bank mortgage financing, including Nairobi 4% urban stamp duty.
            </p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {/* Controls */}
            <div className="space-y-7 border border-[#121211]/15 bg-[#FAF8F4] p-6 sm:p-8 lg:col-span-7">
              <div className="grid grid-cols-2 gap-2 border border-[#121211]/15 p-1">
                <button
                  type="button"
                  onClick={() => setPlanMode("offplan")}
                  className={`cursor-pointer py-2.5 font-mono-tabular text-[11px] tracking-[0.15em] uppercase transition ${
                    planMode === "offplan"
                      ? "bg-[#121211] text-[#F4F0E8]"
                      : "text-[#524C44] hover:text-[#121211]"
                  }`}
                >
                  0% Developer 24-Mo Off-Plan
                </button>
                <button
                  type="button"
                  onClick={() => setPlanMode("mortgage")}
                  className={`cursor-pointer py-2.5 font-mono-tabular text-[11px] tracking-[0.15em] uppercase transition ${
                    planMode === "mortgage"
                      ? "bg-[#121211] text-[#F4F0E8]"
                      : "text-[#524C44] hover:text-[#121211]"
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
                    className="font-mono-tabular text-[11px] tracking-[0.2em] text-[#524C44] uppercase"
                  >
                    Residence Price (KSh)
                  </label>
                  <span className="font-mono-tabular text-xl font-semibold text-[#121211]">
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
                <div className="mt-1.5 flex justify-between font-mono-tabular text-[10px] text-[#7A7368]">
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
                    className="font-mono-tabular text-[11px] tracking-[0.2em] text-[#524C44] uppercase"
                  >
                    Initial Deposit ({depositPct}%)
                  </label>
                  <span className="font-mono-tabular text-base font-semibold text-[#121211]">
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
                <div className="mt-1.5 flex justify-between font-mono-tabular text-[10px] text-[#7A7368]">
                  <span>20% Min</span>
                  <span>35%</span>
                  <span>50%</span>
                </div>
              </div>

              {/* Mortgage Specific Controls */}
              {planMode === "mortgage" && (
                <div className="grid gap-6 border-t border-[#121211]/10 pt-5 sm:grid-cols-2">
                  <div>
                    <div className="flex items-baseline justify-between">
                      <label
                        htmlFor="calc-rate"
                        className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#524C44] uppercase"
                      >
                        Interest Rate p.a.
                      </label>
                      <span className="font-mono-tabular text-sm font-semibold text-[#121211]">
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
                        className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#524C44] uppercase"
                      >
                        Tenor
                      </label>
                      <span className="font-mono-tabular text-sm font-semibold text-[#121211]">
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
            <div className="flex flex-col justify-between border border-[#121211] bg-[#121211] p-6 text-[#F4F0E8] sm:p-8 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="font-mono-tabular text-[10px] tracking-[0.24em] text-[#C89763] uppercase">
                    {planMode === "offplan"
                      ? "0% Off-Plan · 24 Monthly Installments"
                      : `Kenyan Mortgage · ${mortgageRate.toFixed(1)}% / ${mortgageYears} Yrs`}
                  </span>
                  <SlidersHorizontal className="h-4 w-4 text-[#A87C4F]" />
                </div>

                <div className="mt-6">
                  <span className="font-mono-tabular block text-[10px] tracking-[0.22em] text-[#A59E92] uppercase">
                    Estimated Monthly Installment
                  </span>
                  <div className="font-mono-tabular mt-1 text-3xl font-semibold text-[#F4F0E8] sm:text-4xl">
                    {formatKsh(calcStats.monthlyInstallment)}
                  </div>
                  <span className="font-mono-tabular text-xs text-[#C89763]">
                    ≈ {formatUsd(calcStats.monthlyInstallment / 129.5)} / month
                  </span>
                </div>

                <div className="mt-6 space-y-3 border-t border-white/10 pt-5 font-mono-tabular text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#A59E92]">Booking Deposit ({depositPct}%)</span>
                    <span className="text-[#F4F0E8]">{formatKsh(calcStats.depositAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A59E92]">Balance Financed</span>
                    <span className="text-[#F4F0E8]">{formatKsh(calcStats.balance)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A59E92]">Nairobi Stamp Duty (4% Urban)</span>
                    <span className="text-[#C89763]">{formatKsh(calcStats.stampDuty)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A59E92]">Est. Legal &amp; Conveyancing (~1.5%)</span>
                    <span className="text-[#F4F0E8]">{formatKsh(calcStats.legalEstimate)}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSendPlanToAdvisor}
                className="mt-8 flex w-full cursor-pointer items-center justify-between bg-[#A87C4F] px-5 py-3.5 font-mono-tabular text-[11px] font-semibold tracking-[0.18em] text-[#121211] uppercase transition hover:bg-[#C89763]"
              >
                <span>Send Plan to Advisor</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 05: PRIVATE VIEWING & OFF-PLAN INQUIRY SCHEDULER (BASALT) */}
      <section id="viewing" className="bg-[#121211] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="font-mono-tabular text-[11px] tracking-[0.28em] text-[#A87C4F] uppercase">
                Chapter 05 · Private Viewing Desk
              </span>
              <h2 className="font-display mt-2 text-4xl font-light text-[#F4F0E8] sm:text-5xl">
                Reserve a Private
                <br />
                Architectural Tour
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#A59E92]">
                Private show-suite viewings at Riverside Drive and Mbagathi Ridge are hosted by our
                senior sales directors seven days a week. Every request logs directly to our live
                operations desk with an instant booking reference.
              </p>

              <div className="mt-8 space-y-4 border-t border-white/10 pt-6 text-sm text-[#D8D2C7]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A87C4F]" />
                  <div>
                    <div className="font-medium text-[#F4F0E8]">Sales Gallery &amp; Show Suite</div>
                    <div className="text-xs text-[#A59E92]">{STUDIO_ADDRESS}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#A87C4F]" />
                  <div>
                    <div className="font-medium text-[#F4F0E8]">Direct WhatsApp &amp; Private Line</div>
                    <div className="font-mono-tabular text-xs text-[#C89763]">+254 113 196 070</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#A87C4F]" />
                  <div>
                    <div className="font-medium text-[#F4F0E8]">Diaspora Virtual Walkthroughs</div>
                    <div className="text-xs text-[#A59E92]">
                      Live 4K WhatsApp &amp; Zoom tours available for UK, US, and UAE buyers.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-white/10 bg-[#171614] p-6 sm:p-8 lg:col-span-7">
              {confirmation ? (
                <div className="space-y-6 py-4">
                  <div className="inline-flex items-center gap-2 border border-[#A87C4F] bg-[#A87C4F]/15 px-3 py-1 font-mono-tabular text-[11px] tracking-[0.22em] text-[#C89763] uppercase">
                    <Check className="h-3.5 w-3.5" />
                    Private Viewing Confirmed
                  </div>
                  <h3 className="font-display text-3xl font-light text-[#F4F0E8]">
                    Reference{" "}
                    <span className="font-mono-tabular text-[#C89763]">{confirmation.refCode}</span>
                  </h3>
                  <p className="text-sm leading-relaxed text-[#B5AEA2]">
                    Your private architectural tour for{" "}
                    <strong className="text-[#F4F0E8]">{confirmation.listingName}</strong> on{" "}
                    <strong className="text-[#F4F0E8]">
                      {confirmation.date} at {confirmation.slot}
                    </strong>{" "}
                    has been recorded in our live Nairobi CRM.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={confirmation.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#A87C4F] px-5 py-3 font-mono-tabular text-[11px] font-semibold tracking-[0.18em] text-[#121211] uppercase transition hover:bg-[#C89763]"
                    >
                      Confirm on WhatsApp
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setConfirmation(null)}
                      className="cursor-pointer border border-white/20 px-5 py-3 font-mono-tabular text-[11px] tracking-[0.18em] text-[#F4F0E8] uppercase transition hover:border-[#A87C4F]"
                    >
                      Book Another Tour
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleViewingSubmit} className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="font-mono-tabular block text-[10px] tracking-[0.2em] text-[#A87C4F] uppercase">
                        Selected Residence Tier
                      </label>
                      <select
                        value={selectedTier}
                        onChange={(e) => handleSelectTier(e.target.value as ResidenceTierId, false)}
                        className="mt-1.5 w-full border border-white/15 bg-[#121211] px-3.5 py-2.5 text-sm text-[#F4F0E8] focus:border-[#A87C4F] focus:outline-none"
                      >
                        {RESIDENCE_TIERS.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.id} ({formatKshCompact(t.priceKsh)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="font-mono-tabular block text-[10px] tracking-[0.2em] text-[#A87C4F] uppercase">
                        Specific Residence
                      </label>
                      <select
                        value={viewingListing}
                        onChange={(e) => setViewingListing(e.target.value)}
                        className="mt-1.5 w-full border border-white/15 bg-[#121211] px-3.5 py-2.5 text-sm text-[#F4F0E8] focus:border-[#A87C4F] focus:outline-none"
                      >
                        {PROPERTY_LISTINGS.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name} ({p.location})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="font-mono-tabular block text-[10px] tracking-[0.2em] text-[#A59E92] uppercase">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="e.g. Dr. Wanjiku Njoroge"
                        className="mt-1.5 w-full border border-white/15 bg-[#121211] px-3.5 py-2.5 text-sm text-[#F4F0E8] placeholder:text-[#666058] focus:border-[#A87C4F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="font-mono-tabular block text-[10px] tracking-[0.2em] text-[#A59E92] uppercase">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        placeholder="name@company.co.ke"
                        className="mt-1.5 w-full border border-white/15 bg-[#121211] px-3.5 py-2.5 text-sm text-[#F4F0E8] placeholder:text-[#666058] focus:border-[#A87C4F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="font-mono-tabular block text-[10px] tracking-[0.2em] text-[#A59E92] uppercase">
                        Phone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder="+254 7XX XXX XXX"
                        className="mt-1.5 w-full border border-white/15 bg-[#121211] px-3.5 py-2.5 text-sm text-[#F4F0E8] placeholder:text-[#666058] focus:border-[#A87C4F] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="font-mono-tabular block text-[10px] tracking-[0.2em] text-[#A59E92] uppercase">
                        Preferred Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="mt-1.5 w-full border border-white/15 bg-[#121211] px-3.5 py-2.5 text-sm text-[#F4F0E8] focus:border-[#A87C4F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="font-mono-tabular block text-[10px] tracking-[0.2em] text-[#A59E92] uppercase">
                        Time Slot (EAT)
                      </label>
                      <select
                        value={preferredSlot}
                        onChange={(e) => setPreferredSlot(e.target.value)}
                        className="mt-1.5 w-full border border-white/15 bg-[#121211] px-3.5 py-2.5 text-sm text-[#F4F0E8] focus:border-[#A87C4F] focus:outline-none"
                      >
                        <option value="10:00 AM EAT">10:00 AM EAT</option>
                        <option value="11:00 AM EAT">11:00 AM EAT</option>
                        <option value="2:00 PM EAT">2:00 PM EAT</option>
                        <option value="4:00 PM EAT">4:00 PM EAT</option>
                        <option value="Virtual 4K Tour">Virtual 4K Tour</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-mono-tabular block text-[10px] tracking-[0.2em] text-[#A59E92] uppercase">
                        Financing Track
                      </label>
                      <select
                        value={financingType}
                        onChange={(e) => setFinancingType(e.target.value)}
                        className="mt-1.5 w-full border border-white/15 bg-[#121211] px-3.5 py-2.5 text-sm text-[#F4F0E8] focus:border-[#A87C4F] focus:outline-none"
                      >
                        <option value="Developer Off-Plan (0%)">Developer Off-Plan (0%)</option>
                        <option value="Kenyan Mortgage (13.8%)">Kenyan Mortgage (13.8%)</option>
                        <option value="Cash / Milestone Split">Cash / Milestone Split</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="font-mono-tabular block text-[10px] tracking-[0.2em] text-[#A59E92] uppercase">
                      Notes or Payment Plan Summary
                    </label>
                    <textarea
                      rows={3}
                      value={viewingNotes}
                      onChange={(e) => setViewingNotes(e.target.value)}
                      placeholder="Floor preference, investment yield goals, or diaspora viewing instructions..."
                      className="mt-1.5 w-full border border-white/15 bg-[#121211] px-3.5 py-2.5 text-sm text-[#F4F0E8] placeholder:text-[#666058] focus:border-[#A87C4F] focus:outline-none"
                    />
                  </div>

                  {submitError && (
                    <div className="border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
                      {submitError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full cursor-pointer items-center justify-between bg-[#F4F0E8] px-6 py-3.5 font-mono-tabular text-[11px] font-semibold tracking-[0.2em] text-[#121211] uppercase transition hover:bg-[#C89763] disabled:opacity-50"
                  >
                    <span>
                      {submitting
                        ? "Confirming Private Viewing..."
                        : `Confirm Private Viewing · ${formatKshCompact(viewingBudget)}`}
                    </span>
                    <Calendar className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* MONUMENTAL EDITORIAL FOOTER */}
      <footer className="border-t border-white/10 bg-[#0D0D0C] pt-16 pb-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 border-b border-white/10 pb-12 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="font-mono-tabular text-[10px] tracking-[0.28em] text-[#A87C4F] uppercase">
                Nairobi Flagship Developments
              </div>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#A59E92]">
                Architectural residences crafted for generational permanence across Riverside Drive,
                Karen, Lavington, and Kilimani.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setConciergeOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-2 border border-[#A87C4F]/60 px-4 py-2 font-mono-tabular text-[10px] tracking-[0.18em] text-[#C89763] uppercase transition hover:bg-[#A87C4F] hover:text-[#121211]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Open AI Property Concierge
                </button>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 border border-white/15 px-4 py-2 font-mono-tabular text-[10px] tracking-[0.18em] text-[#D8D2C7] uppercase transition hover:border-[#F4F0E8]"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  Live Sales CRM
                </Link>
              </div>
            </div>

            <div>
              <div className="font-mono-tabular text-[10px] tracking-[0.24em] text-[#A87C4F] uppercase">
                Sales Gallery
              </div>
              <p className="mt-3 text-sm text-[#D8D2C7]">{STUDIO_ADDRESS}</p>
              <p className="mt-1 font-mono-tabular text-xs text-[#A59E92]">+254 113 196 070</p>
              <p className="mt-1 font-mono-tabular text-xs text-[#A59E92]">{CONTACT_EMAIL}</p>
            </div>

            <div>
              <div className="font-mono-tabular text-[10px] tracking-[0.24em] text-[#A87C4F] uppercase">
                Quick Navigation
              </div>
              <ul className="mt-3 space-y-2 text-xs text-[#A59E92]">
                <li>
                  <a href="#explorer" className="transition hover:text-[#F4F0E8]">
                    3D Tower Explorer
                  </a>
                </li>
                <li>
                  <a href="#residences" className="transition hover:text-[#F4F0E8]">
                    Residences &amp; Floor Plans
                  </a>
                </li>
                <li>
                  <a href="#calculator" className="transition hover:text-[#F4F0E8]">
                    KSh Payment Calculator
                  </a>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-[#C89763]"
                  >
                    WhatsApp Private Desk
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="font-display text-[clamp(3.2rem,10vw,7.5rem)] leading-[0.82] font-light tracking-[0.06em] text-white/10 select-none">
              KIBO RESIDENCES
            </div>
            <div className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#7A7368] uppercase">
              Crafted by Origin Technologies · Nairobi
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
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-[#A87C4F]/40 bg-[#121211] text-[#F4F0E8] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#121211]/95 px-6 py-4 backdrop-blur-sm">
              <div>
                <span className="font-mono-tabular text-[10px] tracking-[0.24em] text-[#C89763] uppercase">
                  {activeListing.code} · {activeListing.address}
                </span>
                <h3 className="font-display text-2xl font-light text-[#F4F0E8]">
                  {activeListing.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveListing(null)}
                aria-label="Close floor plan modal"
                className="cursor-pointer border border-white/15 p-2 text-[#A59E92] hover:border-[#A87C4F] hover:text-[#F4F0E8]"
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
                <p className="mt-4 text-sm leading-relaxed text-[#B5AEA2]">
                  {activeListing.architectNote}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 font-mono-tabular text-xs">
                  <div>
                    <span className="block text-[9px] text-[#A59E92] uppercase">Guide Price</span>
                    <span className="text-sm font-semibold text-[#F4F0E8]">
                      {formatKsh(activeListing.priceKsh)}
                    </span>
                    <span className="block text-[11px] text-[#C89763]">
                      {formatUsd(activeListing.priceUsd)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-[#A59E92] uppercase">
                      Projected Yield
                    </span>
                    <span className="text-sm font-semibold text-[#F4F0E8]">
                      {activeListing.yieldPct} Net p.a.
                    </span>
                    <span className="block text-[11px] text-[#A59E92]">
                      {activeListing.completion}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 font-mono-tabular text-[10px] tracking-[0.22em] text-[#C89763] uppercase">
                    <Compass className="h-3.5 w-3.5" />
                    Architectural Floor Plate ({activeListing.areaSqm} sq m)
                  </div>

                  {/* Schematic Architectural Room Breakdown */}
                  <div className="mt-3 divide-y divide-white/10 border border-white/10 bg-[#171614]">
                    {activeListing.floorPlanRooms.map((room) => (
                      <div
                        key={room.label}
                        className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                      >
                        <span className="text-[#D8D2C7]">{room.label}</span>
                        <span className="font-mono-tabular text-[#C89763]">{room.size}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5">
                    <span className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#A59E92] uppercase">
                      Signature Specifications
                    </span>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-[#D8D2C7]">
                      {activeListing.features.map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <Check className="h-3.5 w-3.5 shrink-0 text-[#A87C4F]" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleBookFromListing(activeListing)}
                  className="mt-6 flex w-full cursor-pointer items-center justify-between bg-[#A87C4F] px-5 py-3.5 font-mono-tabular text-[11px] font-semibold tracking-[0.18em] text-[#121211] uppercase transition hover:bg-[#C89763]"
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
