import { toast } from "sonner";

export function Newsletter() {
  return (
    <section className="rounded-3xl bg-gradient-primary text-primary-foreground p-8 sm:p-12 text-center shadow-elegant">
      <h2 className="text-2xl sm:text-4xl font-bold">Be first to know</h2>
      <p className="mt-3 opacity-90 max-w-xl mx-auto">Subscribe for exclusive drops, early access to sales, and 10% off your first order.</p>
      <form
        onSubmit={(e) => { e.preventDefault(); toast.success("You're subscribed! Check your inbox."); }}
        className="mt-6 flex flex-col sm:flex-row gap-2 max-w-md mx-auto"
      >
        <input
          type="email"
          required
          placeholder="your@email.com"
          className="flex-1 rounded-full bg-background/95 text-foreground px-5 h-12 outline-none placeholder:text-muted-foreground"
        />
        <button className="rounded-full bg-foreground text-background px-6 h-12 font-medium hover:scale-105 transition">
          Subscribe
        </button>
      </form>
    </section>
  );
}
