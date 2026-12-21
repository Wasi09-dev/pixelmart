// Checkout success page (/success?session_id=...).
// Verifies the Stripe Checkout Session on the server before claiming success.
import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { stripe } from "@/lib/stripe";
import { findProductById, recordPurchase } from "@/lib/db-products";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import PurchaseSuccessToast from "@/components/checkout/PurchaseSuccessToast";

export default async function SuccessPage({ searchParams }) {
  const { session_id: sessionId } = await searchParams;

  let stripeSession = null;
  let product = null;
  let loadError = false;

  if (typeof sessionId === "string" && sessionId) {
    try {
      stripeSession = await stripe.checkout.sessions.retrieve(sessionId);
      const productId = stripeSession.metadata?.productId;
      if (productId) product = await findProductById(productId);
      // Paid? Record the purchase for My Purchases (safe on refresh - unique session id)
      if (stripeSession.payment_status === "paid" && product) {
        try {
          await recordPurchase({ stripeSession, product });
        } catch (err) {
          console.error("Failed to record purchase", err);
        }
      }
    } catch {
      loadError = true;
    }
  }

  const isPaid = stripeSession?.payment_status === "paid";
  const amount = stripeSession?.amount_total ? stripeSession.amount_total / 100 : null;

  return (
    <main className="mx-auto w-[min(1240px,100%-40px)] py-[72px]">
      <div className="mx-auto max-w-[560px] rounded-[22px] border border-border bg-surface p-10 text-center shadow-card">
        {isPaid ? (
          <>
            <PurchaseSuccessToast sessionId={stripeSession.id} />
            <CheckCircle2 className="mx-auto mb-4 h-16 w-16 text-green" />
            <h1 className="mb-2 text-[28px] font-extrabold tracking-[-0.02em]">Payment successful</h1>
            <p className="mb-6 text-muted">
              Thank you! Your payment{amount !== null ? ` of ${formatMoney(amount)}` : ""} was verified by Stripe.
              {product ? (
                <>
                  {" "}You bought <b className="text-foreground">{product.productName}</b>.
                </>
              ) : null}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {product && (
                <Button asChild>
                  <Link href={`/products/${product._id}`}>View product</Link>
                </Button>
              )}
              <Button asChild variant="ghost">
                <Link href="/explore">Continue exploring</Link>
              </Button>
            </div>
            <p className="mt-5 text-[13px] font-semibold text-muted">
              Downloads will appear in your purchases after the download step is built.
            </p>
          </>
        ) : (
          <>
            <XCircle className="mx-auto mb-4 h-16 w-16 text-coral" />
            <h1 className="mb-2 text-[28px] font-extrabold tracking-[-0.02em]">Payment not completed</h1>
            <p className="mb-6 text-muted">
              {loadError || !stripeSession
                ? "We could not verify this payment session. If you were charged, please contact support."
                : "This payment has not been completed yet. You can try again from the product page."}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {product && (
                <Button asChild>
                  <Link href={`/checkout/${product._id}`}>Back to payment</Link>
                </Button>
              )}
              <Button asChild variant="ghost">
                <Link href="/explore">Browse products</Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
