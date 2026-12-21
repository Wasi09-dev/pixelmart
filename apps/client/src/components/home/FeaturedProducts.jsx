// "Featured Products" section: real products from the API (top rated on the server).
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "./ProductCard";
import SectionHead from "./SectionHead";
import { Button } from "@/components/ui/button";
import { getFeaturedProducts } from "@/lib/api";

export default function FeaturedProducts() {
  const [featured, setFeatured] = useState([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getFeaturedProducts()
      .then(setFeatured)
      .catch(() => setFailed(true));
  }, []);

  return (
    <section className="py-[72px]">
      <div className="mx-auto w-[min(1240px,100%-40px)]">
        <SectionHead
          eyebrow="Featured Products"
          title="Hand-picked by our editors"
          text="Approved products with the best ratings, clean files and complete documentation."
        >
          <Button asChild variant="ghost">
            <Link href="/explore">View all products →</Link>
          </Button>
        </SectionHead>

        {failed ? (
          <p className="text-muted">Products are unavailable right now. Please start the server and refresh.</p>
        ) : featured.length === 0 ? (
          <p className="text-muted">Loading products…</p>
        ) : (
          <div className="grid gap-[22px] sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
