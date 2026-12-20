// "Trending Now" section: top 4 products by sales (temporary sample data).
// The AI recommendations button is wired up in a later step.
import Link from "next/link";
import { Sparkles } from "lucide-react";
import ProductMock from "./ProductMock";
import SectionHead from "./SectionHead";
import { Button } from "@/components/ui/button";
import { formatMoney, getFinalPrice, products } from "@/data/home";

export default function TrendingProducts() {
  const trending = [...products].sort((a, b) => b.sales - a.sales).slice(0, 4);

  return (
    <section className="pb-[72px]">
      <div className="mx-auto w-[min(1240px,100%-40px)]">
        <SectionHead
          eyebrow="Trending Now"
          title="What buyers are downloading"
          text="Ranked by total sales this week — the assets creators are buying right now."
        >
          <Button variant="dark">
            <Sparkles className="h-[18px] w-[18px]" /> Ask AI for recommendations
          </Button>
        </SectionHead>

        <div className="grid gap-4 lg:grid-cols-2">
          {trending.map((product, index) => (
            <Link
              key={product.id}
              href={`/products/${product.id}`}
              className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-3.5 text-left transition hover:-translate-y-0.5 hover:shadow-card-sm"
            >
              <span className="w-11 flex-none text-center font-mono text-[30px] font-semibold text-surface2 [-webkit-text-stroke:1.5px_var(--muted)]">
                {index + 1}
              </span>
              <span className="relative aspect-[16/10] w-[118px] flex-none overflow-hidden rounded-[11px]">
                <ProductMock type={product.mock} colorA={product.colorA} colorB={product.colorB} />
              </span>
              <span className="min-w-0 flex-1">
                <b className="block text-base">{product.name}</b>
                <span className="text-[13px] font-semibold text-muted">
                  {product.category} · {product.sales.toLocaleString()} sales · ★ {product.rating.toFixed(1)}
                </span>
              </span>
              <strong>{formatMoney(getFinalPrice(product))}</strong>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
