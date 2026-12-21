// Buyer: Downloads - purchased products ready to download.
// File delivery itself is not built yet, so the button shows a notice.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getMyPurchases } from "@/lib/api";
import { Button } from "@/components/ui/button";

export default function DownloadsList() {
  const { data: session } = authClient.useSession();
  const email = session?.user?.email || "";

  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!email) return;
    getMyPurchases(email)
      .then(setPurchases)
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, [email]);

  if (loading) return <p className="text-muted">Loading your downloads…</p>;

  if (failed) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">Could not load your downloads</h3>
        <p className="text-muted">Please start the server (`npm run dev:server`) and refresh.</p>
      </div>
    );
  }

  if (purchases.length === 0) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">Nothing to download yet</h3>
        <p className="mb-4 text-muted">Products you buy will be ready to download here.</p>
        <Button asChild>
          <Link href="/explore">Browse products</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      {notice && <p className="mb-4 text-sm font-semibold text-primary">{notice}</p>}
      <div className="grid gap-4">
        {purchases.map((order) => (
          <article key={order._id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-surface p-3.5">
            <span className="relative aspect-[16/10] w-[118px] flex-none overflow-hidden rounded-[11px] bg-surface2">
              {order.product?.thumbnail ? (
                <img src={order.product.thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
              ) : (
                <span className="grid h-full place-items-center text-[10px] font-bold text-muted">No image</span>
              )}
            </span>
            <div className="min-w-0 flex-1">
              <b className="block truncate text-base">{order.productName || order.product?.name || "Product"}</b>
              <span className="block truncate text-[13px] font-semibold text-muted">
                {order.product?.fileType}{order.product?.fileSize ? ` · ${order.product.fileSize}` : ""} · Purchased {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : ""}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(`Download for “${order.productName || order.product?.name}” is coming soon — file delivery is not set up yet.`)}
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-primary px-[14px] py-2 text-sm font-bold text-white hover:bg-primary-dark"
            >
              <Download className="h-4 w-4" /> Download
            </button>
          </article>
        ))}
      </div>
    </>
  );
}
