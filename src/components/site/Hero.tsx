import heroImg from "@/assets/hero.jpg";
import { ArrowRight } from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-hero shadow-elegant">
      <div className="grid md:grid-cols-2 items-center min-h-[460px]">
        <div className="p-8 sm:p-12 lg:p-16">
          <p className="text-xs font-semibold tracking-[0.2em] text-foreground/70">
            SUMMER COLLECTION 2026
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05]">
            Unleash Your<br />
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Style This Summer
            </span>
          </h1>
          <p className="mt-5 text-base text-foreground/70 max-w-md">
            Explore the latest trends in fashion, electronics, and lifestyle products curated just for you.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button className="inline-flex items-center gap-2 rounded-full bg-foreground text-background px-6 h-12 font-medium hover:opacity-90 transition shadow-card">
              Shop Now <ArrowRight className="h-4 w-4" />
            </button>
            <button className="inline-flex items-center gap-2 rounded-full glass px-6 h-12 font-medium hover:shadow-card transition">
              Explore Deals
            </button>
          </div>
        </div>
        <div className="relative h-full min-h-[360px]">
          <img
            src={heroImg}
            alt="Stylish model with summer accessories"
            className="absolute inset-0 h-full w-full object-cover object-center"
            width={1600}
            height={1000}
          />
          <div className="absolute top-10 right-6 glass rounded-2xl px-4 py-3 shadow-card animate-float">
            <p className="text-xs font-medium">Wireless<br />Headphones</p>
            <p className="text-sm font-bold text-accent">$59.99</p>
          </div>
          <div className="absolute bottom-10 right-10 glass rounded-2xl px-4 py-3 shadow-card animate-float" style={{ animationDelay: "1.5s" }}>
            <p className="text-xs font-medium">Smart Watch</p>
            <p className="text-sm font-bold text-accent">$129.99</p>
          </div>
        </div>
      </div>
    </section>
  );
}
