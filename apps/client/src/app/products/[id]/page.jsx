// Product details page (/products/[id])
"use client";

import { useParams } from "next/navigation";
import ProductDetails from "@/components/products/ProductDetails";

export default function ProductPage() {
  const { id } = useParams();
  return <ProductDetails id={id} />;
}
