import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ProductCard, type ProductCardData } from "@/components/site/ProductCard";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop all products — Velora" },
      { name: "description", content: "Browse the full Velora catalog: electronics, fashion, home and beauty." },
    ],
  }),
  component: ShopPage,
});

const CATS = ["All", "Electronics", "Fashion", "Home & Living", "Beauty", "Sports"];

function ShopPage() {
  const [cat, setCat] = useState<string>("All");
  const { data: products, isLoading } = useQuery({
    queryKey: ["products", cat],
    queryFn: async (): Promise<ProductCardData[]> => {
      let q = supabase.from("products").select("id, name, price, old_price, image_url, rating, reviews, category").order("created_at", { ascending: false });
      if (cat !== "All") q = q.eq("category", cat);
      const { data, error } = await q;
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold">Shop the catalog</h1>
            <p className="mt-1 text-sm text-muted-foreground">{products?.length ?? 0} products in {cat.toLowerCase()}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {CATS.map((c) => (
              <button key={c} onClick={() => setCat(c)}
                className={`h-9 px-4 rounded-full text-sm font-medium transition ${cat === c ? "bg-gradient-primary text-primary-foreground shadow-glow" : "bg-secondary text-foreground hover:bg-secondary/70"}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-[3/4] rounded-2xl bg-secondary animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products?.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
