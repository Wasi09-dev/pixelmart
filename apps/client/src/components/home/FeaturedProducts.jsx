// "Featured Products" section: editor-picked products (temporary sample data).
import Link from "next/link";
import ProductCard from "./ProductCard";
import SectionHead from "./SectionHead";
import { Button } from "@/components/ui/button";
import { products } from "@/data/home";

export default function FeaturedProducts() {
  const featured = products.filter((p) => p.featured);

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

        <div className="grid gap-[22px] sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
