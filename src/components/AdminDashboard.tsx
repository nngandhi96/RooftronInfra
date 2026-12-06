"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { COMPANY_INFO } from "@/data/company";
import { RooftronLogo } from "@/components/icons/RooftronLogo";
import type { AdminInquiryRecord, InquiryStatus } from "@/types/product";

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  isPasswordConfigured: boolean;
}

const STATUS_META: Record<
  InquiryStatus,
  { label: string; badgeClass: string; borderClass: string }
> = {
  new: {
    label: "New",
    badgeClass: "bg-safety-500/15 text-safety-600 border-safety-500/40",
    borderClass: "border-t-safety-500",
  },
  in_review: {
    label: "In Review",
    badgeClass: "bg-roofblue-600/15 text-roofblue-600 border-roofblue-600/40",
    borderClass: "border-t-roofblue-600",
  },
  quoted: {
    label: "Quoted",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-300",
    borderClass: "border-t-emerald-600",
  },
  closed: {
    label: "Closed",
    badgeClass: "bg-steel-200 text-steel-700 border-steel-300",
    borderClass: "border-t-steel-700",
  },
};

const ALL_STATUSES: readonly InquiryStatus[] = [
  "new",
  "in_review",
  "quoted",
  "closed",
];

function formatDateTime(iso: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

function buildWhatsappUrl(inquiry: AdminInquiryRecord): string {
  const digits = inquiry.phone.replace(/\D/g, "");
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  const text = `Hello ${inquiry.contact_person || inquiry.company_name}, thank you for submitting your quote inquiry (${inquiry.quote_ref}) for ${inquiry.primary_product} to ${COMPANY_INFO.legalName}. Our Patna estimation desk would like to discuss your requirement.`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

function buildMailtoUrl(inquiry: AdminInquiryRecord): string {
  const subject = `Quote Response - ${inquiry.quote_ref} (${inquiry.primary_product})`;
  const body = `Dear ${inquiry.contact_person || "Sir/Madam"},\n\nThank you for your inquiry (${inquiry.quote_ref}) from ${inquiry.company_name} for ${inquiry.primary_product} (Delivery Site: ${inquiry.site_location}).\n\nRegards,\n${COMPANY_INFO.legalName}\n${COMPANY_INFO.phoneDisplay}`;
  return `mailto:${inquiry.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function escapeCsvCell(raw: string | null | undefined): string {
  const value = raw ?? "";
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

function downloadCsv(rows: AdminInquiryRecord[]) {
  const headers = [
    "Quote Ref",
    "Date (IST)",
    "Status",
    "Company Name",
    "Contact Person",
    "Phone",
    "Email",
    "Delivery Location",
    "Primary Product",
    "Estimated Volume",
    "BOQ Notes",
  ];
  const lines = [
    headers.map((h) => escapeCsvCell(h)).join(","),
    ...rows.map((r) =>
      [
        r.quote_ref,
        formatDateTime(r.created_at),
        STATUS_META[r.status].label,
        r.company_name,
        r.contact_person,
        r.phone,
        r.email,
        r.site_location,
        r.primary_product,
        r.estimated_volume,
        r.boq_notes,
      ]
        .map((cell) => escapeCsvCell(cell))
        .join(",")
    ),
  ];

  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `rooftron-inquiries-${stamp}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

async function queryInquiries(): Promise<{
  inquiries?: AdminInquiryRecord[];
  error?: string;
  unauthorized?: boolean;
}> {
  try {
    const response = await fetch("/api/admin/inquiries", {
      cache: "no-store",
    });
    if (response.status === 401) {
      return { unauthorized: true };
    }
    const data = (await response.json().catch(() => ({}))) as {
      inquiries?: AdminInquiryRecord[];
      error?: string;
    };
    if (!response.ok) {
      return { error: data.error || "Unable to fetch inquiries." };
    }
    return { inquiries: data.inquiries ?? [] };
  } catch {
    return { error: "Network error while loading inquiries." };
  }
}

export function AdminDashboard({
  initialAuthenticated,
  isPasswordConfigured,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [inquiries, setInquiries] = useState<AdminInquiryRecord[]>([]);
  const [loading, setLoading] = useState(initialAuthenticated);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<InquiryStatus | "all">(
    "all"
  );
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedInquiry, setSelectedInquiry] =
    useState<AdminInquiryRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!authenticated) return;
    let cancelled = false;
    void (async () => {
      const result = await queryInquiries();
      if (cancelled) return;
      if (result.unauthorized) {
        setAuthenticated(false);
      } else if (result.error) {
        setLoadError(result.error);
      } else {
        setLoadError(null);
        setInquiries(result.inquiries ?? []);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [authenticated]);

  async function handleRefresh() {
    setLoading(true);
    setLoadError(null);
    const result = await queryInquiries();
    if (result.unauthorized) {
      setAuthenticated(false);
    } else if (result.error) {
      setLoadError(result.error);
    } else {
      setInquiries(result.inquiries ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (!selectedInquiry) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelectedInquiry(null);
        setConfirmDeleteId(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedInquiry]);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);

    try {
      const response = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        setAuthError(data.error || "Unable to sign in.");
        return;
      }
      setPassword("");
      setLoadError(null);
      setLoading(true);
      setAuthenticated(true);
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setInquiries([]);
    setSelectedInquiry(null);
  }

  async function handleStatusChange(id: string, nextStatus: InquiryStatus) {
    setUpdatingId(id);
    setLoadError(null);
    try {
      const response = await fetch("/api/admin/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      if (response.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = (await response.json().catch(() => ({}))) as {
        inquiry?: AdminInquiryRecord;
        error?: string;
      };
      if (!response.ok || !data.inquiry) {
        setLoadError(data.error || "Failed to update status.");
        return;
      }
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? data.inquiry! : item))
      );
      setSelectedInquiry((prev) => (prev?.id === id ? data.inquiry! : prev));
    } catch {
      setLoadError("Network error while updating status.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDelete(id: string) {
    setUpdatingId(id);
    setLoadError(null);
    try {
      const response = await fetch(
        `/api/admin/inquiries?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (response.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        setLoadError(data.error || "Failed to delete inquiry.");
        return;
      }
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      if (selectedInquiry?.id === id) {
        setSelectedInquiry(null);
      }
      setConfirmDeleteId(null);
    } catch {
      setLoadError("Network error while deleting inquiry.");
    } finally {
      setUpdatingId(null);
    }
  }

  const counts = useMemo(() => {
    const result: Record<InquiryStatus | "all", number> = {
      all: inquiries.length,
      new: 0,
      in_review: 0,
      quoted: 0,
      closed: 0,
    };
    for (const item of inquiries) {
      result[item.status] += 1;
    }
    return result;
  }, [inquiries]);

  const filteredInquiries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return [
        item.quote_ref,
        item.company_name,
        item.contact_person,
        item.phone,
        item.email,
        item.site_location,
        item.primary_product,
        item.boq_notes ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [inquiries, searchQuery, statusFilter]);

  if (!authenticated) {
    return (
      <main className="min-h-screen bg-navy-950 blueprint-grid-dark flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-steel-300 border-t-4 border-t-safety-500 rounded-[2px] shadow-2xl overflow-hidden">
          <div className="bg-navy-900 text-white px-6 py-5 flex items-center gap-3">
            <div className="w-11 h-11 shrink-0 bg-white rounded-[2px] p-1">
              <RooftronLogo />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-safety-400">
                Internal Operations Portal
              </div>
              <h1 className="font-display font-extrabold text-2xl uppercase tracking-tight leading-none mt-0.5">
                Rooftron Admin Desk
              </h1>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {!isPasswordConfigured ? (
              <div className="bg-amber-50 border-l-4 border-safety-500 p-4 text-xs text-steel-900 space-y-2 rounded-[2px]">
                <p className="font-bold uppercase tracking-wider text-safety-600">
                  Admin Password Setup Required
                </p>
                <p className="leading-relaxed">
                  Add{" "}
                  <code className="font-mono bg-white px-1.5 py-0.5 border border-steel-200">
                    ADMIN_DASHBOARD_PASSWORD
                  </code>{" "}
                  in <strong>Vercel → Settings → Environment Variables</strong>{" "}
                  (or <code className="font-mono">.env.local</code>) and
                  redeploy to unlock this dashboard.
                </p>
              </div>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="adminPassword"
                    className="block text-xs font-bold uppercase tracking-wider text-navy-900 mb-1.5"
                  >
                    Admin Password
                  </label>
                  <div className="relative">
                    <input
                      id="adminPassword"
                      type={showPassword ? "text" : "password"}
                      required
                      autoFocus
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter dashboard password"
                      className="w-full bg-steel-50 border border-steel-300 px-3.5 py-2.5 pr-16 text-sm rounded-[2px] focus:outline-none focus:border-roofblue-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold uppercase tracking-wider text-steel-700 hover:text-navy-900 cursor-pointer"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="bg-red-50 border-l-4 border-safety-600 px-3.5 py-2.5 text-xs text-red-900 rounded-[2px]"
                  >
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full bg-safety-500 hover:bg-safety-600 disabled:opacity-60 text-white font-display font-bold uppercase tracking-wider text-base py-3 rounded-[2px] transition-colors cursor-pointer"
                >
                  {authLoading ? "Verifying..." : "Sign In to Dashboard"}
                </button>
              </form>
            )}

            <div className="pt-3 border-t border-steel-200 flex items-center justify-between text-xs">
              <Link
                href="/"
                className="font-semibold text-roofblue-600 hover:text-navy-900"
              >
                &larr; Back to Public Website
              </Link>
              <span className="text-steel-700 font-mono text-[11px]">
                {COMPANY_INFO.domainShort}
              </span>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-steel-100 text-steel-900">
      {/* Top Admin Header */}
      <header className="bg-navy-900 text-white border-b border-navy-800 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 bg-white rounded-[2px] p-0.5 shrink-0">
              <RooftronLogo />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-widest text-safety-400">
                Rooftron Infra • Estimation &amp; Sales Desk
              </div>
              <h1 className="font-display font-extrabold text-xl uppercase tracking-tight truncate">
                Quote &amp; BOQ Inquiries Dashboard
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              className="hidden sm:inline-flex items-center px-3 py-1.5 text-xs font-semibold border border-white/20 hover:bg-white/10 rounded-[2px] transition-colors"
            >
              Website
            </Link>
            <button
              type="button"
              onClick={() => void handleRefresh()}
              disabled={loading}
              className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-navy-800 hover:bg-roofblue-600 border border-white/15 rounded-[2px] transition-colors cursor-pointer disabled:opacity-60"
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
            <button
              type="button"
              onClick={() => downloadCsv(filteredInquiries)}
              disabled={filteredInquiries.length === 0}
              className="hidden md:inline-flex px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-roofblue-600 hover:bg-roofblue-500 rounded-[2px] transition-colors cursor-pointer disabled:opacity-50"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-safety-500 hover:bg-safety-600 rounded-[2px] transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* KPI Status Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`text-left bg-white border border-steel-200 border-t-2 border-t-navy-900 p-4 rounded-[2px] transition-shadow cursor-pointer ${
              statusFilter === "all" ? "ring-2 ring-navy-900" : "hover:shadow-sm"
            }`}
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-steel-700">
              Total Inquiries
            </div>
            <div className="font-display font-extrabold text-3xl text-navy-900 mt-1">
              {counts.all}
            </div>
          </button>

          {ALL_STATUSES.map((status) => {
            const meta = STATUS_META[status];
            const isActive = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`text-left bg-white border border-steel-200 border-t-2 ${meta.borderClass} p-4 rounded-[2px] transition-shadow cursor-pointer ${
                  isActive ? "ring-2 ring-navy-900" : "hover:shadow-sm"
                }`}
              >
                <div className="text-[11px] font-bold uppercase tracking-wider text-steel-700">
                  {meta.label}
                </div>
                <div className="font-display font-extrabold text-3xl text-navy-900 mt-1">
                  {counts[status]}
                </div>
              </button>
            );
          })}
        </div>

        {/* Search & Filter Toolbar */}
        <div className="bg-white border border-steel-200 p-4 rounded-[2px] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-xl">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Ref ID, Company, Contact, Phone, City, Product..."
              className="w-full bg-steel-50 border border-steel-300 px-3.5 py-2 text-sm rounded-[2px] focus:outline-none focus:border-roofblue-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-steel-700 font-medium">
              Showing{" "}
              <strong className="text-navy-900">
                {filteredInquiries.length}
              </strong>{" "}
              of {inquiries.length}
            </span>
            <button
              type="button"
              onClick={() => downloadCsv(filteredInquiries)}
              disabled={filteredInquiries.length === 0}
              className="md:hidden px-3 py-1.5 font-bold uppercase tracking-wider bg-roofblue-600 text-white rounded-[2px] disabled:opacity-50"
            >
              Export CSV
            </button>
          </div>
        </div>

        {loadError && (
          <div
            role="alert"
            className="bg-red-50 border-l-4 border-safety-600 px-4 py-3 text-xs text-red-900 rounded-[2px]"
          >
            {loadError}
          </div>
        )}

        {/* Inquiries List */}
        {loading && inquiries.length === 0 ? (
          <div className="bg-white border border-steel-200 p-12 text-center text-sm text-steel-700 rounded-[2px]">
            Loading inquiries from Supabase...
          </div>
        ) : filteredInquiries.length === 0 ? (
          <div className="bg-white border border-steel-200 p-12 text-center space-y-2 rounded-[2px]">
            <p className="font-display font-bold text-xl text-navy-900 uppercase">
              No Matching Inquiries Found
            </p>
            <p className="text-xs text-steel-700">
              {inquiries.length === 0
                ? "Submitted quote inquiries from the website will appear here."
                : "Try clearing your search filter or switching status tabs."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block bg-white border border-steel-200 rounded-[2px] overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-steel-50 border-b border-steel-200 text-[11px] font-bold uppercase tracking-wider text-steel-700">
                    <th className="py-3 px-4">Quote Ref &amp; Time</th>
                    <th className="py-3 px-4">Company &amp; Contact</th>
                    <th className="py-3 px-4">Phone / Email</th>
                    <th className="py-3 px-4">Product &amp; Volume</th>
                    <th className="py-3 px-4">Delivery Site</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-steel-200 text-xs">
                  {filteredInquiries.map((inquiry) => {
                    const meta = STATUS_META[inquiry.status];
                    const isUpdating = updatingId === inquiry.id;
                    return (
                      <tr
                        key={inquiry.id}
                        className="hover:bg-steel-50/80 transition-colors align-top"
                      >
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="font-mono font-bold text-navy-900">
                            {inquiry.quote_ref}
                          </div>
                          <div className="text-[11px] text-steel-700 mt-0.5">
                            {formatDateTime(inquiry.created_at)}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-navy-900">
                            {inquiry.company_name}
                          </div>
                          <div className="text-steel-700 mt-0.5">
                            {inquiry.contact_person}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div>
                            <a
                              href={`tel:${inquiry.phone}`}
                              className="font-semibold text-navy-900 hover:text-roofblue-600"
                            >
                              {inquiry.phone}
                            </a>
                          </div>
                          <div className="mt-0.5">
                            <a
                              href={buildMailtoUrl(inquiry)}
                              className="text-roofblue-600 hover:underline break-all"
                            >
                              {inquiry.email}
                            </a>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-navy-900">
                            {inquiry.primary_product}
                          </div>
                          {inquiry.estimated_volume && (
                            <div className="text-[11px] text-steel-700 mt-0.5">
                              Vol: {inquiry.estimated_volume}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-steel-900">
                          {inquiry.site_location}
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            aria-label={`Status for ${inquiry.quote_ref}`}
                            value={inquiry.status}
                            disabled={isUpdating}
                            onChange={(e) =>
                              void handleStatusChange(
                                inquiry.id,
                                e.target.value as InquiryStatus
                              )
                            }
                            className={`border px-2 py-1 text-[11px] font-bold uppercase tracking-wider rounded-[2px] cursor-pointer focus:outline-none ${meta.badgeClass}`}
                          >
                            {ALL_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {STATUS_META[st].label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteId(null);
                              setSelectedInquiry(inquiry);
                            }}
                            className="px-2.5 py-1 font-bold uppercase tracking-wider text-[11px] bg-navy-900 hover:bg-roofblue-600 text-white rounded-[2px] cursor-pointer"
                          >
                            View
                          </button>
                          <a
                            href={buildWhatsappUrl(inquiry)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block px-2.5 py-1 font-bold uppercase tracking-wider text-[11px] bg-[#16A34A] hover:bg-[#15803D] text-white rounded-[2px]"
                          >
                            WhatsApp
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="lg:hidden space-y-3">
              {filteredInquiries.map((inquiry) => {
                const meta = STATUS_META[inquiry.status];
                return (
                  <div
                    key={inquiry.id}
                    className="bg-white border border-steel-200 p-4 rounded-[2px] space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono text-xs font-bold text-roofblue-600">
                          {inquiry.quote_ref}
                        </div>
                        <h3 className="font-display font-bold text-lg text-navy-900 uppercase leading-tight mt-0.5">
                          {inquiry.company_name}
                        </h3>
                        <p className="text-xs text-steel-700">
                          {inquiry.contact_person} • {inquiry.site_location}
                        </p>
                      </div>
                      <span
                        className={`border px-2 py-0.5 text-[10px] font-bold uppercase rounded-[2px] shrink-0 ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </div>

                    <div className="text-xs text-steel-900 bg-steel-50 border border-steel-200 p-2.5 rounded-[2px] space-y-1">
                      <div>
                        <strong>Product:</strong> {inquiry.primary_product}
                      </div>
                      {inquiry.estimated_volume && (
                        <div>
                          <strong>Volume:</strong> {inquiry.estimated_volume}
                        </div>
                      )}
                      <div className="text-[11px] text-steel-700">
                        {formatDateTime(inquiry.created_at)}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          setSelectedInquiry(inquiry);
                        }}
                        className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-navy-900 text-white rounded-[2px] cursor-pointer"
                      >
                        Details
                      </button>
                      <a
                        href={buildWhatsappUrl(inquiry)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[#16A34A] text-white rounded-[2px]"
                      >
                        WhatsApp
                      </a>
                      <a
                        href={`tel:${inquiry.phone}`}
                        className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-steel-100 border border-steel-300 text-navy-900 rounded-[2px]"
                      >
                        Call
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>

      {/* Inquiry Detail Modal */}
      {selectedInquiry && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="inquiryDetailTitle"
          onClick={() => setSelectedInquiry(null)}
          className="fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-steel-300 rounded-[2px] max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="bg-navy-900 text-white px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-mono text-safety-400">
                  {selectedInquiry.quote_ref} •{" "}
                  {formatDateTime(selectedInquiry.created_at)}
                </div>
                <h2
                  id="inquiryDetailTitle"
                  className="font-display font-extrabold text-2xl uppercase tracking-tight mt-0.5"
                >
                  {selectedInquiry.company_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                aria-label="Close detail dialog"
                className="text-slate-300 hover:text-white text-xl font-bold px-2 py-1 cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-steel-50 border border-steel-200 p-4 rounded-[2px]">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-steel-700">
                    Contact Person
                  </div>
                  <div className="font-semibold text-navy-900 mt-0.5">
                    {selectedInquiry.contact_person}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-steel-700">
                    Delivery Site
                  </div>
                  <div className="font-semibold text-navy-900 mt-0.5">
                    {selectedInquiry.site_location}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-steel-700">
                    Phone / WhatsApp
                  </div>
                  <a
                    href={`tel:${selectedInquiry.phone}`}
                    className="font-semibold text-roofblue-600 hover:underline mt-0.5 block"
                  >
                    {selectedInquiry.phone}
                  </a>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-steel-700">
                    Official Email
                  </div>
                  <a
                    href={buildMailtoUrl(selectedInquiry)}
                    className="font-semibold text-roofblue-600 hover:underline mt-0.5 block break-all"
                  >
                    {selectedInquiry.email}
                  </a>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-steel-700">
                    Primary Product
                  </div>
                  <div className="font-semibold text-navy-900 mt-0.5">
                    {selectedInquiry.primary_product}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-steel-700">
                    Estimated Volume / Area
                  </div>
                  <div className="font-semibold text-navy-900 mt-0.5">
                    {selectedInquiry.estimated_volume || "Not specified"}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-navy-900 mb-1.5">
                  Technical Specifications / BOQ Notes
                </div>
                <div className="bg-steel-50 border border-steel-200 p-4 rounded-[2px] text-xs text-steel-900 whitespace-pre-wrap leading-relaxed">
                  {selectedInquiry.boq_notes || "No additional notes provided."}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-steel-200">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-steel-700">
                    Status:
                  </span>
                  <select
                    value={selectedInquiry.status}
                    disabled={updatingId === selectedInquiry.id}
                    onChange={(e) =>
                      void handleStatusChange(
                        selectedInquiry.id,
                        e.target.value as InquiryStatus
                      )
                    }
                    className={`border px-2.5 py-1 text-xs font-bold uppercase rounded-[2px] cursor-pointer ${
                      STATUS_META[selectedInquiry.status].badgeClass
                    }`}
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {STATUS_META[st].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={buildWhatsappUrl(selectedInquiry)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 text-xs font-bold uppercase tracking-wider bg-[#16A34A] hover:bg-[#15803D] text-white rounded-[2px]"
                  >
                    Reply on WhatsApp
                  </a>
                  <a
                    href={buildMailtoUrl(selectedInquiry)}
                    className="px-3.5 py-2 text-xs font-bold uppercase tracking-wider bg-navy-900 hover:bg-roofblue-600 text-white rounded-[2px]"
                  >
                    Reply via Email
                  </a>
                  {confirmDeleteId === selectedInquiry.id ? (
                    <button
                      type="button"
                      disabled={updatingId === selectedInquiry.id}
                      onClick={() => void handleDelete(selectedInquiry.id)}
                      className="px-3.5 py-2 text-xs font-bold uppercase tracking-wider bg-red-600 hover:bg-red-700 text-white rounded-[2px] cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedInquiry.id)}
                      className="px-3.5 py-2 text-xs font-bold uppercase tracking-wider border border-red-300 text-red-700 hover:bg-red-50 rounded-[2px] cursor-pointer"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
