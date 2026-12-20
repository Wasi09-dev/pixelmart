// "Your design skills deserve an income" banner.
// The application form lives on the /become-a-seller page (later step).
import Link from "next/link";
import { Button } from "@/components/ui/button";

const commissionItems = [
  { value: "90%", label: "You keep per sale" },
  { value: "10%", label: "Platform commission" },
  { value: "$0", label: "Store opening fee" },
];

export default function SellerCta() {
  return (
    <section className="pb-[72px]">
      <div className="mx-auto w-[min(1240px,100%-40px)]">
        <div className="grid items-center gap-11 overflow-hidden rounded-[26px] bg-[linear-gradient(120deg,var(--primary),#7a3df0_55%,#b03df0)] p-[52px] text-white max-lg:p-[38px_28px] max-sm:p-8">
          <div>
            <span className="eyebrow !text-lime">Become a Seller</span>
            <h2 className="text-[clamp(28px,4vw,42px)] font-extrabold leading-[1.12] tracking-[-0.02em] text-white">
              Your design skills deserve an income
            </h2>
            <p className="mt-4 max-w-[520px] text-[#e3dcff]">
              Open a store, upload templates, UI kits, graphics or e-books, and sell to buyers everywhere. An admin
              reviews your application — once approved, your role becomes Seller automatically.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {commissionItems.map((item) => (
                <div key={item.label} className="rounded-[14px] border border-white/20 bg-white/15 px-[18px] py-[13px]">
                  <b className="block text-[21px]">{item.value}</b>
                  <span className="text-[13px] font-semibold text-[#e3dcff]">{item.label}</span>
                </div>
              ))}
            </div>
            <Button asChild variant="lime" className="mt-7">
              <Link href="/become-a-seller">Apply to become a seller →</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
