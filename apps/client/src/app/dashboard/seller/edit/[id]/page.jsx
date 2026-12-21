// Seller: Edit Product (/dashboard/seller/edit/:id)
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProductForm from "@/components/seller/ProductForm";
import { getProductById } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export default function EditProductPage() {
  const { id } = useParams();
  const { data: session } = authClient.useSession();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getProductById(id)
      .then((data) => {
        // UI-level ownership hint; the server enforces it again on save
        const user = session?.user;
        if (user && user.role !== "admin" && String(data.sellerId) !== String(user.id)) {
          setError("This product belongs to another seller.");
          return;
        }
        setProduct(data);
      })
      .catch(() => setError("Could not load this product. Please start the server and refresh."));
  }, [id, session]);

  return (
    <div>
      <h2 className="mb-5 text-[26px] font-extrabold tracking-[-0.02em]">Edit product</h2>
      {error ? (
        <p className="text-muted">{error}</p>
      ) : !product ? (
        <p className="text-muted">Loading product…</p>
      ) : (
        <ProductForm product={product} />
      )}
    </div>
  );
}
