import { Truck, RotateCcw, ShieldCheck, Headphones } from "lucide-react";

const items = [
  { icon: Truck, title: "Free Shipping", desc: "On orders over $50" },
  { icon: RotateCcw, title: "Easy Returns", desc: "30-day return policy" },
  { icon: ShieldCheck, title: "Secure Payment", desc: "100% secure payment" },
  { icon: Headphones, title: "24/7 Support", desc: "Dedicated support" },
];

export function FeatureStrip() {
  return (
    <section className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
      {items.map(({ icon: Icon, title, desc }) => (
        <div key={title} className="glass rounded-2xl p-4 flex items-center gap-3 shadow-soft hover:shadow-card transition">
          <div className="h-10 w-10 rounded-xl bg-gradient-primary grid place-items-center text-primary-foreground shrink-0">
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{title}</p>
            <p className="text-xs text-muted-foreground truncate">{desc}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
