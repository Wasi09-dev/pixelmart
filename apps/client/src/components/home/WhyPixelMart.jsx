// "Why PixelMart" section: 4 benefit cards from the design.
import { Check, Download, ShieldCheck, Wallet } from "lucide-react";
import SectionHead from "./SectionHead";

const benefits = [
  {
    icon: ShieldCheck,
    color: "var(--primary)",
    title: "Secure purchases",
    text: "Every payment is verified before your files unlock. Files stay private until you pay.",
  },
  {
    icon: Download,
    color: "var(--coral)",
    title: "Instant downloads",
    text: "Your download unlocks the moment payment is verified — no waiting, no manual delivery from the seller.",
  },
  {
    icon: Wallet,
    color: "var(--green)",
    title: "Creator-friendly",
    text: "Sellers keep 90% of every sale. PixelMart takes a transparent 10% commission, shown clearly in the earnings dashboard.",
  },
  {
    icon: Check,
    color: "var(--blue)",
    title: "Reviewed quality",
    text: "Every product is approved by an admin before it goes live, with file type, size and previews shown upfront.",
  },
];

export default function WhyPixelMart() {
  return (
    <section className="pb-[72px]">
      <div className="mx-auto w-[min(1240px,100%-40px)]">
        <SectionHead eyebrow="Why PixelMart" title="Built for buyers & creators" />

        <div className="grid gap-[22px] sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((item) => (
            <article key={item.title} className="rounded-[18px] border border-border bg-surface p-[26px]">
              <span
                style={{ background: item.color }}
                className="mb-4 grid h-11 w-11 place-items-center rounded-xl text-white"
              >
                <item.icon className="h-[22px] w-[22px]" />
              </span>
              <h3 className="text-xl font-extrabold">{item.title}</h3>
              <p className="mt-2 text-[15px] text-muted">{item.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
