// "How It Works" section: 3 dark steps from the design.
import SectionHead from "./SectionHead";

const steps = [
  {
    number: "01",
    title: "Discover",
    text: "Search by name, creator or tag. Filter by category, price, rating and file type — or ask the AI recommender.",
  },
  {
    number: "02",
    title: "Pay securely",
    text: "Create a free buyer account, add to cart and check out. The backend verifies every payment before unlocking files.",
  },
  {
    number: "03",
    title: "Download & build",
    text: "Get your files instantly from My Purchases, use them in your project, and leave a review for the creator.",
  },
];

export default function HowItWorks() {
  return (
    <section className="pb-[72px]">
      <div className="mx-auto w-[min(1240px,100%-40px)]">
        <SectionHead eyebrow="How It Works" title="From click to download" />

        <div className="grid gap-[22px] md:grid-cols-3">
          {steps.map((step) => (
            <article
              key={step.number}
              className="relative overflow-hidden rounded-[18px] bg-hero p-[30px] text-[#eef0ff]"
            >
              <div className="font-mono text-[52px] font-semibold leading-none text-transparent [-webkit-text-stroke:1.5px_rgba(200,240,74,0.65)]">
                {step.number}
              </div>
              <h3 className="mb-2 mt-4 text-xl font-extrabold">{step.title}</h3>
              <p className="m-0 text-[#aeb3cb]">{step.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
