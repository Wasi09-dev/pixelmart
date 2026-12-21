// Explore page content: filter sidebar + search/sort + product grid + pagination.
// Every search/filter/sort/page change is sent to the server API (lib/api.js);
// this component only holds the filter state and renders the results.
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import ProductCard from "@/components/home/ProductCard";
import SectionHead from "@/components/home/SectionHead";
import { Button } from "@/components/ui/button";
import { getProductMeta, getProducts } from "@/lib/api";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 6;
const fallbackCategories = ["Website Templates", "UI Kits", "Graphics", "E-books", "Presentations", "Source Code"];
const fallbackFileTypes = ["ZIP", "Figma", "PDF", "PNG", "PPTX"];
const ratingOptions = [
  { value: "0", label: "Any rating" },
  { value: "4.5", label: "4.5 & above" },
  { value: "4.8", label: "4.8 & above" },
];

export default function ExploreProducts() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Initial state comes from the URL (hero search and category cards link here)
  const [queryInput, setQueryInput] = useState(searchParams.get("q") || "");
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [categories, setCategories] = useState(() => {
    const c = searchParams.get("category");
    return c ? [c] : [];
  });
  const [fileTypes, setFileTypes] = useState([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [rating, setRating] = useState("0");
  const [sort, setSort] = useState("popular");
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [meta, setMeta] = useState({ categories: fallbackCategories, fileTypes: fallbackFileTypes });
  const sectionRef = useRef(null); // design scrolls back to the explore section on page change

  // Filter lists (categories + file types) come from the real products
  useEffect(() => {
    getProductMeta()
      .then((data) => {
        setMeta({
          categories: data.categories?.length ? data.categories : fallbackCategories,
          fileTypes: data.fileTypes?.length ? data.fileTypes : fallbackFileTypes,
        });
      })
      .catch(() => {});
  }, []);

  // Debounce the search box so we don't call the API on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(queryInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [queryInput]);

  // Fetch from the server whenever any filter changes, and keep the URL in sync
  useEffect(() => {
    let cancelled = false;

    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (categories.length) params.set("category", categories.join(","));
    if (fileTypes.length) params.set("fileType", fileTypes.join(","));
    if (minPrice) params.set("min", minPrice);
    if (maxPrice) params.set("max", maxPrice);
    if (rating !== "0") params.set("rating", rating);
    if (sort !== "popular") params.set("sort", sort);
    if (page > 1) params.set("page", String(page));
    const url = params.toString() ? `/explore?${params.toString()}` : "/explore";
    router.replace(url, { scroll: false });

    setLoading(true);
    getProducts({
      q: query,
      category: categories,
      fileType: fileTypes,
      min: minPrice,
      max: maxPrice,
      rating: rating !== "0" ? rating : "",
      sort,
      page,
      limit: PAGE_SIZE,
    })
      .then((data) => {
        if (cancelled) return;
        setProducts(data.products);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setFailed(false);
        if (page > data.totalPages && data.total > 0) setPage(data.totalPages);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, categories, fileTypes, minPrice, maxPrice, rating, sort, page]);

  function toggleIn(list, value, setList) {
    setList(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
    setPage(1);
  }

  function clearFilters() {
    setQueryInput("");
    setQuery("");
    setCategories([]);
    setFileTypes([]);
    setMinPrice("");
    setMaxPrice("");
    setRating("0");
    setSort("popular");
    setPage(1);
  }

  function handlePageChange(nextPage) {
    setPage(nextPage);
    sectionRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  const inputClass =
    "w-full rounded-[11px] border border-border bg-surface px-[13px] py-[10px] outline-none focus:border-primary";

  return (
    <section ref={sectionRef} className="border-y border-border bg-surface py-[72px]">
      <div className="mx-auto w-[min(1240px,100%-40px)]">
        <SectionHead
          eyebrow="Explore Products"
          title="Find your next asset"
          text="Search by name, creator or tag. Filter by category, price, rating and file type."
        />

        <div className="grid items-start gap-[26px] lg:grid-cols-[262px_1fr]">
          {/* Filters sidebar */}
          <aside className="rounded-[18px] border border-border bg-surface p-[22px] lg:sticky lg:top-[88px]" aria-label="Filters">
            <h3 className="mb-4 text-xl font-extrabold">Filters</h3>

            <div className="border-t border-border py-4 first:border-t-0 first:pt-0">
              <div className="mb-[11px] text-[13px] font-extrabold uppercase tracking-[0.05em] text-muted">Category</div>
              {meta.categories.map((category) => (
                <label key={category} className="flex min-h-9 cursor-pointer items-center gap-[9px] py-1.5 text-[15px] font-semibold">
                  <input
                    type="checkbox"
                    checked={categories.includes(category)}
                    onChange={() => toggleIn(categories, category, setCategories)}
                    className="h-[18px] w-[18px] accent-primary"
                  />
                  {category}
                </label>
              ))}
            </div>

            <div className="border-t border-border py-4">
              <div className="mb-[11px] text-[13px] font-extrabold uppercase tracking-[0.05em] text-muted">Price range ($)</div>
              <div className="flex items-center gap-[9px]">
                <input type="number" min="0" value={minPrice} onChange={(e) => { setMinPrice(e.target.value); setPage(1); }} placeholder="Min" aria-label="Minimum price" className={inputClass} />
                <span className="text-muted">–</span>
                <input type="number" min="0" value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }} placeholder="Max" aria-label="Maximum price" className={inputClass} />
              </div>
            </div>

            <div className="border-t border-border py-4">
              <div className="mb-[11px] text-[13px] font-extrabold uppercase tracking-[0.05em] text-muted">Minimum rating</div>
              {ratingOptions.map((option) => (
                <label key={option.value} className="flex min-h-9 cursor-pointer items-center gap-[9px] py-1.5 text-[15px] font-semibold">
                  <input type="radio" name="rating" value={option.value} checked={rating === option.value} onChange={() => { setRating(option.value); setPage(1); }} className="h-[18px] w-[18px] accent-primary" />
                  {option.label}
                </label>
              ))}
            </div>

            <div className="border-t border-border py-4">
              <div className="mb-[11px] text-[13px] font-extrabold uppercase tracking-[0.05em] text-muted">File type</div>
              {meta.fileTypes.map((fileType) => (
                <label key={fileType} className="flex min-h-9 cursor-pointer items-center gap-[9px] py-1.5 text-[15px] font-semibold">
                  <input type="checkbox" checked={fileTypes.includes(fileType)} onChange={() => toggleIn(fileTypes, fileType, setFileTypes)} className="h-[18px] w-[18px] accent-primary" />
                  {fileType}
                </label>
              ))}
            </div>

            <Button variant="ghost" className="w-full" onClick={clearFilters}>
              Clear all filters
            </Button>
          </aside>

          {/* Results */}
          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap gap-3">
              <div className="relative min-w-[220px] flex-1">
                <Search className="absolute left-[13px] top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
                <input type="search" value={queryInput} onChange={(e) => setQueryInput(e.target.value)} placeholder="Search by name, creator or tag…" aria-label="Search products" className={`${inputClass} pl-10`} />
              </div>
              <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} aria-label="Sort products" className="w-auto rounded-[11px] border border-border bg-surface px-[13px] py-[10px] outline-none focus:border-primary">
                <option value="popular">Best selling</option>
                <option value="recent">Recently added</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
              </select>
            </div>

            <div className="mb-4 font-semibold text-muted">
              {total} product{total === 1 ? "" : "s"} found{query ? ` for "${query}"` : ""} · page {page} of {totalPages}
            </div>

            {failed ? (
              <div className="rounded-[18px] border-[1.5px] border-dashed border-border bg-surface px-6 py-14 text-center">
                <h3 className="mb-2 text-xl font-extrabold">Could not load products</h3>
                <p className="text-muted">Please start the server (`npm run dev:server`) and refresh.</p>
              </div>
            ) : loading ? (
              <p className="py-10 text-muted">Loading products…</p>
            ) : products.length === 0 ? (
              <div className="rounded-[18px] border-[1.5px] border-dashed border-border bg-surface px-6 py-14 text-center">
                <h3 className="mb-2 text-xl font-extrabold">No products match</h3>
                <p className="mb-4 text-muted">Try a different keyword or clear the filters.</p>
                <Button onClick={clearFilters}>Clear filters</Button>
              </div>
            ) : (
              <div className="grid gap-[22px] sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="mt-[30px] flex flex-wrap justify-center gap-2">
                <button type="button" disabled={page === 1} onClick={() => handlePageChange(page - 1)} className="h-[42px] min-w-[42px] rounded-[11px] border border-border bg-surface px-[13px] font-bold disabled:opacity-45">
                  ← Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => handlePageChange(pageNumber)}
                    className={cn("h-[42px] min-w-[42px] rounded-[11px] border border-border bg-surface px-[13px] font-bold", pageNumber === page && "border-primary bg-primary text-white")}
                  >
                    {pageNumber}
                  </button>
                ))}
                <button type="button" disabled={page === totalPages} onClick={() => handlePageChange(page + 1)} className="h-[42px] min-w-[42px] rounded-[11px] border border-border bg-surface px-[13px] font-bold disabled:opacity-45">
                  Next →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
