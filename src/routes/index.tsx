import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Hero } from "@/components/site/Hero";
import { FeatureStrip } from "@/components/site/FeatureStrip";
import { Categories } from "@/components/site/Categories";
import { FlashDeals } from "@/components/site/FlashDeals";
import { Promo } from "@/components/site/Promo";
import { Reviews } from "@/components/site/Reviews";
import { Newsletter } from "@/components/site/Newsletter";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Velora — Premium Shopping Experience" },
      { name: "description", content: "Discover curated electronics, fashion and lifestyle products with free shipping over $50 and a 30-day return policy." },
      { property: "og:title", content: "Velora — Premium Shopping Experience" },
      { property: "og:description", content: "Curated drops, flash deals and free shipping over $50." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-12">
        <Hero />
        <FeatureStrip />
        <Categories />
        <FlashDeals />
        <Promo />
        <Reviews />
        <Newsletter />
      </main>
      <Footer />
    </div>
  );
}
