// Category cards strip under the hero. Each card links to /explore with that category.
import Link from "next/link";
import { BookOpen, Code, Image as ImageIcon, Layout, Palette, Presentation } from "lucide-react";
import { categories } from "@/data/home";

const iconMap = {
  layout: Layout,
  palette: Palette,
  image: ImageIcon,
  book: BookOpen,
  present: Presentation,
  code: Code,
};

function CategoryIcon({ category }) {
  const Icon = iconMap[category.icon];
  return (
    <span
      style={{ background: category.color }}
      className="mb-3 grid h-11 w-11 place-items-center rounded-xl text-white"
    >
      <Icon className="h-[22px] w-[22px]" />
    </span>
  );
}

export default function CategoryStrip() {
  return (
    <div className="mx-auto w-[min(1240px,100%-40px)]">
      <div className="relative z-[5] -mt-10 grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-6">
        {categories.map((category) => (
          <Link
            key={category.name}
            href={`/explore?category=${encodeURIComponent(category.name)}`}
            className="rounded-2xl border border-border bg-surface p-5 text-left shadow-card-sm transition hover:-translate-y-[3px] hover:border-primary"
          >
            <CategoryIcon category={category} />
            <b className="block text-[15px]">{category.name}</b>
            <span className="text-[13px] font-semibold text-muted">{category.countLabel}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
