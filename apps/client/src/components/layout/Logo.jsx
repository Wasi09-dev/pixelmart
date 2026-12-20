// PixelMart logo: 4 small squares + name. Colors match the design.
import Link from "next/link";

export default function Logo({ darkText = false }) {
  return (
    <Link href="/" className="flex items-center gap-[11px] text-[21px] font-extrabold tracking-[-0.02em]">
      <span className="grid h-[34px] w-[34px] flex-none grid-cols-2 gap-[3px]" aria-hidden="true">
        <i className="rounded-[4px] bg-primary" />
        <i className="rounded-[4px] bg-lime" />
        <i className="rounded-[4px] bg-coral" />
        <i className={`rounded-[4px] ${darkText ? "bg-white" : "bg-[#141527] dark:bg-[#f2f3fa]"}`} />
      </span>
      <span>
        Pixel<span className="text-primary">Mart</span>
      </span>
    </Link>
  );
}
