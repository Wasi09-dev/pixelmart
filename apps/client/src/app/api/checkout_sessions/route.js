// Creates a Stripe Checkout Session with the product's REAL price from MongoDB.
// The client only sends productId - amounts are never trusted from the browser.
// Login is required (Better Auth session); guests are sent to Register first.
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import { findProductById, getPriceInCents } from "@/lib/db-products";

export async function POST(request) {
  try {
    const headersList = await headers();
    const origin = headersList.get("origin") || "http://localhost:3000";

    const formData = await request.formData();
    const productId = String(formData.get("productId") || "");

    // Must be logged in (same session cookie the checkout page uses)
    const session = await auth.api.getSession({ headers: headersList });
    if (!session?.user) {
      return NextResponse.redirect(`${origin}/register?redirect=${encodeURIComponent(`/checkout/${productId}`)}`, 303);
    }

    const product = await findProductById(productId);
    if (!product) {
      return NextResponse.redirect(`${origin}/checkout/${productId}`, 303);
    }

    // Only send Stripe a thumbnail when it is a real http(s) URL -
    // a text value like "Velit dolore volupta" makes Stripe reject the session.
    let stripeImages;
    try {
      const parsed = new URL(String(product.thumbnail || "").trim());
      if (parsed.protocol === "http:" || parsed.protocol === "https:") stripeImages = [parsed.toString()];
    } catch {
      stripeImages = undefined;
    }

    const unitAmount = getPriceInCents(product);
    if (!(unitAmount > 0)) {
      return NextResponse.json({ error: "Invalid product price" }, { status: 400 });
    }

    const stripeSession = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: session.user.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: unitAmount,
            product_data: {
              name: product.productName,
              description: product.shortDescription || undefined,
              images: stripeImages,
            },
          },
        },
      ],
      metadata: {
        productId: String(product._id),
        userId: String(session.user.id),
        userEmail: session.user.email,
      },
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/${product._id}`,
    });

    return NextResponse.redirect(stripeSession.url, 303);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.statusCode || 500 });
  }
}
