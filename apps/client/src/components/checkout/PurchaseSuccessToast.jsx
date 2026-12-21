// Shows the "purchase successful" toast once on the success page.
// Guarded by sessionStorage so refreshes / StrictMode remounts don't repeat it.
"use client";

import { useEffect } from "react";
import { useToast } from "@/components/toast/ToastProvider";

export default function PurchaseSuccessToast({ sessionId }) {
  const { showToast } = useToast();

  useEffect(() => {
    const key = `purchase-toast-${sessionId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "shown");
    showToast("Payment successful — purchase complete");
  }, [sessionId, showToast]);

  return null;
}
