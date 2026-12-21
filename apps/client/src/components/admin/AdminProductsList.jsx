// Admin: all products in the marketplace (read-only list).
// Data comes from GET /api/admin/products (admin JWT) via lib/api.js.
"use client";

import { useEffect, useState } from "react";
import { getAdminProducts } from "@/lib/api";
import { formatMoney, getFinalPrice } from "@/lib/format";

function statusClass(status) {
  if (status === "Approved") return "bg-[#dcf5ea] text-[#067647] dark:bg-[#0c3527] dark:text-[#6ce9b8]";
  if (status === "Pending") return "bg-[#fef0c7] text-[#b54708] dark:bg-[#3d2c07] dark:text-[#fec84b]";
  return "bg-[#fee4e2] text-[#b42318] dark:bg-[#3d1714] dark:text-[#fda29b]";
}

export default function AdminProductsList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getAdminProducts()
      .then(setProducts)
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-muted">Loading products…</p>;

  if (failed) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">Could not load products</h3>
        <p className="text-muted">Please start the server (`npm run dev:server`) and refresh.</p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">No products yet</h3>
        <p className="text-muted">Products published by sellers will appear here.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[18px] border border-border">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Product</th>
              <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Seller</th>
              <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Category</th>
              <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Price</th>
              <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Sales</th>
              <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Status</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b border-border last:border-b-0">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="relative h-11 w-[70px] flex-none overflow-hidden rounded-lg bg-surface2">
                      {product.thumbnail ? (
                        <img src={product.thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                      ) : (
                        <span className="grid h-full place-items-center text-[10px] font-bold text-muted">No image</span>
                      )}
                    </span>
                    <b className="max-w-[260px] truncate">{product.name}</b>
                  </div>
                </td>
                <td className="px-4 py-3 font-semibold text-muted">{product.seller}</td>
                <td className="px-4 py-3 font-semibold text-muted">{product.category}</td>
                <td className="px-4 py-3 font-bold">{formatMoney(getFinalPrice(product))}</td>
                <td className="px-4 py-3 font-semibold">{product.sales.toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block rounded-full px-2.5 py-[3px] text-xs font-extrabold ${statusClass(product.status)}`}>
                    {product.status || "Approved"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
