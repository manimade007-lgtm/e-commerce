import { categories } from "@/lib/products";

export function Categories() {
  return (
    <section>
      <div className="flex items-end justify-between mb-5">
        <h2 className="text-2xl sm:text-3xl font-bold">Shop by Categories</h2>
        <a href="#" className="text-sm text-accent hover:underline">View all</a>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
        {categories.map((c) => (
          <button key={c.name} className="group flex flex-col items-center gap-2">
            <div className={`h-20 w-full rounded-2xl bg-gradient-to-br ${c.tint} grid place-items-center text-3xl transition-all group-hover:scale-105 group-hover:shadow-card`}>
              {c.emoji}
            </div>
            <span className="text-xs sm:text-sm font-medium">{c.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
