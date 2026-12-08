"use client";

import Link from "next/link";
import { useState, type ComponentPropsWithoutRef, type FormEvent } from "react";
import { ArrowIcon, BoxIcon, HomeIcon, LockIcon, ShieldIcon, UsersIcon } from "@/components/icons";
import { backendRequest } from "@/lib/backend-api";

type FieldProps = ComponentPropsWithoutRef<"input"> & { label: string; wide?: boolean };

const Field = ({ label, wide = false, ...inputProps }: FieldProps) => (
  <label className={wide ? "registration-field wide" : "registration-field"}>
    <span>{label}</span>
    <input {...inputProps} />
  </label>
);

const SelectField = ({ label, name, options, wide = false }: { label: string; name: string; options: string[]; wide?: boolean }) => (
  <label className={wide ? "registration-field wide" : "registration-field"}>
    <span>{label}</span>
    <select defaultValue="" name={name}>
      <option value="">Select an option</option>
      {options.map((option) => <option key={option}>{option}</option>)}
    </select>
  </label>
);

const FormSection = ({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) => (
  <section className="registration-section">
    <div className="registration-section-title"><span>{icon}</span><h2>{title}</h2><i /></div>
    <div className="registration-fields">{children}</div>
  </section>
);

export function BuilderRegistration() {
  const [step, setStep] = useState(1);
  const [companyDetails, setCompanyDetails] = useState<Record<string, string> | null>(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function goBack() {
    if (isSubmitting || step !== 2) return;
    setError("");
    setStep(1);
  }

  function continueToWorkflow(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const details = Object.fromEntries(
      Array.from(new FormData(event.currentTarget), ([name, value]) => [name, String(value).trim()]),
    );
    if (!details.companyName || !details.primaryContactName) {
      setError("Enter your company name and primary contact name.");
      return;
    }

    setError("");
    setCompanyDetails(details);
    setStep(2);
  }

  async function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || !companyDetails || step !== 2) return;

    const form = new FormData(event.currentTarget);
    const [firstName, ...lastName] = companyDetails.primaryContactName.split(/\s+/);
    const details = {
      ...companyDetails,
      ...Object.fromEntries(form),
      firstName,
      lastName: lastName.join(" "),
      email: companyDetails.primaryContactEmail,
      phone: companyDetails.primaryContactMobile,
      clientReceives: form.getAll("clientReceives"),
    };

    setError("");
    setIsSubmitting(true);
    try {
      await backendRequest("/builders/register", {
        method: "POST",
        body: JSON.stringify(details),
      });
      setStep(3);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to submit your application. Please try again.");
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
          <h1>Builder registration</h1>
          <p>Step {step} of 3 — {step === 1 ? "Company information" : step === 2 ? "Lead workflow & customer selection" : "Verification & approval"}</p>
          <div className="registration-steps">
            <button aria-current={step === 1 ? "step" : undefined} className={step === 1 ? "active" : "done"} disabled={step !== 2 || isSubmitting} onClick={goBack} type="button"><b>{step > 1 ? "✓" : "1"}</b><span>Company info</span></button>
            <i />
            <button aria-current={step === 2 ? "step" : undefined} className={step === 2 ? "active" : step > 2 ? "done" : ""} disabled type="button"><b>{step > 2 ? "✓" : "2"}</b><span>Lead workflow</span></button>
            <i />
            <button aria-current={step === 3 ? "step" : undefined} className={step === 3 ? "active" : ""} disabled type="button"><b>3</b><span>Verification</span></button>
          </div>
        </div>
      </section>
      {step === 3 ? (
        <section className="registration-card verification-card">
          <div className="verification-heading" role="status">
            <div className="verification-shield"><ShieldIcon size={42} /></div>
            <h2>Application submitted</h2>
            <p>Your builder account is pending approval. You can sign in once your application is approved.</p>
          </div>
          <div className="verification-actions"><Link className="registration-back" href="/">← Back to homepage</Link></div>
        </section>
      ) : (
        <div className="registration-card">
          <form hidden={step !== 1} method="post" onSubmit={continueToWorkflow}>
            <FormSection icon={<HomeIcon />} title="Business details">
              <Field label="Company legal name" name="companyName" placeholder="Acme Constructions Pty Ltd" required />
              <Field label="Trading name" name="tradingName" placeholder="Acme Homes" />
              <Field label="ABN" name="abn" placeholder="12 345 678 901" />
              <Field label="Builder licence number" name="licenseNumber" placeholder="BL-XXXXXXXX" />
              <Field label="Years in operation" min={0} name="yearsInOperation" placeholder="12" type="number" />
              <Field label="Number of display homes" min={0} name="displayHomesCount" placeholder="4" type="number" />
              <Field label="Regions / suburbs serviced" name="regionsServiced" placeholder="North Melbourne, Geelong, Ballarat..." wide />
              <Field label="Company website" name="website" placeholder="https://..." />
              <Field label="Social media" name="socialMediaLinks" placeholder="Instagram, Facebook..." />
            </FormSection>
            <FormSection icon={<UsersIcon />} title="Primary contact">
              <Field autoComplete="name" label="Full name" name="primaryContactName" placeholder="Jane Smith" required />
              <Field label="Position / title" name="primaryContactPosition" placeholder="Sales Director" />
              <Field autoComplete="email" label="Email" name="primaryContactEmail" placeholder="jane@acmehomes.com.au" required type="email" />
              <Field autoComplete="tel" label="Mobile" name="primaryContactMobile" placeholder="+61 4XX XXX XXX" type="tel" />
              <SelectField label="Preferred contact method" name="preferredContactMethod" options={["Email", "Phone"]} wide />
            </FormSection>
            <FormSection icon={<BoxIcon />} title="Business structure">
              <SelectField label="Builder type" name="builderType" options={["Volume builder", "Custom builder", "Knockdown rebuild", "Renovation builder"]} />
              <Field label="Homes built per year" min={0} name="homesBuiltPerYear" placeholder="50" type="number" />
              <Field label="Sales consultants" min={0} name="salesConsultantsCount" placeholder="6" type="number" />
              <Field label="Colour consultants" min={0} name="colourConsultantsCount" placeholder="2" type="number" />
              <SelectField label="Internal marketing team?" name="hasInternalMarketingTeam" options={["Yes", "No"]} wide />
            </FormSection>
            {step === 1 && error && <p className="auth-error" role="alert">{error}</p>}
            <div className="registration-actions end"><button className="registration-primary" type="submit">Continue to lead workflow <ArrowIcon size={18} /></button></div>
          </form>
          <form aria-busy={isSubmitting} hidden={step !== 2} method="post" onSubmit={submitApplication}>
            <FormSection icon={<BoxIcon />} title="Customer selection process">
              <SelectField label="How are colour selections currently managed?" name="colourSelectionManagement" options={["Studio appointments", "Online forms", "Manual spreadsheets", "Mixed workflow"]} wide />
              <div className="registration-choice wide">
                <span>Clients receive</span>
                <div>
                  {["PDF selections", "Physical folders", "Studio appointments"].map((option) => (
                    <label key={option}><input defaultChecked={option === "PDF selections"} name="clientReceives" type="checkbox" value={option} /> {option}</label>
                  ))}
                </div>
              </div>
              <SelectField label="Export selections?" name="exportSelections" options={["Yes - auto", "Yes - manual", "No"]} />
              <Field label="Selections sent to" name="selectionsSentTo" placeholder="selections@acme.com.au" type="email" />
            </FormSection>
            <FormSection icon={<UsersIcon />} title="Lead workflow">
              <Field label="New leads sent to" name="newLeadsSentTo" placeholder="sales@acmehomes.com.au" type="email" />
            </FormSection>
            <FormSection icon={<LockIcon />} title="Account password">
              <Field aria-describedby="registration-password-requirements" autoComplete="new-password" label="Password" minLength={8} name="password" readOnly={isSubmitting} required type="password" wide />
              <small className="wide" id="registration-password-requirements">Use at least 8 characters, including uppercase and lowercase letters, a number, and a special character.</small>
            </FormSection>
            {step === 2 && error && <p className="auth-error" role="alert">{error}</p>}
            <div className="registration-actions">
              <button className="registration-back" disabled={isSubmitting} onClick={goBack} type="button">← Back</button>
              <button className="registration-primary" disabled={isSubmitting} type="submit">{isSubmitting ? "Submitting application…" : "Submit application"} <ArrowIcon size={18} /></button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
