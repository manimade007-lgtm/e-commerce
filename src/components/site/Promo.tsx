export function Promo() {
  return (
    <section className="grid md:grid-cols-2 gap-4">
      <div className="rounded-3xl bg-gradient-dark text-primary-foreground p-8 sm:p-10 relative overflow-hidden">
        <p className="text-xs tracking-[0.2em] opacity-70">NEW ARRIVALS</p>
        <h3 className="mt-3 text-3xl font-bold leading-tight">Tech That Speaks<br />Your Language</h3>
        <p className="mt-3 text-sm opacity-80 max-w-sm">Latest gadgets with up to 40% off — handpicked for early adopters.</p>
        <button className="mt-6 inline-flex rounded-full bg-background text-foreground px-5 h-10 items-center text-sm font-medium hover:scale-105 transition">
          Shop Tech →
        </button>
        <div className="absolute -bottom-12 -right-12 h-56 w-56 rounded-full bg-accent/30 blur-3xl" />
      </div>
      <div className="rounded-3xl bg-gradient-accent text-primary-foreground p-8 sm:p-10 relative overflow-hidden">
        <p className="text-xs tracking-[0.2em] opacity-90">REFER & EARN</p>
        <h3 className="mt-3 text-3xl font-bold leading-tight">Get $10 for every<br />friend you refer</h3>
        <p className="mt-3 text-sm opacity-90 max-w-sm">Share your code, they shop, you both win — it's that simple.</p>
        <button className="mt-6 inline-flex rounded-full bg-foreground text-background px-5 h-10 items-center text-sm font-medium hover:scale-105 transition">
          Refer Now →
        </button>
        <div className="absolute -bottom-10 -right-10 text-[10rem] opacity-20 leading-none">🎁</div>
      </div>
    </section>
  );
}
