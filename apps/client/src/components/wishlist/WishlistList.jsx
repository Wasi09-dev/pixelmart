// Buyer wishlist page content: saved products with View Details + Remove.
// Removing an item also refreshes the Navbar badge via WishlistProvider.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useWishlist } from "./WishlistProvider";
import { getWishlist, removeFromWishlist } from "@/lib/api";
import { formatMoney, getFinalPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";

export default function WishlistList() {
  const { data: session } = authClient.useSession();
  const email = session?.user?.email || "";
  const { refreshWishlist } = useWishlist();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [removingId, setRemovingId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!email) return;
    getWishlist(email)
      .then(setItems)
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, [email]);

  async function handleRemove(product) {
    setError("");
    setRemovingId(String(product.id));
    try {
      await removeFromWishlist(email, product.id);
      setItems((prev) => prev.filter((item) => String(item.id) !== String(product.id)));
      refreshWishlist(); // navbar badge updates instantly, no refresh needed
    } catch (err) {
      setError(err.message || "Could not remove this item.");
    } finally {
      setRemovingId("");
    }
  }

  if (loading) return <p className="text-muted">Loading your wishlist…</p>;

  if (failed) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">Could not load your wishlist</h3>
        <p className="text-muted">Please start the server (`npm run dev:server`) and refresh.</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">Your wishlist is empty</h3>
        <p className="mb-4 text-muted">Add products you like and they will show up here.</p>
        <Button asChild>
          <Link href="/explore">Browse products</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      {error && <p className="mb-4 text-sm font-semibold text-[#d92d20]">{error}</p>}
      <div className="grid gap-4">
        {items.map((product) => (
          <article key={product.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-surface p-3.5">
            <span className="relative aspect-[16/10] w-[118px] flex-none overflow-hidden rounded-[11px] bg-surface2">
              {product.thumbnail ? (
                <img src={product.thumbnail} alt={product.name} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
              ) : (
                <span className="grid h-full place-items-center text-[10px] font-bold text-muted">No image</span>
              )}
            </span>
            <div className="min-w-0 flex-1">
              <b className="block truncate text-base">{product.name}</b>
              <span className="text-[13px] font-semibold text-muted">{product.category}</span>
            </div>
            <strong className="text-lg">{formatMoney(getFinalPrice(product))}</strong>
            <div className="flex gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link href={`/products/${product.id}`}>View Details</Link>
              </Button>
              <button
                type="button"
                onClick={() => handleRemove(product)}
                disabled={removingId === String(product.id)}
                className="inline-flex items-center gap-1.5 rounded-[10px] bg-coral px-[14px] py-2 text-sm font-bold text-white hover:brightness-105 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" /> {removingId === String(product.id) ? "Removing…" : "Remove"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
