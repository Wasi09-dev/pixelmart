// Shared review form: star picker (1-5) + short text.
// Used in My Purchases (dialog) and below the product on the details page.
// Saving goes through lib/api.js; the server checks the purchase again.
"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { createReview } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Read-only star row (design .stars)
export function StarsDisplay({ value }) {
  return (
    <span className="flex gap-0.5 text-amber" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: value }).map((_, i) => (
        <Star key={i} className="h-[17px] w-[17px] fill-amber" />
      ))}
    </span>
  );
}

export default function ReviewForm({ productId, onSuccess }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (rating === 0) {
      setError("Please choose a star rating.");
      return;
    }
    if (text.trim().length < 2) {
      setError("Please write a short review.");
      return;
    }
    setSaving(true);
    try {
      await createReview(productId, rating, text.trim());
      setRating(0);
      setText("");
      onSuccess?.();
    } catch (err) {
      setError(err.status === 409 ? "You have already reviewed this product." : err.message || "Could not save your review.");
    } finally {
      setSaving(false);
    }
  }

  const shownRating = hoverRating || rating;

  return (
    <form onSubmit={handleSubmit} className="grid gap-3" noValidate>
      <div className="flex items-center gap-1" onMouseLeave={() => setHoverRating(0)}>
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            aria-label={`Rate ${value} star${value > 1 ? "s" : ""}`}
            onClick={() => setRating(value)}
            onMouseEnter={() => setHoverRating(value)}
            className="p-0.5"
          >
            <Star className={cn("h-7 w-7 transition", value <= shownRating ? "fill-amber text-amber" : "text-muted")} />
          </button>
        ))}
        {shownRating > 0 && <span className="ml-2 text-sm font-bold text-muted">{shownRating}/5</span>}
      </div>

      <textarea
        rows="3"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a short review — what was good, what could be better…"
        aria-label="Your review"
        className="w-full rounded-[11px] border border-border bg-surface px-[13px] py-[10px] outline-none focus:border-primary"
      />

      {error && <p className="text-sm font-semibold text-[#d92d20]">{error}</p>}

      <div>
        <Button type="submit" disabled={saving}>
          {saving ? "Publishing…" : "Publish review"}
        </Button>
      </div>
    </form>
  );
}
