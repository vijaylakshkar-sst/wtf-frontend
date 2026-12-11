"use client";

import { useState, type ComponentPropsWithoutRef, type FormEvent } from "react";
import Link from "next/link";
import { ArrowIcon, BoxIcon, CheckIcon, MapPinIcon, PhoneIcon, ShieldIcon, UsersIcon } from "@/components/icons";
import { backendRequest } from "@/lib/backend-api";

const Field = ({ label, wide = false, ...inputProps }: ComponentPropsWithoutRef<"input"> & { label: string; wide?: boolean }) => (
  <label className={wide ? "registration-field wide" : "registration-field"}>
    <span>{label}</span>
    <input {...inputProps} />
  </label>
);

const SelectField = ({ label, children, name, wide = false }: { label: string; children: React.ReactNode; name: string; wide?: boolean }) => (
  <label className={wide ? "registration-field wide" : "registration-field"}>
    <span>{label}</span>
    <select defaultValue="" name={name} required>
      <option value="" disabled>{children}</option>
      <option>Appliances</option>
      <option>Flooring</option>
      <option>Kitchen and bathroom</option>
      <option>Lighting</option>
      <option>Tiles and surfaces</option>
      <option>Other</option>
    </select>
  </label>
);

const FormSection = ({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) => (
  <section className="registration-section">
    <div className="registration-section-title"><span>{icon}</span><h2>{title}</h2><i /></div>
    <div className="registration-fields">{children}</div>
  </section>
);

const ContactRow = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="supplier-contact-card wide">
    <h3>{title}</h3>
    <div className="supplier-contact-row">{children}</div>
  </div>
);

