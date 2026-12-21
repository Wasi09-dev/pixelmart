// "Featured Creators" section (temporary sample data).
import Link from "next/link";
import SectionHead from "./SectionHead";
import { Button } from "@/components/ui/button";
import { creators } from "@/data/home";
import { getInitials } from "@/lib/format";

export default function FeaturedCreators() {
  return (
    <section id="creators" className="py-[72px]">
      <div className="mx-auto w-[min(1240px,100%-40px)]">
        <SectionHead
          eyebrow="Featured Creators"
          title="Sellers buyers trust"
          text="Approved sellers with verified profiles and consistently high-rated products."
        >
          <Button asChild variant="ghost">
            <Link href="/become-a-seller">Become a seller →</Link>
          </Button>
        </SectionHead>

        <div className="grid gap-[22px] sm:grid-cols-2 lg:grid-cols-4">
          {creators.map((creator) => (
            <article
              key={creator.name}
              className="rounded-[18px] border border-border bg-surface p-[26px_20px] text-center"
            >
              <span
                style={{ background: creator.color }}
                className="mx-auto mb-3.5 grid h-[72px] w-[72px] place-items-center rounded-full border-[3px] border-lime text-2xl font-extrabold text-white"
              >
                {getInitials(creator.name)}
              </span>
              <b className="block text-[17px]">{creator.name}</b>
              <span className="mb-3.5 mt-[3px] block text-[13px] font-semibold text-muted">{creator.role}</span>
              <div className="flex justify-center gap-[22px] border-t border-border pt-3.5">
                <div>
                  <b className="block text-base">{creator.products}</b>
                  <span className="text-xs font-semibold text-muted">Products</span>
                </div>
                <div>
                  <b className="block text-base">{creator.salesLabel}</b>
                  <span className="text-xs font-semibold text-muted">Sales</span>
                </div>
                <div>
                  <b className="block text-base">★ {creator.rating}</b>
                  <span className="text-xs font-semibold text-muted">Rating</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
