import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { fmt, useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Velora" }] }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: profile?.full_name ?? "",
    address: "", city: "", zip: "", country: "United States",
  });
  const shipping = subtotal > 50 || subtotal === 0 ? 0 : 9.99;
  const total = subtotal + shipping;

  const onPlace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || items.length === 0) return;
    setSubmitting(true);
    try {
      const { data: order, error } = await supabase.from("orders").insert({
        user_id: user.id, total, status: "paid",
        shipping_name: form.name, shipping_address: form.address,
        shipping_city: form.city, shipping_zip: form.zip, shipping_country: form.country,
      }).select("id").single();
      if (error) throw error;

      const { error: itemsErr } = await supabase.from("order_items").insert(
        items.map((i) => ({ order_id: order.id, product_id: i.id, product_name: i.name, price: i.price, quantity: i.quantity }))
      );
      if (itemsErr) throw itemsErr;

      clear();
      toast.success("Order placed!");
      navigate({ to: "/orders" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not place order");
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="mx-auto max-w-3xl px-6 py-20 text-center">
          <h1 className="text-2xl font-bold">Your cart is empty</h1>
          <Link to="/shop" className="mt-4 inline-block text-accent hover:underline">Browse products</Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-bold mb-6">Checkout</h1>
        <form onSubmit={onPlace} className="grid lg:grid-cols-[1fr_400px] gap-8">
          <div className="space-y-6">
            <section className="rounded-2xl bg-card border border-border p-6">
              <h2 className="font-bold mb-4">Shipping address</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {(["name","address","city","zip","country"] as const).map((f) => (
                  <div key={f} className={f === "address" ? "sm:col-span-2" : ""}>
                    <label className="text-sm font-medium capitalize">{f}</label>
                    <input required value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                      className="mt-1.5 w-full h-11 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-ring/30" />
                  </div>
                ))}
              </div>
            </section>
            <section className="rounded-2xl bg-card border border-border p-6">
              <h2 className="font-bold mb-2">Payment</h2>
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success" /> Demo checkout — no real payment will be charged.
              </p>
            </section>
          </div>

          <aside className="h-fit rounded-2xl bg-card border border-border p-6 sticky top-24">
            <h2 className="font-bold">Order summary</h2>
            <ul className="mt-4 space-y-3 text-sm max-h-64 overflow-auto">
              {items.map((i) => (
                <li key={i.id} className="flex justify-between gap-3">
                  <span className="line-clamp-1">{i.name} × {i.quantity}</span>
                  <span className="font-medium shrink-0">{fmt(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 pt-4 border-t border-border space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{fmt(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd>{shipping === 0 ? <span className="text-success">Free</span> : fmt(shipping)}</dd></div>
              <div className="flex justify-between font-bold text-base pt-2 border-t border-border"><dt>Total</dt><dd className="text-accent">{fmt(total)}</dd></div>
            </dl>
            <button disabled={submitting} type="submit" className="mt-5 w-full h-11 rounded-full bg-gradient-primary text-primary-foreground font-medium shadow-glow disabled:opacity-60">
              {submitting ? "Placing order..." : `Place order · ${fmt(total)}`}
            </button>
          </aside>
        </form>
      </main>
      <Footer />
    </div>
  );
}
