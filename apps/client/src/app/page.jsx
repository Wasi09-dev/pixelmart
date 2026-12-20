// Home page: hero, categories, featured, trending, creators,
// why PixelMart, reviews, how it works, and the seller banner.
// Each section is its own component in src/components/home/.
import Hero from "@/components/home/Hero";
import CategoryStrip from "@/components/home/CategoryStrip";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import TrendingProducts from "@/components/home/TrendingProducts";
import FeaturedCreators from "@/components/home/FeaturedCreators";
import WhyPixelMart from "@/components/home/WhyPixelMart";
import Reviews from "@/components/home/Reviews";
import HowItWorks from "@/components/home/HowItWorks";
import SellerCta from "@/components/home/SellerCta";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <CategoryStrip />
      <FeaturedProducts />
      <TrendingProducts />
      <FeaturedCreators />
      <WhyPixelMart />
      <Reviews />
      <HowItWorks />
      <SellerCta />
    </main>
  );
}
