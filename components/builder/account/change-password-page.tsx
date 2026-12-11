"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { BuilderShell } from "@/components/builder/builder-shell";
import { KeyIcon, LockIcon } from "@/components/icons";
import { backendRequest } from "@/lib/backend-api";

export function ChangePasswordPage() {
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isChanged, setIsChanged] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || isChanged) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const currentPassword = String(fields.get("currentPassword") ?? "");
    const newPassword = String(fields.get("newPassword") ?? "");

    if (newPassword !== fields.get("confirmPassword")) {
      setError("The new passwords must match.");
      return;
    }
    if (
      [...newPassword].length < 8
      || !/\p{Lu}/u.test(newPassword)
      || !/\p{Ll}/u.test(newPassword)
      || !/\p{Nd}/u.test(newPassword)
      || !/[\p{P}\p{S}]/u.test(newPassword)
    ) {
      setError("Use at least 8 characters, including uppercase and lowercase letters, a number, and a special character.");
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      await backendRequest<null>("/auth/change-password", {
        method: "PUT",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      form.reset();
      setIsChanged(true);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to change your password. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <BuilderShell>
      <section className="builder-main account-main">
        <header className="account-page-header">
          <div><h1>Change password</h1><p>Update the password used to access your builder account.</p></div>
        </header>
        {isChanged ? (
          <div className="account-card compact">
            <p role="status">Password changed successfully.</p>
            <Link href="/sign-in">Sign in with your new password</Link>
          </div>
        ) : (
          <form className="account-card compact" method="post" onSubmit={submit}>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <div className="account-form-grid single">
              <AccountField icon={<LockIcon size={18} />} label="Current password"><input autoComplete="current-password" name="currentPassword" placeholder="Enter current password" readOnly={isSubmitting} required type="password" /></AccountField>
              <AccountField icon={<KeyIcon size={18} />} label="New password"><input aria-describedby="password-requirements" autoComplete="new-password" name="newPassword" placeholder="Enter new password" readOnly={isSubmitting} required type="password" /></AccountField>
              <AccountField icon={<KeyIcon size={18} />} label="Confirm new password"><input autoComplete="new-password" name="confirmPassword" placeholder="Confirm new password" readOnly={isSubmitting} required type="password" /></AccountField>
            </div>
            <p id="password-requirements">Use at least 8 characters, including uppercase and lowercase letters, a number, and a special character.</p>
            <footer><button disabled={isSubmitting} type="submit">{isSubmitting ? "Updating password…" : "Update password"}</button></footer>
          </form>
        )}
      </section>
    </BuilderShell>
  );
}

function AccountField({ children, icon, label }: { children: React.ReactNode; icon: React.ReactNode; label: string }) {
  return <label className="account-field"><span>{label}</span><div>{icon}{children}</div></label>;
}
