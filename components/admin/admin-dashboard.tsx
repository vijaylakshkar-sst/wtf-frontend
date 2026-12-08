"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { adminDirectoryMeta, type AdminDirectoryType } from "@/components/admin/data";
import { backendRequest } from "@/lib/backend-api";
import { ArrowIcon, BoxIcon, HomeIcon, SearchIcon, UsersIcon } from "@/components/icons";

const directoryLinks: AdminDirectoryType[] = ["builders", "suppliers", "customers"];

type DashboardOverview = {
  dateRange: { startDate: string; endDate: string };
  overviewMetrics: { key: string; label: string; value: string; change: string }[];
  hero: { monthlyVisitsLabel: string; monthlyVisits: number; builderLeadsLabel: string; builderLeads: number };
};

const metricIcons = {
  displayHomes: HomeIcon,
  products: BoxIcon,
  suppliers: BoxIcon,
  customers: UsersIcon,
  builders: HomeIcon,
} as const;

function dateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function AdminDashboard() {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadOverview = useCallback(async (range?: { startDate: string; endDate: string }) => {
    setIsLoading(true);
    setError("");
    try {
      const params = range ? `?startDate=${encodeURIComponent(range.startDate)}&endDate=${encodeURIComponent(range.endDate)}` : "";
      const result = await backendRequest<{ dashboard: DashboardOverview }>(`/admin/dashboard/overview${params}`);
      setOverview(result.dashboard);
      setStartDate(result.dashboard.dateRange.startDate);
      setEndDate(result.dashboard.dateRange.endDate);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Dashboard data could not be loaded.");
      setOverview(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Load data after mount so dashboard values come from the API, never static defaults.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadOverview();
  }, [loadOverview]);

  const metrics = overview ? [
    ...overview.overviewMetrics,
    { key: "visits", label: "Display home visits", value: overview.hero.monthlyVisitsLabel, change: `${overview.hero.builderLeadsLabel} builder leads in range` },
  ] : [];

  return (
    <AdminShell>
      <section className="builder-main admin-main">
        <header className="admin-page-header">
          <div>
            <p>Admin portal</p>
            <h1>Platform dashboard</h1>
            <span>Manage builders, suppliers and customers from one dedicated admin workspace.</span>
          </div>
          <div className="header-actions"><SearchIcon /></div>
        </header>

        <section className="admin-panel" aria-label="Dashboard reporting period">
          <header>
            <div><h2>Reporting period</h2><p>All figures below come from the admin overview API for this date range.</p></div>
            <div className="admin-dashboard-date-controls">
              <label>From <input aria-label="Start date" onChange={(event) => setStartDate(event.target.value)} type="date" value={startDate} /></label>
              <label>To <input aria-label="End date" onChange={(event) => setEndDate(event.target.value)} type="date" value={endDate} /></label>
              <button disabled={isLoading || !startDate || !endDate || startDate > endDate} onClick={() => void loadOverview({ startDate, endDate })} type="button">Apply</button>
              <button disabled={isLoading} onClick={() => {
                const end = new Date();
                const start = new Date(end);
                start.setDate(start.getDate() - 180);
                void loadOverview({ startDate: dateInputValue(start), endDate: dateInputValue(end) });
              }} type="button">Last 180 days</button>
            </div>
          </header>
        </section>

        {error ? <div className="admin-dashboard-state error" role="alert">Dashboard data failed to load: {error} <button onClick={() => void loadOverview()} type="button">Retry</button></div> : null}
        {isLoading ? <p className="admin-dashboard-state" role="status">Loading dashboard data…</p> : null}
        {!isLoading && !error && overview && metrics.every((metric) => Number(metric.value.replaceAll(",", "")) === 0) ? (
          <p className="admin-dashboard-state" role="status">No activity was recorded for {overview.dateRange.startDate} to {overview.dateRange.endDate}.</p>
        ) : null}

        <section className="admin-stats" aria-label="Admin overview metrics" aria-busy={isLoading}>
          {overview ? metrics.map((metric) => {
            const Icon = metricIcons[metric.key as keyof typeof metricIcons] ?? UsersIcon;
            return (
              <article key={metric.key}>
                <span><Icon size={22} /></span>
                <div><small>{metric.label}</small><strong>{metric.value}</strong><em>{metric.change}</em></div>
              </article>
            );
          }) : null}
        </section>

        <section className="admin-directory-grid">
          {directoryLinks.map((type) => {
            const meta = adminDirectoryMeta[type];
            const Icon = meta.icon;
            return (
              <Link href={`/admin/${type}`} key={type}>
                <span><Icon size={22} /></span>
                <div><h2>{meta.title}</h2><p>{meta.description}</p><b>Open listing <ArrowIcon size={15} /></b></div>
              </Link>
            );
          })}
        </section>
      </section>
    </AdminShell>
  );
}
