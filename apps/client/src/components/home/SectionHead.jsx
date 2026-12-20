// Shared heading for home sections: small eyebrow label + title + text.
// Right side can hold a button/link (children).


export default function SectionHead({ eyebrow, title, text, children }) {
  return (
    <div className="mb-[30px] flex flex-wrap items-end justify-between gap-6">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2 className="text-[clamp(28px,4vw,42px)] font-extrabold leading-[1.12] tracking-[-0.02em]">{title}</h2>
        {text && <p className="mt-2.5 max-w-[560px] text-muted">{text}</p>}
      </div>
      {children}
    </div>
  );
}
