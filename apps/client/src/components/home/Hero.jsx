// Hero section (dark). Typing shows live product suggestions (server search
// via lib/api.js, same query as Explore); Search/Enter goes to /explore?q=...
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, ShieldCheck, Zap } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import ProductMock from "./ProductMock";
import { getProducts } from "@/lib/api";
import { formatMoney, getFinalPrice } from "@/lib/format";

const heroTags = [
  { label: "Dashboard UI", tag: "dashboard" },
  { label: "Landing page", tag: "landing" },
  { label: "Figma kit", tag: "figma" },
  { label: "E-book", tag: "ebook" },
  { label: "Icon pack", tag: "icons" },
];

const heroStats = [
  { value: "12,400+", label: "Digital products" },
  { value: "3,180", label: "Verified creators" },
  { value: "4.9 / 5", label: "Buyer rating" },
  { value: "90%", label: "Seller earnings" },
];

export default function Hero() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef(null);

  // Live suggestions: same server-side search as the Explore page (lib/api.js)
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setSuggestions([]);
      setSearching(false);
      return;
    }
    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(() => {
      getProducts({ q, limit: 6 })
        .then((data) => {
          if (cancelled) return;
          setSuggestions(data.products);
        })
        .catch(() => {
          if (!cancelled) setSuggestions([]);
        })
        .finally(() => {
          if (!cancelled) setSearching(false);
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  // Close the suggestion list on outside click or Escape
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) setShowSuggestions(false);
    }
    function handleEscape(event) {
      if (event.key === "Escape") setShowSuggestions(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    setShowSuggestions(false);
    const q = query.trim();
    router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
  }

  return (
    <section className="relative overflow-hidden bg-hero text-[#f4f5ff]">
      {/* soft purple / coral glow, same as design */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(560px 320px at 88% 8%, rgba(90,61,240,.45), transparent 65%), radial-gradient(480px 300px at 4% 96%, rgba(255,90,54,.28), transparent 65%)",
        }}
      />
      <div className="relative mx-auto grid w-[min(1240px,100%-40px)] items-center gap-14 py-[76px] pb-[84px] lg:grid-cols-[1.05fr_0.95fr]">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <span className="eyebrow !text-lime">Digital Product Marketplace</span>
          <h1 className="text-[clamp(40px,6vw,68px)] font-extrabold leading-[1.12] tracking-[-0.02em]">
            Buy pixels.
            <br />
            Sell <span className="text-lime">creativity.</span>
            <br />
            Download <span className="text-[#ff8a6b]">instantly.</span>
          </h1>
          <p className="mb-[30px] mt-5 max-w-[540px] text-lg text-[#b9bdd4]">
            Website templates, UI kits, graphics, e-books and source code — made by independent creators, approved
            by PixelMart, ready to download in seconds.
          </p>

          <div ref={searchRef} className="relative max-w-[580px]">
            <form onSubmit={handleSearch} className="flex gap-1.5 rounded-2xl bg-white p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.35)]">
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                type="search"
                placeholder="Search templates, UI kits, creators…"
                aria-label="Search products"
                className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-base text-[#11131f] outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-[11px] text-[15px] font-bold text-white hover:bg-primary-dark"
              >
                <Search className="h-[18px] w-[18px]" /> Search
              </button>
            </form>

            {showSuggestions && query.trim().length >= 2 && (
              <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl bg-white text-[#11131f] shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
                {searching ? (
                  <p className="px-5 py-4 text-sm font-semibold text-muted">Searching…</p>
                ) : suggestions.length === 0 ? (
                  <p className="px-5 py-4 text-sm font-semibold text-muted">No products found for “{query.trim()}”</p>
                ) : (
                  <>
                    <ul className="max-h-[256px] overflow-y-auto py-2">
                      {suggestions.map((product) => (
                        <li key={product.id}>
                          <Link
                            href={`/products/${product.id}`}
                            onClick={() => setShowSuggestions(false)}
                            className="flex items-center gap-3 px-4 py-2.5 hover:bg-surface2"
                          >
                            <span className="relative aspect-[16/10] w-[72px] flex-none overflow-hidden rounded-lg bg-surface2">
                              {product.thumbnail ? (
                                <img src={product.thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                              ) : (
                                <ProductMock type={product.mock} colorA={product.colorA} colorB={product.colorB} />
                              )}
                            </span>
                            <span className="min-w-0 flex-1">
                              <b className="block truncate text-[15px]">{product.name}</b>
                              <span className="block truncate text-[13px] font-semibold text-muted">
                                {product.category} · by {product.seller}
                              </span>
                            </span>
                            <strong className="flex-none text-[15px]">
                              {formatMoney(getFinalPrice(product))}
                              {product.discountPrice > 0 && <s className="ml-1 text-xs font-semibold text-muted">{formatMoney(product.price)}</s>}
                            </strong>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={`/explore?q=${encodeURIComponent(query.trim())}`}
                      onClick={() => setShowSuggestions(false)}
                      className="block border-t border-border px-5 py-3 text-center text-sm font-bold text-primary hover:bg-surface2"
                    >
                      See all results for “{query.trim()}” →
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {heroTags.map((item) => (
              <Link
                key={item.tag}
                href={`/explore?q=${item.tag}`}
                className="rounded-full border border-white/20 bg-white/10 px-3.5 py-[7px] text-[13px] font-semibold text-[#dfe2f2] hover:bg-white/20"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="mt-[42px] flex flex-wrap gap-[38px]">
            {heroStats.map((stat) => (
              <div key={stat.label}>
                <b className="block text-[26px]">{stat.value}</b>
                <span className="text-[13px] font-semibold text-[#9aa0bd]">{stat.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Collage of sample product cards (floating animation below) */}
        <div className="relative hidden min-h-[480px] lg:block" aria-hidden="true">
          <motion.div
            className="absolute -left-1.5 bottom-[120px] grid grid-cols-6 gap-[5px]"
            animate={reduceMotion ? undefined : { opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          >
            {Array.from({ length: 18 }).map((_, i) => (
              <i
                key={i}
                className={`h-3.5 w-3.5 rounded-[3px] ${
                  i % 5 === 0 ? "bg-lime" : i % 5 === 2 ? "bg-coral" : i % 5 === 4 ? "bg-primary" : "bg-white/10"
                }`}
              />
            ))}
          </motion.div>

          <motion.div
            className="absolute right-[18px] top-0 z-[4]"
            initial={reduceMotion ? false : { opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55, ease: "easeOut" }}
          >
            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="flex items-center gap-[11px] rounded-[14px] border border-white/15 bg-[#1d1f38] px-[15px] py-[11px] shadow-[0_18px_40px_rgba(0,0,0,0.4)]"
            >
              <Zap className="h-5 w-5 text-lime" />
              <div>
                <b className="block text-sm leading-[1.25]">Instant download</b>
                <small className="text-xs text-[#a6abc0]">Right after payment</small>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            className="absolute left-0 top-2 z-[2] w-[300px]"
            initial={reduceMotion ? false : { opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
          >
            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="-rotate-3 overflow-hidden rounded-[18px] bg-white text-[#11131f] shadow-[0_30px_70px_rgba(0,0,0,0.45)]"
            >
              <div className="relative h-[150px]">
                <ProductMock type="dashboard" colorA="#5a3df0" colorB="#1b6bff" />
              </div>
              <div className="px-4 py-3.5">
                <b className="block text-[15px]">Nova Admin Dashboard</b>
                <small className="font-semibold text-[#6a7085]">UI Kit · $49 · ★ 4.9</small>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            className="absolute right-0 top-[88px] w-[270px]"
            initial={reduceMotion ? false : { opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
          >
            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -12, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
              className="rotate-3 overflow-hidden rounded-[18px] bg-white text-[#11131f] shadow-[0_30px_70px_rgba(0,0,0,0.45)]"
            >
              <div className="relative h-[150px]">
                <ProductMock type="icons" colorA="#ff5a36" colorB="#f5a400" />
              </div>
              <div className="px-4 py-3.5">
                <b className="block text-[15px]">Pixel Icon Pack</b>
                <small className="font-semibold text-[#6a7085]">Graphics · $19 · ★ 4.8</small>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            className="absolute bottom-0 left-[18px] z-[3] w-[250px]"
            initial={reduceMotion ? false : { opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45, ease: "easeOut" }}
          >
            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 1.1 }}
              className="rotate-2 overflow-hidden rounded-[18px] bg-white text-[#11131f] shadow-[0_30px_70px_rgba(0,0,0,0.45)]"
            >
              <div className="relative h-[150px]">
                <ProductMock type="ebook" colorA="#00a878" colorB="#5a3df0" />
              </div>
              <div className="px-4 py-3.5">
                <b className="block text-[15px]">Design Systems Guide</b>
                <small className="font-semibold text-[#6a7085]">E-book · $29 · ★ 5.0</small>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            className="absolute bottom-14 right-2 z-[4]"
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7, ease: "easeOut" }}
          >
            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
              className="flex items-center gap-[11px] rounded-[14px] border border-white/15 bg-[#1d1f38] px-[15px] py-[11px] shadow-[0_18px_40px_rgba(0,0,0,0.4)]"
            >
              <ShieldCheck className="h-5 w-5 text-lime" />
              <div>
                <b className="block text-sm leading-[1.25]">Secure checkout</b>
                <small className="text-xs text-[#a6abc0]">Stripe / SSLCommerz</small>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
