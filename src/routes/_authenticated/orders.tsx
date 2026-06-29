import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { supabase } from "@/integrations/supabase/client";
import { fmt } from "@/lib/cart";
import { Package } from "lucide-react";

export const Route = createFileRoute("/_authenticated/orders")({
  head: () => ({ meta: [{ title: "My orders — Velora" }] }),
  component: OrdersPage,
});

function OrdersPage() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ["my-orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("id, total, status, created_at, shipping_city, shipping_country, order_items(product_name, quantity, price)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-bold mb-6">My orders</h1>
        {isLoading ? <div className="h-40 rounded-2xl bg-secondary animate-pulse" /> :
          !orders || orders.length === 0 ? (
            <div className="text-center py-20 rounded-3xl bg-card border border-border">
              <Package className="mx-auto h-12 w-12 text-muted-foreground" />
              <h2 className="mt-4 text-xl font-semibold">No orders yet</h2>
              <Link to="/shop" className="mt-4 inline-block text-accent hover:underline">Browse products</Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {orders.map((o) => (
                <li key={o.id} className="rounded-2xl bg-card border border-border p-5">
                  <div className="flex flex-wrap justify-between gap-3 items-start">
                    <div>
                      <div className="text-xs text-muted-foreground">Order #{o.id.slice(0, 8)}</div>
                      <div className="text-sm font-medium mt-0.5">{new Date(o.created_at).toLocaleDateString()} · {o.shipping_city}, {o.shipping_country}</div>
                    </div>
                    <div className="text-right">
                      <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-success/10 text-success capitalize">{o.status}</span>
                      <div className="font-bold text-accent mt-1">{fmt(Number(o.total))}</div>
                    </div>
                  </div>
                  <ul className="mt-3 pt-3 border-t border-border text-sm space-y-1">
                    {o.order_items?.map((it, idx) => (
                      <li key={idx} className="flex justify-between text-muted-foreground">
                        <span>{it.product_name} × {it.quantity}</span>
                        <span>{fmt(Number(it.price) * it.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
      </main>
      <Footer />
    </div>
  );
}
