const cols = [
  { title: "Shop", links: ["New Arrivals", "Best Sellers", "Flash Deals", "Brands"] },
  { title: "Support", links: ["Help Center", "Shipping", "Returns", "Contact"] },
  { title: "Company", links: ["About", "Careers", "Blog", "Press"] },
  { title: "Legal", links: ["Privacy", "Terms", "Cookies", "Accessibility"] },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-5">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-gradient-primary grid place-items-center text-primary-foreground font-bold">V</div>
            <span className="text-xl font-display font-bold">VELORA</span>
          </div>
          <p className="mt-4 text-sm text-muted-foreground max-w-sm">
            A modern shopping destination for the things you love — curated, fair priced and delivered fast.
          </p>
        </div>
        {cols.map((col) => (
          <div key={col.title}>
            <h4 className="font-semibold text-sm mb-3">{col.title}</h4>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l}>
                  <a href="#" className="text-sm text-muted-foreground hover:text-accent transition">{l}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Velora. Crafted with care.
      </div>
    </footer>
  );
}
