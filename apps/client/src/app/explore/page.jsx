// Explore page (/explore) - server-side search/filter/sort/pagination.
import { Suspense } from "react";
import ExploreProducts from "@/components/explore/ExploreProducts";

export default function ExplorePage() {
  return (
    <main>
      <Suspense fallback={<p className="mx-auto w-[min(1240px,100%-40px)] py-[72px] text-muted">Loading…</p>}>
        <ExploreProducts />
      </Suspense>
    </main>
  );
}
