// One product card, same look as the design (.p-card).
// "View Details" goes to the product page (built in a later step).
import Link from "next/link";
import { Star } from "lucide-react";
import ProductMock from "./ProductMock";
import { Button } from "@/components/ui/button";
import { formatMoney, getFinalPrice, getInitials, getSellerColor } from "@/lib/format";

export default function ProductCard({ product }) {
  const finalPrice = getFinalPrice(product);
  const discountPercent = product.discountPrice
    ? Math.round((1 - product.discountPrice / product.price) * 100)
    : 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-[18px] border border-border bg-surface transition hover:-translate-y-1 hover:shadow-card">
      <Link href={`/products/${product.id}`} className="relative block aspect-[16/10] flex-none overflow-hidden" aria-label={`View ${product.name}`}>
        {product.thumbnail ? (
          // Real product image from MongoDB; falls back to the design mock below
          <img src={product.thumbnail} alt={product.name} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        ) : (
          <ProductMock type={product.mock} colorA={product.colorA} colorB={product.colorB} />
        )}
        <div className="absolute left-3 right-3 top-3 z-[3] flex justify-between">
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-[#141527]">
            {product.fileType}
          </span>
          {discountPercent > 0 && (
            <span className="rounded-full bg-coral px-2.5 py-1 text-xs font-bold text-white">
              -{discountPercent}%
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-[18px]">
        <span className="text-xs font-extrabold uppercase tracking-[0.06em] text-primary">{product.category}</span>
        <Link href={`/products/${product.id}`} className="text-[17px] font-extrabold leading-[1.3] hover:text-primary">
          {product.name}
        </Link>
        <span className="flex items-center gap-2 text-[13px] font-semibold text-muted">
          <span
            style={{ background: getSellerColor(product.seller) }}
            className="grid h-[26px] w-[26px] flex-none place-items-center rounded-full text-[11px] font-extrabold text-white"
          >
            {getInitials(product.seller)}
          </span>
          by {product.seller}
        </span>

        <div className="mt-auto flex items-center justify-between gap-2.5 border-t border-border pt-2.5">
          <span className="text-xl font-extrabold">
            {formatMoney(finalPrice)}
            {product.discountPrice > 0 && (
              <s className="ml-[5px] text-sm font-semibold text-muted">{formatMoney(product.price)}</s>
            )}
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-extrabold">
            <Star className="h-4 w-4 fill-amber text-amber" />
            {product.rating.toFixed(1)}
            <span className="text-[13px] font-semibold text-muted">({product.reviews})</span>
          </span>
        </div>

        <div className="flex gap-[9px]">
          <Button asChild variant="ghost" size="sm" className="flex-1">
            <Link href={`/products/${product.id}`}>View Details</Link>
          </Button>
          {/* Cart logic comes in a later step */}
          <Button size="sm" className="flex-1">Add to Cart</Button>
        </div>
      </div>
    </article>
  );
}
