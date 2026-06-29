import { Star } from "lucide-react";

const reviews = [
  { name: "Sarah Mitchell", role: "Verified Buyer", text: "Absolutely love the quality! Shipping was lightning fast and packaging premium.", rating: 5, avatar: "SM" },
  { name: "Michael Chen", role: "Verified Buyer", text: "Best e-commerce experience I've had in years. Customer service is top notch.", rating: 5, avatar: "MC" },
  { name: "Emma Davis", role: "Verified Buyer", text: "Curated selection feels personal. The headphones exceeded my expectations.", rating: 5, avatar: "ED" },
];

export function Reviews() {
  return (
    <section>
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold">Loved by 50,000+ shoppers</h2>
        <p className="mt-2 text-muted-foreground">Real reviews from real customers</p>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {reviews.map((r) => (
          <div key={r.name} className="glass rounded-2xl p-6 shadow-soft hover:shadow-card transition">
            <div className="flex gap-0.5 mb-3">
              {Array.from({ length: r.rating }, (_, i) => (
                <Star key={i} className="h-4 w-4 fill-warning text-warning" />
              ))}
            </div>
            <p className="text-sm leading-relaxed">"{r.text}"</p>
            <div className="mt-5 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gradient-primary text-primary-foreground grid place-items-center text-xs font-bold">
                {r.avatar}
              </div>
              <div>
                <p className="text-sm font-semibold">{r.name}</p>
                <p className="text-xs text-muted-foreground">{r.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
