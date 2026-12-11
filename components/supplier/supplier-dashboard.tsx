"use client";

import { useEffect, useState } from "react";
import { ChartIcon, EyeIcon, HomeIcon, SearchIcon, StarIcon } from "@/components/icons";
import { backendRequest } from "@/lib/backend-api";
import { SupplierShell } from "@/components/supplier/supplier-shell";

type DashboardProduct = { product: string; category: string; views: number; saves: number; status: string };
type DashboardData = { metrics: { products: number; liveProducts: number; views: number; saves: number }; products: DashboardProduct[] };

const emptyDashboard: DashboardData = { metrics: { products: 0, liveProducts: 0, views: 0, saves: 0 }, products: [] };
const formatNumber = (value: number) => new Intl.NumberFormat("en-AU").format(value);

export function SupplierDashboard() {
  const [dashboard, setDashboard] = useState<DashboardData>(emptyDashboard);
  const [error, setError] = useState("");

  useEffect(() => {
    backendRequest<{ dashboard: DashboardData }>("/suppliers/dashboard")
      .then((result) => setDashboard(result.dashboard || emptyDashboard))
      .catch((requestError) => setError(requestError instanceof Error ? requestError.message : "Dashboard data could not be loaded."));
  }, []);

  const metrics = [
    { label: "Products in catalogue", value: formatNumber(dashboard.metrics.products), note: `${formatNumber(dashboard.metrics.liveProducts)} live`, icon: HomeIcon },
    { label: "Product views", value: formatNumber(dashboard.metrics.views), note: "Recorded customer views", icon: EyeIcon },
    { label: "Saved or favourited", value: formatNumber(dashboard.metrics.saves), note: "Recorded selections", icon: StarIcon },
    { label: "Visibility score", value: dashboard.metrics.products ? `${Math.round((dashboard.metrics.liveProducts / dashboard.metrics.products) * 100)}%` : "—", note: "Live catalogue coverage", icon: ChartIcon },
  ] as const;

  const productEngagement = dashboard.products.map((product) => ({
    ...product,
    viewsLabel: formatNumber(product.views),
    savesLabel: formatNumber(product.saves),
    performance: dashboard.metrics.views ? Math.min(100, Math.round((product.views / dashboard.metrics.views) * 100)) : 0,
  }));

  return (
    <SupplierShell>
      <section className="builder-main supplier-dashboard-main">
        <header className="dashboard-header supplier-dashboard-header">
          <div>
            <p>Supplier portal</p>
            <h1>Product engagement dashboard</h1>
            <span>Track builder usage, customer interactions, saves, favourites and visibility performance.</span>
          </div>
          <div className="header-actions"><SearchIcon /></div>
        </header>

        <section className="supplier-metric-grid" aria-label="Supplier performance metrics">
          {metrics.map(({ icon: Icon, ...metric }) => (
            <article key={metric.label}>
              <span><Icon size={22} /></span>
              <div>
                <p>{metric.label}</p>
                <strong>{metric.value}</strong>
                <small>{metric.note}</small>
              </div>
            </article>
          ))}
        </section>

        {error && <p className="product-load-error" role="alert">{error}</p>}
        <section className="supplier-dashboard-grid">
          <div className="supplier-panel supplier-builder-panel">
            <header>
              <div><h2>Builders using your products</h2><p>Builder-level usage will appear once product placement data is available.</p></div>
            </header>
            <div className="supplier-builder-list">
              <p>No builder placement data is available yet.</p>
            </div>
          </div>

          <div className="supplier-panel">
            <header>
              <div><h2>Visibility and engagement performance</h2><p>How often customers see, open and save your products.</p></div>
            </header>
            <div className="supplier-visibility-list">
              {[
                { label: "Catalogue products", value: `${formatNumber(dashboard.metrics.products)} products`, width: dashboard.metrics.products ? "100%" : "0%" },
                { label: "Live products", value: `${formatNumber(dashboard.metrics.liveProducts)} live`, width: dashboard.metrics.products ? `${Math.round((dashboard.metrics.liveProducts / dashboard.metrics.products) * 100)}%` : "0%" },
                { label: "Customer product opens", value: `${formatNumber(dashboard.metrics.views)} opens`, width: dashboard.metrics.views ? "100%" : "0%" },
                { label: "Saved to selections", value: `${formatNumber(dashboard.metrics.saves)} saves`, width: dashboard.metrics.saves ? "100%" : "0%" },
              ].map((row) => (
                <article key={row.label}>
                  <p><span>{row.label}</span><strong>{row.value}</strong></p>
                  <i><b style={{ width: row.width }} /></i>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="supplier-panel supplier-product-panel">
          <header>
            <div><h2>Products customers are interacting with</h2><p>Views, interactions, saves and favourites by product.</p></div>
            <button type="button">Export report</button>
          </header>
          <div className="supplier-product-table">
            <div className="supplier-product-row head"><span>Product</span><span>Category</span><span>Views</span><span>Interactions</span><span>Saved / fav</span><span>Performance</span></div>
            {productEngagement.map((product) => (
              <div className="supplier-product-row" key={product.product}>
                <strong>{product.product}</strong>
                <span>{product.category}</span>
                <span>{product.viewsLabel}</span>
                <span>—</span>
                <span>{product.savesLabel}</span>
                <em><i><b style={{ width: `${product.performance}%` }} /></i>{product.performance}%</em>
              </div>
            ))}
            {!productEngagement.length && <p className="supplier-product-empty">No supplier product activity has been recorded yet.</p>}
          </div>
        </section>
      </section>
    </SupplierShell>
  );
}
