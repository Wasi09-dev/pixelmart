// "Customer Reviews" section (temporary sample data).
import { Star } from "lucide-react";
import SectionHead from "./SectionHead";
import { reviews } from "@/data/home";
import { getInitials } from "@/lib/format";

export default function Reviews() {
  return (
    <section className="pb-[72px]">
      <div className="mx-auto w-[min(1240px,100%-40px)]">
        <SectionHead
          eyebrow="Customer Reviews"
          title="Verified buyers, real words"
          text="Only buyers who purchased a product can review it — one review per product."
        />

        <div className="grid gap-[22px] sm:grid-cols-2 lg:grid-cols-4">
          {reviews.map((review) => (
            <article
              key={review.name}
              className="flex flex-col gap-3 rounded-[18px] border border-border bg-surface p-[26px]"
            >
              <span className="flex gap-0.5 text-amber">
                {Array.from({ length: review.stars }).map((_, i) => (
                  <Star key={i} className="h-[17px] w-[17px] fill-amber" />
                ))}
              </span>
              <p className="flex-1 text-muted">“{review.text}”</p>
              <div className="flex items-center gap-[11px]">
                <span
                  style={{ background: review.color }}
                  className="grid h-[42px] w-[42px] flex-none place-items-center rounded-full text-[15px] font-extrabold text-white"
                >
                  {getInitials(review.name)}
                </span>
                <div>
                  <b className="block text-[15px]">{review.name}</b>
                  <span className="text-[13px] font-semibold text-muted">{review.product}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
