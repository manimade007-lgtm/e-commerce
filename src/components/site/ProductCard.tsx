import { Link } from "@tanstack/react-router";
import { Star, ShoppingCart } from "lucide-react";
import { fmt, useCart } from "@/lib/cart";
import { toast } from "sonner";

export type ProductCardData = {
  id: string;
  name: string;
  price: number;
  old_price: number | null;
  image_url: string | null;
  rating: number | null;
  reviews: number | null;
  category: string;
};

export function ProductCard({ p }: { p: ProductCardData }) {
  const { add } = useCart();
  const discount = p.old_price && p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0;
  return (
    <article className="group bg-card rounded-2xl overflow-hidden shadow-soft hover:shadow-elegant transition-all hover:-translate-y-1 flex flex-col">
      <Link to="/products/$id" params={{ id: p.id }} className="block relative aspect-square overflow-hidden bg-secondary">
        {p.image_url ? (
          <img src={p.image_url} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform group-hover:scale-105" />
        ) : <div className="h-full w-full grid place-items-center text-4xl">🛍️</div>}
        {discount > 0 && (
          <span className="absolute top-3 left-3 text-xs font-bold bg-destructive text-destructive-foreground px-2 py-1 rounded-md">
            -{discount}%
          </span>
        )}
      </Link>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{p.category}</span>
        <Link to="/products/$id" params={{ id: p.id }} className="text-sm font-semibold leading-tight hover:text-accent line-clamp-2">
          {p.name}
        </Link>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="h-3 w-3 fill-warning text-warning" />
          <span>{p.rating ?? 0} ({p.reviews ?? 0})</span>
        </div>
        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <div className="font-bold text-accent">{fmt(p.price)}</div>
            {p.old_price && <div className="text-xs text-muted-foreground line-through">{fmt(p.old_price)}</div>}
          </div>
          <button
            onClick={() => { add({ id: p.id, name: p.name, price: p.price, image_url: p.image_url }); toast.success("Added to cart"); }}
            className="h-9 w-9 rounded-full bg-gradient-primary text-primary-foreground grid place-items-center shadow-glow hover:opacity-90"
            aria-label="Add to cart"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
