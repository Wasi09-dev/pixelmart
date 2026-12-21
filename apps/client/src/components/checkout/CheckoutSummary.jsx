// Payment page (/checkout/[id]) - order summary + Pay Now placeholder.
// Real Stripe checkout will replace the Pay Now action in a later step.
// Data comes through lib/api.js; guests are sent to Register and returned here.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, Lock, ShieldCheck, Star } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getProductById } from "@/lib/api";
import { formatMoney, getFinalPrice, getInitials, getSellerColor } from "@/lib/format";
import { Button } from "@/components/ui/button";
import ProductMock from "@/components/home/ProductMock";

export default function CheckoutSummary({ id }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user || null;

  const [product, setProduct] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [toast, setToast] = useState("");

  // Guests must register/login first, then come back to this payment page
  useEffect(() => {
    if (!isPending && !user) {
      router.replace(`/register?redirect=${encodeURIComponent(`/checkout/${id}`)}`);
    }
  }, [isPending, user, id, router]);

  useEffect(() => {
    getProductById(id)
      .then(setProduct)
      .catch((err) => {
        if (err.status === 404 || err.status === 400) setNotFound(true);
        else setLoadFailed(true);
      });
  }, [id]);

  function showToast(message) {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  }

  if (isPending || !user) {
    return <main className="mx-auto w-[min(1240px,100%-40px)] py-[72px] text-muted">Loading…</main>;
  }

  if (notFound) {
    return (
      <main className="mx-auto w-[min(1240px,100%-40px)] py-[72px]">
        <div className="rounded-[18px] border-[1.5px] border-dashed border-border bg-surface px-6 py-14 text-center">
          <h1 className="mb-2 text-2xl font-extrabold">Product not found</h1>
          <p className="mb-5 text-muted">This product may have been removed or the link is incorrect.</p>
          <Button asChild>
            <Link href="/explore">Browse products</Link>
          </Button>
        </div>
      </main>
    );
  }

  if (loadFailed) {
    return (
      <main className="mx-auto w-[min(1240px,100%-40px)] py-[72px]">
        <div className="rounded-[18px] border-[1.5px] border-dashed border-border bg-surface px-6 py-14 text-center">
          <h1 className="mb-2 text-2xl font-extrabold">Could not load payment</h1>
          <p className="text-muted">Please start the server (`npm run dev:server`) and refresh.</p>
        </div>
      </main>
    );
  }

  if (!product) {
    return <main className="mx-auto w-[min(1240px,100%-40px)] py-[72px] text-muted">Loading payment…</main>;
  }

  const finalPrice = getFinalPrice(product);
  const savings = product.discountPrice > 0 ? product.price - product.discountPrice : 0;

  return (
    <main className="mx-auto w-[min(1240px,100%-40px)] py-[56px]">
      <Link href={`/products/${product.id}`} className="mb-6 inline-block font-bold text-primary hover:underline">← Back to product</Link>
      <h1 className="mb-8 text-[clamp(28px,4vw,40px)] font-extrabold tracking-[-0.02em]">Payment</h1>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_420px]">
        {/* Payment method (placeholder until Stripe) */}
        <section className="rounded-[18px] border border-border bg-surface p-6">
          <h2 className="mb-5 flex items-center gap-2 text-lg font-extrabold">
            <Lock className="h-5 w-5 text-primary" /> Payment method
          </h2>

          <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-primary bg-surface2 p-4">
            <input type="radio" name="payment" checked readOnly className="h-[18px] w-[18px] accent-primary" />
            <CreditCard className="h-6 w-6 text-primary" />
            <span className="flex-1">
              <b className="block">Card via Stripe</b>
              <span className="text-sm font-semibold text-muted">Visa · Mastercard · Amex</span>
            </span>
            <span className="rounded-full bg-[#fef0c7] px-2.5 py-1 text-xs font-bold text-[#b54708] dark:bg-[#3d2c07] dark:text-[#fec84b]">
              Coming soon
            </span>
          </label>

          <p className="mt-4 flex items-start gap-2 text-sm font-semibold text-muted">
            <ShieldCheck className="mt-0.5 h-4 w-4 flex-none text-green" />
            Payments will be processed securely by Stripe and verified by our backend before your download unlocks.
          </p>
  <form action="/api/checkout_sessions" method="POST">
      <section>
        <button type="submit" role="link">
          Checkout
        </button>
      </section>
    </form>
          <Button className="mt-6 w-full" onClick={() => showToast("Stripe checkout coming soon")}>
            Pay Now · {formatMoney(finalPrice)}
          </Button>
          
          <p className="mt-3 text-center text-[13px] font-semibold text-muted">
            Instant download after payment · Free updates · Commercial license included
          </p>
        </section>

        {/* Order summary */}
        <aside className="rounded-[18px] border border-border bg-surface p-6">
          <h2 className="mb-5 text-lg font-extrabold">Order summary</h2>

          <div className="flex items-center gap-3.5">
            <span className="relative aspect-[16/10] w-[104px] flex-none overflow-hidden rounded-[11px] border border-border bg-surface2">
              {product.thumbnail ? (
                <img src={product.thumbnail} alt={product.name} className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <ProductMock type={product.mock} colorA={product.colorA} colorB={product.colorB} />
              )}
            </span>
            <div className="min-w-0">
              <b className="block truncate">{product.name}</b>
              <span className="block truncate text-[13px] font-semibold text-muted">{product.category} · {product.fileType}{product.fileSize ? ` · ${product.fileSize}` : ""}</span>
              <span className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-muted">
                <span style={{ background: getSellerColor(product.seller) }} className="grid h-[26px] w-[26px] place-items-center rounded-full text-[11px] font-extrabold text-white">
                  {getInitials(product.seller)}
                </span>
                {product.seller}
                <Star className="ml-1 h-3.5 w-3.5 fill-amber text-amber" /> {product.rating.toFixed(1)} ({product.reviews})
              </span>
            </div>
          </div>

          <div className="mt-5 space-y-2 border-t border-border pt-4 text-[15px] font-semibold">
            <div className="flex justify-between">
              <span className="text-muted">Price</span>
              <span>{formatMoney(product.price)}</span>
            </div>
            {savings > 0 && (
              <div className="flex justify-between text-green">
                <span>Discount</span>
                <span>-{formatMoney(savings)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-border pt-3 text-lg font-extrabold">
              <span>Total</span>
              <span>{formatMoney(finalPrice)}</span>
            </div>
          </div>
        </aside>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[120] max-w-[calc(100%-32px)] -translate-x-1/2 rounded-[14px] bg-[#141527] px-[22px] py-3.5 text-center font-bold text-white shadow-card" role="status">
          {toast}
        </div>
      )}
    </main>
  );
}
