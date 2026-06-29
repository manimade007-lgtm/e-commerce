import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { fmt, useCart } from "@/lib/cart";
import { Trash2, Minus, Plus, ShoppingBag } from "lucide-react";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Your cart — Velora" }] }),
  component: CartPage,
});

function CartPage() {
  const { items, subtotal, setQty, remove } = useCart();
  const navigate = useNavigate();
  const shipping = subtotal > 50 || subtotal === 0 ? 0 : 9.99;
  const total = subtotal + shipping;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-bold mb-6">Your cart</h1>
        {items.length === 0 ? (
          <div className="text-center py-20 rounded-3xl bg-card border border-border">
            <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground" />
            <h2 className="mt-4 text-xl font-semibold">Your cart is empty</h2>
            <p className="mt-2 text-sm text-muted-foreground">Discover curated drops and flash deals.</p>
            <Link to="/shop" className="mt-6 inline-block h-11 px-6 rounded-full bg-gradient-primary text-primary-foreground font-medium leading-[44px] shadow-glow">Start shopping</Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_360px] gap-8">
            <div className="space-y-3">
              {items.map((i) => (
                <div key={i.id} className="flex gap-4 p-4 rounded-2xl bg-card border border-border">
                  <div className="h-24 w-24 rounded-xl overflow-hidden bg-secondary shrink-0">
                    {i.image_url && <img src={i.image_url} alt={i.name} className="h-full w-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link to="/products/$id" params={{ id: i.id }} className="font-semibold hover:text-accent line-clamp-1">{i.name}</Link>
                    <div className="text-sm text-accent font-bold mt-1">{fmt(i.price)}</div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center rounded-full border border-input h-9 px-2">
                        <button onClick={() => setQty(i.id, i.quantity - 1)} className="h-6 w-6 grid place-items-center"><Minus className="h-3 w-3" /></button>
                        <span className="w-8 text-center text-sm font-medium">{i.quantity}</span>
                        <button onClick={() => setQty(i.id, i.quantity + 1)} className="h-6 w-6 grid place-items-center"><Plus className="h-3 w-3" /></button>
                      </div>
                      <button onClick={() => remove(i.id)} className="text-muted-foreground hover:text-destructive" aria-label="Remove">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="font-bold">{fmt(i.price * i.quantity)}</div>
                </div>
              ))}
            </div>

            <aside className="h-fit rounded-2xl bg-card border border-border p-6 sticky top-24">
              <h2 className="text-lg font-bold">Order summary</h2>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{fmt(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd>{shipping === 0 ? <span className="text-success">Free</span> : fmt(shipping)}</dd></div>
                <div className="border-t border-border pt-3 flex justify-between font-bold text-base"><dt>Total</dt><dd className="text-accent">{fmt(total)}</dd></div>
              </dl>
              <button onClick={() => navigate({ to: "/checkout" })} className="mt-5 w-full h-11 rounded-full bg-gradient-primary text-primary-foreground font-medium shadow-glow">
                Proceed to checkout
              </button>
              <Link to="/shop" className="mt-3 block text-center text-sm text-accent hover:underline">Continue shopping</Link>
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
