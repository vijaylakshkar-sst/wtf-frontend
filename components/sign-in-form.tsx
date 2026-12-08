"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LockIcon, MailIcon } from "@/components/icons";
import { backendRequest } from "@/lib/backend-api";

type LoginResult = {
  user?: { roles?: Array<{ name?: string } | string> };
};

export function SignInForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    const form = new FormData(event.currentTarget);

    try {
      const result = await backendRequest<LoginResult>("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: String(form.get("email") || ""),
          password: String(form.get("password") || ""),
        }),
      });
      const roles = (result.user?.roles || []).map((role) => typeof role === "string" ? role : role.name);
      router.push(roles.includes("admin") ? "/admin" : roles.includes("supplier") ? "/supplier" : "/builder");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to sign in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit}>
      {error ? <p className="auth-error" role="alert">{error}</p> : null}
      <label>
        Email address
        <span className="auth-input">
          <MailIcon size={17} />
          <input autoComplete="email" name="email" placeholder="Enter your email address" required type="email" />
        </span>
      </label>
      <div className="auth-field">
        <span className="auth-label-row">
          <span>Password</span>
          <button
            className="auth-link-button"
            onClick={() => {
              router.push("/forgot-password");
            }}
            type="button"
          >
            Forgot password?
          </button>
        </span>
        <label className="auth-input">
          <LockIcon size={17} />
          <input autoComplete="current-password" name="password" placeholder="Enter your password" required type="password" />
        </label>
      </div>
      <label className="auth-remember">
        <input type="checkbox" />
        Remember me
      </label>
      <button className="auth-submit" disabled={isSubmitting} type="submit"><LockIcon size={17} /> {isSubmitting ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
