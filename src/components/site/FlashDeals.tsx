import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ProductCard, type ProductCardData } from "@/components/site/ProductCard";
import { supabase } from "@/integrations/supabase/client";

function Countdown({ d, h, m, s }: { d: string; h: string; m: string; s: string }) {
  return (
    <div className="flex items-center gap-1.5 text-xs">
      <span className="text-muted-foreground mr-1">Ends in</span>
      {[{ v: d, l: "Days" }, { v: h, l: "Hrs" }, { v: m, l: "Mins" }, { v: s, l: "Secs" }].map(({ v, l }) => (
        <div key={l} className="bg-foreground text-background rounded-md px-2 py-1 text-center min-w-10">
          <div className="font-bold text-sm leading-none">{v}</div>
          <div className="text-[9px] opacity-80 mt-0.5">{l}</div>
        </div>
      ))}
    </div>
  );
}

export function FlashDeals() {
  const { data: products } = useQuery({
    queryKey: ["featured-products"],
    queryFn: async (): Promise<ProductCardData[]> => {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, price, old_price, image_url, rating, reviews, category")
        .eq("featured", true).limit(5);
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div className="flex items-center gap-4 flex-wrap">
          <h2 className="text-2xl sm:text-3xl font-bold">⚡ Flash Deals</h2>
          <Countdown d="02" h="14" m="36" s="08" />
        </div>
        <Link to="/shop" className="text-sm text-accent hover:underline">View All Deals</Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {products?.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
    </section>
  );
}
