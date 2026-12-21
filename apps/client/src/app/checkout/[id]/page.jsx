// Payment page (/checkout/[id]) - Stripe Checkout, price from MongoDB
"use client";

import { useParams } from "next/navigation";
import CheckoutSummary from "@/components/checkout/CheckoutSummary";

export default function CheckoutPage() {
  const { id } = useParams();
  return <CheckoutSummary id={id} />;
}
