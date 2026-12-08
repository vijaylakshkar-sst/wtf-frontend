"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BuilderShell } from "@/components/builder/builder-shell";
import { BookOpenIcon, BoxIcon, CheckIcon, ClipboardIcon, EditIcon, HomeIcon, TagIcon, UploadIcon, XIcon } from "@/components/icons";

const initialForm = {
  name: "",
  code: "",
  supplier: "",
  category: "Benchtops",
  room: "Kitchen",
  inclusion: "Standard inclusion",
  price: "",
  description: "",
};

export function AddProductPage() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [notice, setNotice] = useState("Manual product form ready.");
  const [source, setSource] = useState<"own" | "supplier">("own");
  const [ownMode, setOwnMode] = useState<"manual" | "csv" | "invoice">("manual");
  const [submissionView] = useState<"none">("none");
  const [manualImagePreview, setManualImagePreview] = useState<string>("");
  const [manualImageName, setManualImageName] = useState<string>("");
  const manualImageInputRef = useRef<HTMLInputElement | null>(null);
  function updateField(field: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function saveDraft(message: string) {
    if (source === "supplier") {
      setNotice("Supplier catalogue is unavailable. No product was saved.");
      return;
    }
    setNotice(message);
  }

  function publishProduct() {
    if (source === "supplier") {
      setNotice("Supplier catalogue is unavailable. No product was published.");
      return;
    }
    setNotice("Product submission is not connected. No product was published.");
  }

  function handleManualImageUpload(file?: File) {
    if (!file) {
      return;
    }

    const preview = URL.createObjectURL(file);
    setManualImagePreview((current) => {
      if (current) {
        URL.revokeObjectURL(current);
      }
      return preview;
    });
    setManualImageName(file.name);
    setNotice(`${file.name} selected for manual upload.`);
  }

  useEffect(() => {
    return () => {
      if (manualImagePreview) {
        URL.revokeObjectURL(manualImagePreview);
      }
    };
  }, [manualImagePreview]);

  return (
    <BuilderShell>
      <section className="builder-main manual-product-page">
        <section className="manual-product-modal manual-product-page-card">
          <header className="manual-product-header">
            <span><UploadIcon size={29} /></span>
            <div><h2>Add product</h2><p>Enter product details or review the supplier catalogue availability.</p></div>
            <button aria-label="Close add product page" className="manual-product-close" onClick={() => router.push("/builder/products")} type="button"><XIcon size={24} /></button>
          </header>

          {submissionView === "none" ? <section className="manual-product-section">
            <h3>Product source</h3>
            <div className="manual-product-source-toggle">
              <button className={source === "own" ? "active" : ""} onClick={() => setSource("own")} type="button"><UploadIcon size={18} /> Own product</button>
              <button className={source === "supplier" ? "active" : ""} onClick={() => setSource("supplier")} type="button"><BoxIcon size={18} /> Supplier product</button>
            </div>
            {source === "supplier" ? <div className="supplier-product-picker" role="status"><p>The supplier catalogue is unavailable. No sample products are shown or selectable. Try again when a live catalogue is connected.</p></div> : null}
          </section> : null}

          {submissionView === "none" && source === "own" ? (
            <section className="manual-product-section">
              <h3>How would you like to add it?</h3>
              <div className="manual-product-source-toggle manual-product-source-toggle--sub">
                <button className={ownMode === "manual" ? "active" : ""} onClick={() => setOwnMode("manual")} type="button">
                  <ClipboardIcon size={18} /> Manual add
                </button>
                <button className={ownMode === "csv" ? "active" : ""} onClick={() => setOwnMode("csv")} type="button">
                  <UploadIcon size={18} /> CSV
                </button>
                <button className={ownMode === "invoice" ? "active" : ""} onClick={() => setOwnMode("invoice")} type="button">
                  <UploadIcon size={18} /> Invoice
                </button>
              </div>
            </section>
          ) : null}

          {submissionView === "none" && source === "own" && ownMode !== "manual" ? (
            <>
              <section className="manual-product-section manual-product-upload-panel" role="status">
                <h3>{ownMode === "csv" ? "CSV import" : "Invoice import"}</h3>
                <p>Import and extraction are unavailable. No sample products are generated. Switch to Manual add to enter product details.</p>
                <button onClick={() => { setOwnMode("manual"); setNotice("Manual product entry selected."); }} type="button">Switch to manual add</button>
              </section>
            </>
          ) : null}

          {submissionView === "none" && source === "own" && ownMode === "manual" ? (
            <section className="manual-product-section">
              <h3>Product image</h3>
              <div className="manual-product-image-row">
                <button className="manual-product-upload" onClick={() => manualImageInputRef.current?.click()} type="button">
                  <span
                    style={manualImagePreview ? { backgroundImage: `url("${manualImagePreview}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
                  >
                    {manualImagePreview ? null : <UploadIcon size={34} />}
                  </span>
                  <strong>{manualImagePreview ? "Image uploaded" : "Upload image"}</strong>
                  <small>{manualImagePreview ? `${manualImageName} selected` : (<><span>JPG, PNG or WEBP</span><br />Max 10MB</>)}</small>
                </button>
              </div>
              <input
                accept="image/png,image/jpeg,image/webp"
                hidden
                onChange={(event) => handleManualImageUpload(event.target.files?.[0])}
                ref={manualImageInputRef}
                type="file"
              />
            </section>
          ) : null}

          {submissionView === "none" && source === "own" && ownMode === "manual" ? (
            <section className="manual-product-section">
              <h3>Product details</h3>
              <div className="manual-product-form">
                <ManualField icon={<ClipboardIcon size={20} />} label="Product name *"><input onChange={(event) => updateField("name", event.target.value)} placeholder="e.g. Calacatta Quartz 20mm" value={form.name} /></ManualField>
                <ManualField icon={<TagIcon size={20} />} label="Product code"><input onChange={(event) => updateField("code", event.target.value)} placeholder="e.g. CST-CQ-20" value={form.code} /></ManualField>
                <ManualField icon={<BoxIcon size={20} />} label="Supplier / brand"><input onChange={(event) => updateField("supplier", event.target.value)} placeholder="e.g. Caesarstone" value={form.supplier} /></ManualField>
                <ManualField icon={<ClipboardIcon size={20} />} label="Category *"><select onChange={(event) => updateField("category", event.target.value)} value={form.category}><option>Benchtops</option><option>Flooring</option><option>Cabinetry</option><option>Tapware</option><option>Appliances</option></select></ManualField>
                <ManualField icon={<HomeIcon size={20} />} label="Display home *"><select defaultValue="Tarneit 42 - The Whitmore"><option>Tarneit 42 - The Whitmore</option><option>Hoppers Crossing - The Delray</option></select></ManualField>
                <ManualField icon={<BookOpenIcon size={20} />} label="Room mapping *"><select onChange={(event) => updateField("room", event.target.value)} value={form.room}><option>Kitchen</option><option>Living</option><option>Bathroom</option><option>Ensuite</option><option>Bedroom</option></select></ManualField>
                <ManualField icon={<CheckIcon size={20} />} label="Inclusion type"><select onChange={(event) => updateField("inclusion", event.target.value)} value={form.inclusion}><option>Standard inclusion</option><option>Upgrade</option><option>Optional inclusion</option></select></ManualField>
                <ManualField icon={<span className="manual-dollar">$</span>} label="Price (optional)"><input onChange={(event) => updateField("price", event.target.value)} placeholder="e.g. $320 / m2" value={form.price} /></ManualField>
                <ManualField className="wide" icon={<EditIcon size={20} />} label="Product description (optional)"><textarea onChange={(event) => updateField("description", event.target.value)} placeholder="Brief description visible to display home visitors..." value={form.description} /></ManualField>
              </div>
            </section>
          ) : null}
          {submissionView === "none" && source === "own" && ownMode === "manual" ? (
            <div className="manual-product-info">
              <span>i</span>
              <p>
                <strong>Product save and publish are not connected in this form.</strong>
                <br />No product will be added to the catalogue from this screen.
              </p>
            </div>
          ) : null}

          {submissionView === "none" && source === "own" && ownMode === "manual" ? (
            <footer className="manual-product-footer">
              <button onClick={() => router.push("/builder/products")} type="button"><span aria-hidden="true">&#8592;</span> Back</button>
              <button onClick={() => saveDraft("Saving products is not connected. No product was saved.")} type="button"><ClipboardIcon size={19} /> Save as draft</button>
              <button className="primary" onClick={publishProduct} type="button"><CheckIcon size={19} /> Publish</button>
            </footer>
          ) : null}
          {submissionView === "none" ? <p className="manual-product-page-notice" role="status">{notice}</p> : null}
        </section>
      </section>
    </BuilderShell>
  );
}

function ManualField({ children, className = "", icon, label }: { children: React.ReactNode; className?: string; icon: React.ReactNode; label: string }) {
  return (
    <label className={`manual-product-field ${className}`}>
      <span>{label}</span>
      <div>{icon}{children}</div>
    </label>
  );
}
