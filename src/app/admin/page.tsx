"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Download,
  RefreshCw,
  Search,
  TrendingUp,
} from "lucide-react";
import { formatKsh, formatKshCompact } from "@/lib/properties";

interface ViewingRecord {
  id: string;
  ref_code: string;
  client_name: string;
  email: string;
  phone: string;
  residence_tier: string;
  listing_name: string;
  preferred_date: string;
  preferred_slot: string;
  budget_ksh: number;
  financing_type: string;
  notes: string;
  status: "Pending" | "Confirmed" | "Toured" | "Offer Made" | "Closed";
  created_at: string;
}

const STATUSES = ["All", "Pending", "Confirmed", "Toured", "Offer Made", "Closed"] as const;

const STATUS_BADGE: Record<ViewingRecord["status"], string> = {
  Pending: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  Confirmed: "border-sky-400/40 bg-sky-400/15 text-sky-300",
  Toured: "border-[#A87C4F]/60 bg-[#A87C4F]/20 text-[#E4C29A]",
  "Offer Made": "border-emerald-400/40 bg-emerald-400/15 text-emerald-300",
  Closed: "border-white/25 bg-white/10 text-[#F4F0E8]",
};

export default function AdminDashboardPage() {
  const [viewings, setViewings] = useState<ViewingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadViewings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/viewings", { cache: "no-store" });
      const data = await res.json();
      setViewings(Array.isArray(data.viewings) ? data.viewings : []);
    } catch {
      setViewings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadViewings();
  }, [loadViewings]);

  async function updateStatus(id: string, status: ViewingRecord["status"]) {
    setUpdatingId(id);
    try {
      const res = await fetch("/api/viewings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        setViewings((prev) => prev.map((v) => (v.id === id ? { ...v, status } : v)));
      }
    } finally {
      setUpdatingId(null);
    }
  }

  const filtered = useMemo(() => {
    return viewings.filter((v) => {
      if (statusFilter !== "All" && v.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          v.client_name.toLowerCase().includes(q) ||
          v.ref_code.toLowerCase().includes(q) ||
          v.listing_name.toLowerCase().includes(q) ||
          v.residence_tier.toLowerCase().includes(q) ||
          v.phone.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [viewings, statusFilter, searchQuery]);

  const kpis = useMemo(() => {
    const total = viewings.length;
    const confirmed = viewings.filter(
      (v) => v.status === "Confirmed" || v.status === "Toured" || v.status === "Offer Made"
    ).length;
    const pipelineKsh = viewings.reduce((acc, v) => acc + Number(v.budget_ksh || 0), 0);
    const offPlan = viewings.filter((v) =>
      (v.financing_type || "").toLowerCase().includes("off-plan")
    ).length;
    return { total, confirmed, pipelineKsh, offPlan };
  }, [viewings]);

  function exportCsv() {
    const headers = [
      "Ref Code",
      "Client Name",
      "Email",
      "Phone",
      "Tier",
      "Listing",
      "Preferred Date",
      "Slot",
      "Budget (KSh)",
      "Financing",
      "Status",
      "Notes",
    ];
    const rows = filtered.map((v) => [
      v.ref_code,
      v.client_name,
      v.email,
      v.phone,
      v.residence_tier,
      v.listing_name,
      v.preferred_date,
      v.preferred_slot,
      String(v.budget_ksh),
      v.financing_type,
      v.status,
      (v.notes || "").replace(/\n/g, " "),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kibo-residences-viewings-crm.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-[#121211] text-[#F4F0E8]">
      <header className="border-b border-white/10 bg-[#171614]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 border border-white/15 px-3 py-1.5 font-mono-tabular text-[10px] tracking-[0.18em] text-[#D8D2C7] uppercase transition hover:border-[#A87C4F] hover:text-[#F4F0E8]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Live Site
            </Link>
            <div>
              <span className="font-mono-tabular block text-[9px] tracking-[0.26em] text-[#A87C4F] uppercase">
                Kibo Residences · Sales Operations
              </span>
              <h1 className="font-display text-2xl font-light text-[#F4F0E8]">
                Viewings &amp; Property Leads CRM
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadViewings}
              className="inline-flex cursor-pointer items-center gap-2 border border-white/15 px-3.5 py-2 font-mono-tabular text-[10px] tracking-[0.18em] text-[#D8D2C7] uppercase transition hover:border-[#A87C4F]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex cursor-pointer items-center gap-2 bg-[#A87C4F] px-4 py-2 font-mono-tabular text-[10px] font-semibold tracking-[0.18em] text-[#121211] uppercase transition hover:bg-[#C89763]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="border border-white/10 bg-[#171614] p-5">
            <div className="flex items-center justify-between font-mono-tabular text-[10px] tracking-[0.2em] text-[#A59E92] uppercase">
              <span>Total Viewings</span>
              <Calendar className="h-4 w-4 text-[#A87C4F]" />
            </div>
            <div className="font-mono-tabular mt-2 text-3xl font-semibold text-[#F4F0E8]">
              {kpis.total}
            </div>
          </div>

          <div className="border border-white/10 bg-[#171614] p-5">
            <div className="flex items-center justify-between font-mono-tabular text-[10px] tracking-[0.2em] text-[#A59E92] uppercase">
              <span>Active / Confirmed</span>
              <Building2 className="h-4 w-4 text-[#A87C4F]" />
            </div>
            <div className="font-mono-tabular mt-2 text-3xl font-semibold text-[#C89763]">
              {kpis.confirmed}
            </div>
          </div>

          <div className="border border-white/10 bg-[#171614] p-5">
            <div className="flex items-center justify-between font-mono-tabular text-[10px] tracking-[0.2em] text-[#A59E92] uppercase">
              <span>Pipeline Value</span>
              <TrendingUp className="h-4 w-4 text-[#A87C4F]" />
            </div>
            <div className="font-mono-tabular mt-2 truncate text-2xl font-semibold text-[#F4F0E8] sm:text-3xl">
              {formatKshCompact(kpis.pipelineKsh)}
            </div>
          </div>

          <div className="border border-white/10 bg-[#171614] p-5">
            <div className="flex items-center justify-between font-mono-tabular text-[10px] tracking-[0.2em] text-[#A59E92] uppercase">
              <span>Hot Off-Plan Leads</span>
              <span className="h-2 w-2 rounded-full bg-[#C89763]" />
            </div>
            <div className="font-mono-tabular mt-2 text-3xl font-semibold text-[#F4F0E8]">
              {kpis.offPlan}
            </div>
          </div>
        </div>

        {/* Search & Status Filters */}
        <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`cursor-pointer border px-3 py-1.5 font-mono-tabular text-[10px] tracking-[0.16em] uppercase transition ${
                  statusFilter === st
                    ? "border-[#A87C4F] bg-[#A87C4F] text-[#121211] font-semibold"
                    : "border-white/15 bg-[#171614] text-[#B5AEA2] hover:border-[#A87C4F]/60"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7A7368]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ref, client, residence..."
              className="w-full border border-white/15 bg-[#171614] py-2 pr-3 pl-9 text-sm text-[#F4F0E8] placeholder:text-[#7A7368] focus:border-[#A87C4F] focus:outline-none"
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="mt-6 hidden overflow-x-auto border border-white/10 bg-[#171614] md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-[#121211] font-mono-tabular text-[10px] tracking-[0.2em] text-[#A59E92] uppercase">
                <th className="px-4 py-3.5">Ref</th>
                <th className="px-4 py-3.5">Client</th>
                <th className="px-4 py-3.5">Residence &amp; Tier</th>
                <th className="px-4 py-3.5">Tour Schedule</th>
                <th className="px-4 py-3.5">Budget &amp; Plan</th>
                <th className="px-4 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filtered.map((v) => (
                <tr key={v.id} className="transition hover:bg-white/[0.02]">
                  <td className="px-4 py-4 font-mono-tabular text-xs font-medium text-[#C89763] whitespace-nowrap">
                    {v.ref_code}
                  </td>
                  <td className="px-4 py-4">
                    <div className="font-medium text-[#F4F0E8]">{v.client_name}</div>
                    <div className="font-mono-tabular text-[11px] text-[#A59E92]">{v.phone}</div>
                    <div className="text-[11px] text-[#7A7368]">{v.email}</div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="font-medium text-[#F4F0E8]">{v.listing_name}</div>
                    <div className="font-mono-tabular text-[11px] text-[#A87C4F]">
                      {v.residence_tier}
                    </div>
                  </td>
                  <td className="px-4 py-4 font-mono-tabular text-xs whitespace-nowrap">
                    <div className="text-[#F4F0E8]">{v.preferred_date}</div>
                    <div className="text-[#A59E92]">{v.preferred_slot}</div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="font-mono-tabular text-xs font-semibold text-[#F4F0E8]">
                      {formatKsh(v.budget_ksh)}
                    </div>
                    <div className="text-[11px] text-[#A59E92]">{v.financing_type}</div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <select
                      aria-label={`Update status for ${v.ref_code}`}
                      disabled={updatingId === v.id}
                      value={v.status}
                      onChange={(e) =>
                        updateStatus(v.id, e.target.value as ViewingRecord["status"])
                      }
                      className={`cursor-pointer border px-2.5 py-1.5 font-mono-tabular text-[11px] focus:outline-none ${STATUS_BADGE[v.status]}`}
                    >
                      {STATUSES.filter((s) => s !== "All").map((st) => (
                        <option key={st} value={st} className="bg-[#121211] text-[#F4F0E8]">
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-[#A59E92]">
                    No viewing records match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="mt-6 space-y-4 md:hidden">
          {filtered.map((v) => (
            <div key={v.id} className="border border-white/10 bg-[#171614] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-xs font-semibold text-[#C89763]">
                  {v.ref_code}
                </span>
                <select
                  aria-label={`Update status for ${v.ref_code}`}
                  disabled={updatingId === v.id}
                  value={v.status}
                  onChange={(e) =>
                    updateStatus(v.id, e.target.value as ViewingRecord["status"])
                  }
                  className={`border px-2 py-1 font-mono-tabular text-[10px] ${STATUS_BADGE[v.status]}`}
                >
                  {STATUSES.filter((s) => s !== "All").map((st) => (
                    <option key={st} value={st} className="bg-[#121211] text-[#F4F0E8]">
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-2 font-medium text-[#F4F0E8]">{v.client_name}</div>
              <div className="font-mono-tabular text-xs text-[#A59E92]">{v.phone}</div>
              <div className="mt-3 border-t border-white/10 pt-3 text-xs">
                <div className="text-[#F4F0E8]">{v.listing_name}</div>
                <div className="mt-1 flex justify-between font-mono-tabular text-[11px] text-[#A59E92]">
                  <span>
                    {v.preferred_date} · {v.preferred_slot}
                  </span>
                  <span className="text-[#C89763]">{formatKshCompact(v.budget_ksh)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
