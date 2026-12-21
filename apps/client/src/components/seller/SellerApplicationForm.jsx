// Become-a-Seller application: logged-in buyers submit phone + email here.
// States: guest -> register/login prompt · approved -> seller dashboard link ·
// pending -> "under review" card · rejected/none -> the form (email locked to account).
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Phone } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getMySellerApplication, submitSellerApplication } from "@/lib/api";
import { Button } from "@/components/ui/button";

const inputClass =
  "w-full rounded-[11px] border border-border bg-surface px-[13px] py-[10px] outline-none focus:border-primary";

export default function SellerApplicationForm() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user || null;

  const [application, setApplication] = useState(null);
  const [checking, setChecking] = useState(true);
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setChecking(false);
      return;
    }
    getMySellerApplication()
      .then(setApplication)
      .catch(() => setApplication(null))
      .finally(() => setChecking(false));
  }, [user]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (phone.replace(/\D/g, "").length < 6) {
      setError("Please enter a valid phone number.");
      return;
    }
    setSubmitting(true);
    try {
      const saved = await submitSellerApplication(user.email, phone.trim());
      setApplication(saved);
    } catch (err) {
      setError(err.message || "Could not submit your application.");
    } finally {
      setSubmitting(false);
    }
  }

  const cardClass = "rounded-[18px] bg-white p-7 text-[#11131f] shadow-[0_30px_60px_rgba(0,0,0,0.3)]";

  if (isPending || checking) {
    return <div className={cardClass}><p className="text-[#5b6174]">Loading…</p></div>;
  }

  if (!user) {
    return (
      <div className={cardClass}>
        <h3 className="mb-2 text-xl font-extrabold">Seller application</h3>
        <p className="mb-5 text-[#5b6174]">You need a buyer account first. Register in a minute, then come back to apply.</p>
        <div className="grid gap-2.5">
          <Button asChild className="w-full">
            <Link href={`/register?redirect=${encodeURIComponent("/become-a-seller")}`}>Register an account</Link>
          </Button>
          <Button asChild variant="ghost" className="w-full">
            <Link href={`/login?redirect=${encodeURIComponent("/become-a-seller")}`}>I already have an account</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (user.role === "seller" || user.role === "admin") {
    return (
      <div className={cardClass}>
        <CheckCircle2 className="mb-3 h-10 w-10 text-green" />
        <h3 className="mb-2 text-xl font-extrabold">You are already a seller</h3>
        <p className="mb-5 text-[#5b6174]">Your account can publish products right away.</p>
        <Button asChild className="w-full">
          <Link href="/dashboard/seller">Go to seller dashboard</Link>
        </Button>
      </div>
    );
  }

  if (application?.status === "pending") {
    return (
      <div className={cardClass}>
        <Clock className="mb-3 h-10 w-10 text-amber" />
        <h3 className="mb-2 text-xl font-extrabold">Your application is under review</h3>
        <p className="text-[#5b6174]">
          Thanks! An admin will check your application and your role becomes Seller once approved
          {application.createdAt ? ` (submitted ${new Date(application.createdAt).toLocaleDateString()})` : ""}.
        </p>
      </div>
    );
  }

  if (application?.status === "approved") {
    return (
      <div className={cardClass}>
        <CheckCircle2 className="mb-3 h-10 w-10 text-green" />
        <h3 className="mb-2 text-xl font-extrabold">Application approved</h3>
        <p className="mb-5 text-[#5b6174]">You are a seller now. Open your seller dashboard to publish products.</p>
        <Button asChild className="w-full">
          <Link href="/dashboard/seller">Go to seller dashboard</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={cardClass} noValidate>
      <h3 className="mb-4 text-xl font-extrabold">Seller application</h3>

      {application?.status === "rejected" && (
        <p className="mb-4 rounded-xl bg-[#fee4e2] px-3.5 py-2.5 text-sm font-semibold text-[#b42318]">
          Your previous application was rejected. You can submit a new one below.
        </p>
      )}

      <div className="mb-3.5">
        <label htmlFor="phone" className="mb-1.5 block text-sm font-bold">Phone number *</label>
        <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+880 1XXX-XXXXXX" className={inputClass} autoComplete="tel" />
      </div>

      <div className="mb-4">
        <label htmlFor="email" className="mb-1.5 block text-sm font-bold">Email</label>
        <input id="email" type="email" value={user.email} readOnly className={`${inputClass} bg-surface2 text-muted`} />
        <small className="font-semibold text-[#5b6174]">Taken from your account — this is where your seller status will apply.</small>
      </div>

      {error && <p className="mb-3.5 text-sm font-semibold text-[#d92d20]">{error}</p>}

      <Button type="submit" className="w-full" disabled={submitting}>
        <Phone className="h-[18px] w-[18px]" /> {submitting ? "Submitting…" : "Submit application"}
      </Button>
      <p className="mt-3 text-center text-[13px] text-[#5b6174]">Status flow: <b>Pending → Approved / Rejected</b> (admin reviews in dashboard)</p>
    </form>
  );
}
