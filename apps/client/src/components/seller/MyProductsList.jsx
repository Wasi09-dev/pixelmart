// Seller's own products with Edit + Delete (delete asks for confirmation first).
// All data comes through lib/api.js; the server re-checks ownership with JWT.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { deleteProduct, getMyProducts } from "@/lib/api";
import { formatMoney, getFinalPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import DeleteConfirmDialog from "./DeleteConfirmDialog";

function statusClass(status) {
  if (status === "Approved") return "bg-[#dcf5ea] text-[#067647] dark:bg-[#0c3527] dark:text-[#6ce9b8]";
  if (status === "Pending") return "bg-[#fef0c7] text-[#b54708] dark:bg-[#3d2c07] dark:text-[#fec84b]";
  return "bg-[#fee4e2] text-[#b42318] dark:bg-[#3d1714] dark:text-[#fda29b]";
}

export default function MyProductsList() {
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) return;
    getMyProducts(userId)
      .then(setProducts)
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, [userId]);

  async function handleDelete() {
    if (!toDelete) return;
    setDeleting(true);
    setError("");
    try {
      await deleteProduct(toDelete.id);
      setProducts((prev) => prev.filter((p) => p.id !== toDelete.id));
      setToDelete(null);
    } catch (err) {
      setError(err.message || "Could not delete the product.");
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <p className="text-muted">Loading your products…</p>;

  if (failed) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">Could not load your products</h3>
        <p className="text-muted">Please start the server (`npm run dev:server`) and refresh.</p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">No products yet</h3>
        <p className="mb-4 text-muted">Publish your first product and it will appear here and in Explore.</p>
        <Button asChild>
          <Link href="/dashboard/seller/add-product">Add product</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      {error && <p className="mb-4 text-sm font-semibold text-[#d92d20]">{error}</p>}

      <div className="overflow-hidden rounded-[18px] border border-border">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Product</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Category</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Price</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Sales</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Status</th>
                <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide text-muted">Actions</th>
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
                  <td className="px-4 py-3 font-semibold text-muted">{product.category}</td>
                  <td className="px-4 py-3 font-bold">{formatMoney(getFinalPrice(product))}</td>
                  <td className="px-4 py-3 font-semibold">{product.sales.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full px-2.5 py-[3px] text-xs font-extrabold ${statusClass(product.status)}`}>
                      {product.status || "Approved"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/dashboard/seller/edit/${product.id}`}>
                          <Pencil className="h-4 w-4" /> Edit
                        </Link>
                      </Button>
                      <button
                        type="button"
                        onClick={() => setToDelete(product)}
                        className="inline-flex items-center gap-1.5 rounded-[10px] bg-coral px-[14px] py-2 text-sm font-bold text-white hover:brightness-105"
                      >
                        <Trash2 className="h-4 w-4" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <DeleteConfirmDialog product={toDelete} onCancel={() => setToDelete(null)} onConfirm={handleDelete} deleting={deleting} />
    </>
  );
}