export function SupplierRegistration() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const form = new FormData(event.currentTarget);
    const primaryContactName = String(form.get("primaryContactName") || "").trim();
    const [firstName, ...lastNameParts] = primaryContactName.split(/\s+/).filter(Boolean);
    const password = String(form.get("password") || "");
    const passwordIsStrong = /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password);

    if (!firstName || !passwordIsStrong) {
      setError("Enter a contact name and a password with uppercase, lowercase, number, and special character.");
      return;
    }

    const payload = Object.fromEntries(form.entries());
    setError("");
    setIsSubmitting(true);
    try {
      await backendRequest("/suppliers/register", {
        method: "POST",
        body: JSON.stringify({
          ...payload,
          firstName,
          lastName: lastNameParts.join(" "),
          email: payload.primaryContactEmail,
          phone: payload.primaryContactPhone,
        }),
      });
      setIsSubmitted(true);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to submit supplier details. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="registration-page">
      <header className="portal-header">
        <Link className="logo portal-logo" href="/" aria-label="WTF home">wtf?</Link>
        <div><span>Already have an account?</span><Link href="/sign-in">Sign in</Link></div>
      </header>
      <section className="registration-hero">
        <div className="registration-intro">
          <h1>Supplier registration</h1>
          <p>Step 1 of 2 - Supplier business information</p>
          <div className="registration-steps">
          <button className={isSubmitted ? "done" : "active"} onClick={() => !isSubmitting && setIsSubmitted(false)} type="button"><b>{isSubmitted ? <CheckIcon size={16} /> : "1"}</b><span>Business info</span></button>
            <i />
            <button className={isSubmitted ? "active" : ""} type="button"><b>2</b><span>Verification</span></button>
          </div>
        </div>
      </section>

      {isSubmitted ? (
        <section className="registration-card verification-card">
          <div className="verification-heading">
            <div className="verification-shield"><ShieldIcon size={42} /></div>
            <h2>Business information received</h2>
            <p>Your supplier profile is ready for approval review.</p>
          </div>
          <div className="verification-body">
            <h3>Next onboarding steps</h3>
            <div className="verification-list">
              <article><span className="status-icon success"><CheckIcon size={18} /></span><div><h4>Supplier details captured</h4><p>Business and contact information submitted.</p></div><b className="status success">Received</b></article>
              <article><span className="status-icon review"><ShieldIcon size={18} /></span><div><h4>Supplier verification</h4><p>Our team reviews business details before portal access.</p></div><b className="status review">Pending</b></article>
            </div>
          </div>
          <div className="verification-actions end"><div><button disabled>Go to dashboard <ArrowIcon size={18} /></button><small>Dashboard access will be enabled<br />after verification is approved.</small></div></div>
        </section>
      ) : (
        <form className="registration-card" onSubmit={submitRegistration}>
          <FormSection icon={<BoxIcon />} title="Business details">
            <Field label="Company name" name="companyName" placeholder="Acme Supplies Pty Ltd" required />
            <Field label="Trading name" name="tradingName" placeholder="Acme Surfaces" />
            <Field label="Business registration number" name="businessRegistrationNumber" placeholder="ABN / ACN" />
            <Field label="Website" name="website" placeholder="https://..." type="url" />
            <SelectField label="Industry category" name="industryCategory">Select industry category</SelectField>
            <Field label="Showroom locations" name="showroomLocations" placeholder="Melbourne, Geelong, Sydney..." wide />
            <Field label="Service areas" name="serviceAreas" placeholder="VIC, NSW, QLD or specific suburbs..." wide />
          </FormSection>

          <FormSection icon={<UsersIcon />} title="Contact information">
            <ContactRow title="Primary contact">
              <Field label="Name" name="primaryContactName" placeholder="Jane Smith" required />
              <Field label="Email" name="primaryContactEmail" placeholder="jane@company.com.au" required type="email" />
              <Field label="Phone" name="primaryContactPhone" placeholder="+61 4XX XXX XXX" type="tel" />
            </ContactRow>
            <ContactRow title="Sales contact">
              <Field label="Name" name="salesContactName" placeholder="Alex Lee" />
              <Field label="Email" name="salesContactEmail" placeholder="sales@company.com.au" type="email" />
              <Field label="Phone" name="salesContactPhone" placeholder="+61 4XX XXX XXX" type="tel" />
            </ContactRow>
            <ContactRow title="Marketing contact">
              <Field label="Name" name="marketingContactName" placeholder="Sam Taylor" />
              <Field label="Email" name="marketingContactEmail" placeholder="marketing@company.com.au" type="email" />
              <Field label="Phone" name="marketingContactPhone" placeholder="+61 4XX XXX XXX" type="tel" />
            </ContactRow>
            <ContactRow title="Product support contact">
              <Field label="Name" name="productSupportContactName" placeholder="Chris Morgan" />
              <Field label="Email" name="productSupportContactEmail" placeholder="support@company.com.au" type="email" />
              <Field label="Phone" name="productSupportContactPhone" placeholder="+61 4XX XXX XXX" type="tel" />
            </ContactRow>
          </FormSection>

          <FormSection icon={<MapPinIcon />} title="Supplier coverage">
            <Field label="Primary warehouse / dispatch location" name="primaryWarehouseDispatchLocation" placeholder="Suburb, state" />
            <Field label="Customer support phone" name="customerSupportPhone" placeholder="+61 4XX XXX XXX" type="tel" />
            <Field label="General enquiries email" name="generalEnquiriesEmail" placeholder="hello@company.com.au" type="email" wide />
          </FormSection>

          <FormSection icon={<ShieldIcon />} title="Account access">
            <Field aria-describedby="supplier-password-requirements" label="Password" name="password" placeholder="Create a secure password" required type="password" wide />
            <small className="wide" id="supplier-password-requirements">Use at least 8 characters, including uppercase and lowercase letters, a number, and a special character.</small>
          </FormSection>

          {error && <p className="auth-error" role="alert">{error}</p>}
          <div className="registration-actions">
            <Link className="registration-back" href="/">Back to homepage</Link>
            <button className="registration-primary" disabled={isSubmitting} type="submit"><PhoneIcon size={18} /> {isSubmitting ? "Submitting…" : "Submit supplier details"} <ArrowIcon size={18} /></button>
          </div>
        </form>
      )}
    </main>
  );
}
