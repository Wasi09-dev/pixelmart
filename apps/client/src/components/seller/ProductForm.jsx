// Add / Edit product form (shared). Field names match the MongoDB document
// fields so the API helpers can send them straight to the server.
// All saving goes through lib/api.js (JWT-protected POST/PUT).
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createProduct, getProductMeta, updateProduct } from "@/lib/api";
import { useToast } from "@/components/toast/ToastProvider";

const inputClass =
  "w-full rounded-[11px] border border-border bg-surface px-[13px] py-[10px] outline-none focus:border-primary";

const fallbackCategories = ["Website Templates", "UI Kits", "Graphics & Illustrations", "E-books", "Presentation Templates", "Source Code"];
const fallbackFileTypes = ["ZIP", "FIG", "PDF", "PNG", "PPTX"];

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-bold">{label}</label>
      {children}
      {hint && <small className="font-semibold text-muted">{hint}</small>}
    </div>
  );
}

export default function ProductForm({ product = null }) {
  const router = useRouter();
  const { showToast } = useToast();
  const isEdit = Boolean(product);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [meta, setMeta] = useState({ categories: fallbackCategories, fileTypes: fallbackFileTypes });

  // Form state uses MongoDB field names; edit mode starts from the existing product
  const [form, setForm] = useState({
    productName: product?.name || "",
    category: product?.category || "",
    regularPrice: product?.price ?? "",
    discountPrice: product?.discountPrice || "",
    fileType: product?.fileType || "",
    fileSize: product?.fileSize || "",
    thumbnail: product?.thumbnail || "",
    previewImages: (product?.previewImages || []).join(", "),
    tags: (product?.tags || []).join(", "),
    shortDescription: product?.description || "",
    fullDescription: product?.fullDescription || "",
  });

  useEffect(() => {
    getProductMeta()
      .then((data) => {
        if (data.categories?.length) setMeta((m) => ({ ...m, categories: data.categories }));
        if (data.fileTypes?.length) setMeta((m) => ({ ...m, fileTypes: data.fileTypes }));
      })
      .catch(() => {});
  }, []);

  function set(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.productName.trim().length < 3) return setError("Product name must be at least 3 characters.");
    if (!form.category) return setError("Please choose a category.");
    if (!(Number(form.regularPrice) > 0)) return setError("Regular price must be greater than 0.");
    if (Number(form.discountPrice) < 0 || (Number(form.discountPrice) > 0 && Number(form.discountPrice) >= Number(form.regularPrice))) {
      return setError("Discount price must be 0 or less than the regular price.");
    }
    if (form.thumbnail.trim()) {
      try {
        const parsed = new URL(form.thumbnail.trim());
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error("bad protocol");
      } catch {
        return setError("Thumbnail must be a valid image URL starting with http:// or https:// (or leave it empty).");
      }
    }

    const payload = {
      productName: form.productName.trim(),
      category: form.category,
      regularPrice: Number(form.regularPrice),
      discountPrice: Number(form.discountPrice) || 0,
      fileType: form.fileType,
      fileSize: form.fileSize.trim(),
      thumbnail: form.thumbnail.trim(),
      previewImages: form.previewImages,
      tags: form.tags,
      shortDescription: form.shortDescription.trim(),
      fullDescription: form.fullDescription.trim(),
    };

    setSaving(true);
    try {
      if (isEdit) {
        await updateProduct(product.id, payload);
        showToast("Product updated successfully");
      } else {
        await createProduct(payload);
        showToast("Product added successfully");
      }
      router.push("/dashboard/seller/my-products");
      router.refresh();
    } catch (err) {
      setError(err.message || "Could not save the product. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="rounded-[18px] border border-border bg-surface p-6">
        <h3 className="mb-5 text-base font-extrabold">{isEdit ? "Edit product" : "Product details"}</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Product name *">
              <input value={form.productName} onChange={(e) => set("productName", e.target.value)} placeholder="e.g. Nexa - SaaS Landing Page Template" className={inputClass} />
            </Field>
          </div>

          <Field label="Category *">
            <select value={form.category} onChange={(e) => set("category", e.target.value)} className={inputClass}>
              <option value="">Select category</option>
              {meta.categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>

          <Field label="File type">
            <select value={form.fileType} onChange={(e) => set("fileType", e.target.value)} className={inputClass}>
              <option value="">Select file type</option>
              {meta.fileTypes.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </Field>

          <Field label="Regular price ($) *">
            <input type="number" min="0" step="0.01" value={form.regularPrice} onChange={(e) => set("regularPrice", e.target.value)} placeholder="49" className={inputClass} />
          </Field>

          <Field label="Discount price ($)" hint="Leave 0 for no discount.">
            <input type="number" min="0" step="0.01" value={form.discountPrice} onChange={(e) => set("discountPrice", e.target.value)} placeholder="0" className={inputClass} />
          </Field>

          <Field label="File size" hint='e.g. "24 MB"'>
            <input value={form.fileSize} onChange={(e) => set("fileSize", e.target.value)} placeholder="24 MB" className={inputClass} />
          </Field>

          <Field label="Tags" hint="Comma separated, e.g. saas, landing page, startup">
            <input value={form.tags} onChange={(e) => set("tags", e.target.value)} placeholder="saas, landing, startup" className={inputClass} />
          </Field>

          <div className="sm:col-span-2">
            <Field label="Thumbnail URL" hint="Direct image link (e.g. Unsplash / imgbb). Leave empty to use the design placeholder.">
              <input value={form.thumbnail} onChange={(e) => set("thumbnail", e.target.value)} placeholder="https://images.unsplash.com/…" className={inputClass} />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="Preview images" hint="Extra image URLs, comma separated (optional).">
              <input value={form.previewImages} onChange={(e) => set("previewImages", e.target.value)} placeholder="https://…, https://…" className={inputClass} />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="Short description">
              <input value={form.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} placeholder="One line that will show everywhere this product appears." className={inputClass} />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="Full description">
              <textarea rows="5" value={form.fullDescription} onChange={(e) => set("fullDescription", e.target.value)} placeholder="What is included, requirements, how buyers will use it…" className={inputClass} />
            </Field>
          </div>
        </div>
      </div>

      {error && <p className="text-sm font-semibold text-[#d92d20]">{error}</p>}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : isEdit ? "Save changes" : "Publish product"}
        </Button>
        <Button type="button" variant="ghost" asChild>
          <Link href="/dashboard/seller/my-products">Cancel</Link>
        </Button>
      </div>
      {!isEdit && <p className="text-sm text-muted">New products go live in Explore immediately (status: Approved).</p>}
    </form>
  );
}
