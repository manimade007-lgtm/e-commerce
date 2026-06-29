import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { supabase } from "@/integrations/supabase/client";
import { fmt, useCart } from "@/lib/cart";
import { Star, ShoppingCart, Minus, Plus, Truck, Shield, RefreshCw } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/products/$id")({
  head: () => ({ meta: [{ title: "Product — Velora" }] }),
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const [qty, setQty] = useState(1);

  const { data: p, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        {isLoading ? (
          <div className="grid lg:grid-cols-2 gap-10">
            <div className="aspect-square rounded-3xl bg-secondary animate-pulse" />
            <div className="space-y-4"><div className="h-8 w-2/3 bg-secondary rounded animate-pulse"/><div className="h-6 w-1/3 bg-secondary rounded animate-pulse"/></div>
          </div>
        ) : !p ? (
          <div className="text-center py-24">
            <h1 className="text-2xl font-semibold">Product not found</h1>
            <Link to="/shop" className="mt-4 inline-block text-accent hover:underline">Back to shop</Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-10">
            <div className="rounded-3xl overflow-hidden bg-secondary aspect-square">
              {p.image_url && <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" />}
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-muted-foreground">{p.category}</span>
              <h1 className="mt-2 text-3xl sm:text-4xl font-bold">{p.name}</h1>
              <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <Star className="h-4 w-4 fill-warning text-warning" />
                {p.rating} · {p.reviews} reviews · {p.stock > 0 ? <span className="text-success">In stock</span> : <span className="text-destructive">Out of stock</span>}
              </div>
              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-3xl font-bold text-accent">{fmt(Number(p.price))}</span>
                {p.old_price && <span className="text-lg text-muted-foreground line-through">{fmt(Number(p.old_price))}</span>}
              </div>
              <p className="mt-5 text-muted-foreground leading-relaxed">{p.description}</p>

              <div className="mt-6 flex items-center gap-4">
                <div className="flex items-center rounded-full border border-input h-11 px-2">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-7 w-7 grid place-items-center"><Minus className="h-4 w-4" /></button>
                  <span className="w-10 text-center font-medium">{qty}</span>
                  <button onClick={() => setQty((q) => Math.min(p.stock, q + 1))} className="h-7 w-7 grid place-items-center"><Plus className="h-4 w-4" /></button>
                </div>
                <button
                  disabled={p.stock === 0}
                  onClick={() => { add({ id: p.id, name: p.name, price: Number(p.price), image_url: p.image_url }, qty); toast.success(`${qty} × ${p.name} added`); }}
                  className="flex-1 h-11 rounded-full bg-gradient-primary text-primary-foreground font-medium shadow-glow flex items-center justify-center gap-2 disabled:opacity-60">
                  <ShoppingCart className="h-4 w-4" /> Add to cart
                </button>
                <button
                  disabled={p.stock === 0}
                  onClick={() => { add({ id: p.id, name: p.name, price: Number(p.price), image_url: p.image_url }, qty); navigate({ to: "/checkout" }); }}
                  className="hidden sm:block h-11 px-5 rounded-full border border-input font-medium hover:bg-secondary">
                  Buy now
                </button>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4 text-xs">
                <div className="flex items-center gap-2 text-muted-foreground"><Truck className="h-4 w-4 text-accent"/> Free shipping over $50</div>
                <div className="flex items-center gap-2 text-muted-foreground"><RefreshCw className="h-4 w-4 text-accent"/> 30-day returns</div>
                <div className="flex items-center gap-2 text-muted-foreground"><Shield className="h-4 w-4 text-accent"/> 2-year warranty</div>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
