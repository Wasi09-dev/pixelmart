// Centered card used by the Login and Register pages (full-page version
// of the auth modal in the design).


export default function AuthCard({ title, subtitle, children }) {
  return (
    <main className="mx-auto flex w-[min(1240px,100%-40px)] justify-center px-0 py-[72px]">
      <div className="w-full max-w-[460px] rounded-[22px] border border-border bg-surface p-8 shadow-card">
        <h1 className="text-center text-[26px] font-extrabold tracking-[-0.02em]">{title}</h1>
        <p className="mb-6 mt-2 text-center text-[15px] text-muted">{subtitle}</p>
        {children}
      </div>
    </main>
  );
}
