"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BuilderShell } from "@/components/builder/builder-shell";
import { GridIcon, ListIcon, PlusIcon, SearchIcon } from "@/components/icons";
import { MetricCard } from "@/components/builder/products/metric-card";
import { ProductCard } from "@/components/builder/products/product-card";
import type { Product } from "@/components/builder/products/data";
import { backendRequest } from "@/lib/backend-api";

type LibraryStats = { totalProducts: number; verifiedLive: number; pendingReview: number; flagged: number };
type BuilderRoom = { id: string; roomName: string; roomType?: string };
type BuilderHome = { id: string; displayHomeName: string; rooms?: BuilderRoom[] };
type LibraryResponse = { products: Product[]; stats: LibraryStats; categories: string[] };
type EditMode = "edit" | "map";

const emptyStats: LibraryStats = { totalProducts: 0, verifiedLive: 0, pendingReview: 0, flagged: 0 };

export function ProductLibraryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [stats, setStats] = useState<LibraryStats>(emptyStats);
  const [categories, setCategories] = useState<string[]>([]);
  const [homes, setHomes] = useState<BuilderHome[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [homesError, setHomesError] = useState("");
  const [activeCategory, setActiveCategory] = useState("All products");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [notice, setNotice] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editMode, setEditMode] = useState<EditMode>("edit");
  const [saving, setSaving] = useState(false);
  const [selectedHomeId, setSelectedHomeId] = useState("");
  const [selectedRoomId, setSelectedRoomId] = useState("");

  const loadLibrary = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const result = await backendRequest<LibraryResponse>("/builders/products/library");
      setProducts(result.products || []);
      setStats(result.stats || emptyStats);
      setCategories(result.categories || []);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load the product library.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadLibrary);
    backendRequest<{ displayHomes: BuilderHome[] }>("/builders/display-homes")
      .then((result) => {
        setHomes(result.displayHomes || []);
        setHomesError("");
      })
      .catch((error: unknown) => setHomesError(error instanceof Error ? error.message : "Could not load your display homes."));
  }, [loadLibrary]);

  const visibleProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      const matchesCategory = activeCategory === "All products" || product.category === activeCategory;
      const matchesQuery = [product.name, product.supplier, product.room, product.category, product.status].join(" ").toLowerCase().includes(query.toLowerCase());
      return matchesCategory && matchesQuery;
    });

    return [...filtered].sort((a, b) => sortBy === "name"
      ? a.name.localeCompare(b.name)
      : new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }, [activeCategory, products, query, sortBy]);

  const openEditor = (product: Product, mode: EditMode) => {
    setSelectedProduct(product);
    setEditMode(mode);
    setSelectedHomeId(product.displayHomeId || "");
    setSelectedRoomId(product.roomId || "");
    setNotice("");
  };

  const selectedHome = homes.find((home) => home.id === selectedHomeId);
  const availableRooms = selectedHome?.rooms || [];

  const saveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedProduct) return;
    const formData = new FormData(event.currentTarget);
    const productName = String(formData.get("productName") || "").trim();
    if (!productName) {
      setNotice("Enter a product name before saving.");
      return;
    }
    if (editMode === "map" && !selectedHomeId) {
      setNotice("Choose one of your display homes before mapping this product.");
      return;
    }

    const payload: Record<string, string> = {
      productName,
      description: String(formData.get("description") || "").trim(),
      category: String(formData.get("category") || "").trim(),
      mainCategory: String(formData.get("mainCategory") || "").trim(),
    };
    const mappingChanged = editMode === "map"
      || selectedHomeId !== (selectedProduct.displayHomeId || "")
      || selectedRoomId !== (selectedProduct.roomId || "");
    if (mappingChanged && selectedHomeId) {
      payload.displayHomeId = selectedHomeId;
      payload.roomId = selectedRoomId;
    }

    setSaving(true);
    setNotice("");
    try {
      await backendRequest<{ product: Product }>(`/builders/products/library/${encodeURIComponent(String(selectedProduct.id))}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      await loadLibrary();
      setSelectedProduct(null);
      setNotice(editMode === "map" ? "Product mapping saved." : "Product details saved.");
    } catch (error) {
      setNotice(error instanceof Error ? `Save failed: ${error.message}` : "Save failed. Your changes are still in this form; try again.");
    } finally {
      setSaving(false);
    }
  };

  const metricStats = [
    { label: "Total products", value: String(stats.totalProducts), note: "In your product library", tone: "gold" as const },
    { label: "Verified & live", value: String(stats.verifiedLive), note: "Published catalogue items", tone: "green" as const },
    { label: "Pending review", value: String(stats.pendingReview), note: "Awaiting moderation", tone: "amber" as const },
    { label: "Flagged products", value: String(stats.flagged), note: "Requires moderation", tone: "red" as const },
  ];

  return (
    <BuilderShell>
      <section className="builder-main products-main">
        <header className="products-header">
          <div>
            <p>Home / Products</p>
            <h1>Product Library</h1>
            <span>Products and mappings available to your builder account.</span>
          </div>
          <div className="products-actions">
            <Link className="gold" href="/builder/products/add"><PlusIcon size={17} /> Add product</Link>
          </div>
        </header>

        <section className="product-stats" aria-label="Product library statistics">
          {metricStats.map((stat) => <MetricCard key={stat.label} stat={stat} />)}
        </section>

        <section className="product-toolbar">
          <div className="product-tabs">
            {["All products", ...categories].map((category) => <button className={activeCategory === category ? "active" : ""} key={category} onClick={() => setActiveCategory(category)} type="button">{category}</button>)}
          </div>
          <div className="product-search-tools">
            <label><input onChange={(event) => setQuery(event.target.value)} placeholder="Search products..." value={query} /><SearchIcon size={17} /></label>
          </div>
        </section>

        <p className="product-status-note">Publication and verification status is managed by catalogue moderation.</p>
        {loadError && <div className="product-load-error" role="alert"><span>{loadError}</span><button onClick={() => void loadLibrary()} type="button">Retry</button></div>}

        <section className="product-listing">
          <header>
            <span>{loading ? "Loading products…" : `${visibleProducts.length} products found`}</span>
            <div>
              <label>Sort by:<select onChange={(event) => setSortBy(event.target.value)} value={sortBy}><option value="recent">Recently added</option><option value="name">Name A-Z</option></select></label>
              <button className={viewMode === "grid" ? "active" : ""} aria-label="Grid view" onClick={() => setViewMode("grid")} type="button"><GridIcon size={18} /></button>
              <button className={viewMode === "list" ? "active" : ""} aria-label="List view" onClick={() => setViewMode("list")} type="button"><ListIcon size={18} /></button>
            </div>
          </header>
          {loading ? <p role="status">Loading your product library…</p> : loadError ? null : visibleProducts.length === 0 ? <p>No products match this search.</p> : (
            <div className={`product-cards ${viewMode}`}>
              {visibleProducts.map((product) => <ProductCard key={product.id} product={product} onEdit={(item) => openEditor(item, "edit")} onMap={(item) => openEditor(item, "map")} />)}
            </div>
          )}
        </section>
        {notice && <p className="product-notice" role="status">{notice}</p>}

        {selectedProduct && (
          <div className="staff-modal-overlay" role="presentation">
            <section aria-labelledby="product-edit-title" aria-modal="true" className="staff-modal" onClick={(event) => event.stopPropagation()} role="dialog">
              <header>
                <div><h2 id="product-edit-title">{editMode === "map" ? "Map product to a home" : "Edit product details"}</h2><p>Changes are saved to your builder library.</p></div>
                <button aria-label="Close" onClick={() => !saving && setSelectedProduct(null)} type="button">×</button>
              </header>
              <form onSubmit={saveProduct}>
                <div className="staff-modal-form">
                  <label><span>Product name</span><input defaultValue={selectedProduct.name} name="productName" required /></label>
                  <label><span>Description</span><textarea defaultValue={selectedProduct.description || ""} name="description" rows={3} /></label>
                  <label><span>Category</span><input defaultValue={selectedProduct.category} name="category" /></label>
                  <label><span>Main category</span><input defaultValue={selectedProduct.mainCategory || ""} name="mainCategory" /></label>
                  <label><span>Display home{editMode === "map" ? " (required)" : ""}</span>
                    <select disabled={Boolean(homesError) || homes.length === 0} onChange={(event) => { setSelectedHomeId(event.target.value); setSelectedRoomId(""); }} value={selectedHomeId}>
                      <option value="">{homesError ? "Display homes unavailable" : "Select a display home"}</option>
                      {homes.map((home) => <option key={home.id} value={home.id}>{home.displayHomeName}</option>)}
                    </select>
                    {homesError && <small role="alert">Could not load display homes: {homesError}</small>}
                  </label>
                  <label><span>Room</span>
                    <select disabled={!selectedHomeId} onChange={(event) => setSelectedRoomId(event.target.value)} value={selectedRoomId}>
                      <option value="">Select a room</option>
                      {availableRooms.map((room) => <option key={room.id} value={room.id}>{room.roomName}</option>)}
                    </select>
                  </label>
                </div>
                {notice && <p className="product-edit-error" role="alert">{notice}</p>}
                <footer><button disabled={saving} onClick={() => setSelectedProduct(null)} type="button">Cancel</button><button disabled={saving || (editMode === "map" && homes.length === 0)} type="submit">{saving ? "Saving…" : "Save changes"}</button></footer>
              </form>
            </section>
          </div>
        )}
      </section>
    </BuilderShell>
  );
}
