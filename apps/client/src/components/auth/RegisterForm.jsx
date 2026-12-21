"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";

const inputClass =
  "w-full rounded-[11px] border border-border bg-surface px-[13px] py-[10px] outline-none focus:border-primary";

// After registering, return to ?redirect=... when it is a safe same-site path (e.g. the product page)
function getRedirectPath() {
  const value = new URLSearchParams(window.location.search).get("redirect");
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export default function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const rules = [
    { label: "One uppercase letter (A–Z)", ok: /[A-Z]/.test(password) },
    { label: "One lowercase letter (a-z)", ok: /[a-z]/.test(password) },
    { label: "At least 6 characters", ok: password.length >= 6 },
  ];

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (rules.some((rule) => !rule.ok)) {
      setError("Please fix the password rules below.");
      return;
    }

    setLoading(true);
    try {
      const { error: signUpError } = await authClient.signUp.email({
        name: name.trim(),
        email,
        password,
        image: photoUrl.trim() || undefined,
      });

      if (signUpError) {
        setError(signUpError.message || "Registration failed. Please try again.");
        return;
      }

      router.push(getRedirectPath());
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="mb-[14px]">
        <label htmlFor="name" className="mb-1.5 block text-sm font-bold">
          Full name
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          autoComplete="name"
          className={inputClass}
        />
      </div>

      <div className="mb-[14px]">
        <label htmlFor="email" className="mb-1.5 block text-sm font-bold">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          className={inputClass}
        />
      </div>

      <div className="mb-[14px]">
        <label htmlFor="password" className="mb-1.5 block text-sm font-bold">
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          autoComplete="new-password"
          className={inputClass}
        />
        <div className="mt-[9px] flex flex-col gap-[5px] text-[13px] font-semibold text-muted">
          {rules.map((rule) => (
            <span key={rule.label} className={cn("flex items-center gap-1.5", rule.ok && "text-green")}>
              {rule.ok ? <Check className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
              {rule.label}
            </span>
          ))}
        </div>
      </div>

      <div className="mb-[14px]">
        <label htmlFor="photo" className="mb-1.5 block text-sm font-bold">
          Profile photo URL{" "}
          <span className="font-semibold text-muted">(optional)</span>
        </label>
        <input
          id="photo"
          type="url"
          value={photoUrl}
          onChange={(e) => setPhotoUrl(e.target.value)}
          placeholder="https://… (imgbb link)"
          className={inputClass}
        />
        <small className="font-semibold text-muted">Direct image link or imgbb upload</small>
      </div>

      {error && <p className="mb-3.5 text-sm font-semibold text-[#d92d20]">{error}</p>}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Creating account..." : "Register"}
      </Button>

      <p className="mt-4 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}