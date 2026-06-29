import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import heroImg from "@/assets/hero.jpg";
import { Mail, Lock, Eye, EyeOff, User as UserIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/lib/auth";

const DEMO_EMAIL = "admin@velora.com";
const DEMO_PASSWORD = "Velora#2026";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Velora" },
      { name: "description", content: "Sign in to your Velora account to track orders, manage your wishlist and check out faster." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [fullName, setFullName] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate({ to: "/" });
  }, [user, navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Welcome back to Velora!");
        navigate({ to: "/" });
      } else {
        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: { data: { full_name: fullName } },
        });
        if (error) throw error;
        // If email confirmation is required, session will be null
        if (!data.session) {
          toast.info("Check your email to confirm your account, then sign in.");
          setMode("signin");
          return;
        }
        toast.success("Account created — welcome to Velora!");
        navigate({ to: "/" });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Authentication failed";
      if (msg.toLowerCase().includes("rate limit")) {
        toast.error("Too many requests — please wait a few minutes and try again.");
      } else if (msg.toLowerCase().includes("email not confirmed")) {
        toast.error("Please confirm your email first, then sign in.");
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const onGoogle = async () => {
    const res = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (res.error) toast.error(res.error.message ?? "Google sign-in failed");
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="relative hidden lg:block bg-gradient-hero overflow-hidden">
        <img src={heroImg} alt="Velora summer collection" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/60 via-accent/20 to-transparent" />
        <div className="absolute inset-0 p-12 flex flex-col justify-between text-primary-foreground">
          <Link to="/" className="flex items-center gap-2 w-fit">
            <div className="h-10 w-10 rounded-xl bg-background/90 grid place-items-center text-foreground font-bold">V</div>
            <span className="text-xl font-display font-bold tracking-tight">VELORA</span>
          </Link>
          <div className="max-w-md">
            <p className="text-xs font-semibold tracking-[0.2em] opacity-80">SUMMER COLLECTION 2026</p>
            <h2 className="mt-4 text-4xl xl:text-5xl font-bold leading-tight">Unleash Your<br />Style This Summer</h2>
            <p className="mt-4 text-sm opacity-90">Sign in to unlock personalized drops, exclusive flash deals and a faster checkout.</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-12 bg-background">
        <div className="w-full max-w-md">
          <Link to="/" className="lg:hidden flex items-center gap-2 mb-8">
            <div className="h-10 w-10 rounded-xl bg-gradient-primary grid place-items-center text-primary-foreground font-bold">V</div>
            <span className="text-xl font-display font-bold">VELORA</span>
          </Link>

          <h1 className="text-3xl font-bold">{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {mode === "signin" ? "Sign in to continue shopping." : "Join Velora — it takes less than a minute."}
          </p>

          <div className="mt-5 rounded-xl border border-dashed border-accent/40 bg-accent/5 p-3 text-xs">
            <p className="font-semibold text-accent">Demo admin account (pre-filled)</p>
            <p className="text-muted-foreground mt-0.5">
              <span className="font-mono">{DEMO_EMAIL}</span> · <span className="font-mono">{DEMO_PASSWORD}</span>
            </p>
            <p className="text-muted-foreground mt-1">First time? Switch to "Create account" to register this admin — then sign in.</p>
          </div>

          <div className="mt-5 flex rounded-lg bg-secondary p-1 text-sm">
            <button onClick={() => setMode("signin")} className={`flex-1 h-9 rounded-md font-medium transition ${mode === "signin" ? "bg-background shadow" : "text-muted-foreground"}`}>Sign in</button>
            <button onClick={() => setMode("signup")} className={`flex-1 h-9 rounded-md font-medium transition ${mode === "signup" ? "bg-background shadow" : "text-muted-foreground"}`}>Create account</button>
          </div>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {mode === "signup" && (
              <div>
                <label htmlFor="name" className="text-sm font-medium">Full name</label>
                <div className="mt-1.5 relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input id="name" required value={fullName} onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-11 rounded-lg border border-input bg-background pl-10 pr-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-ring/30"
                    placeholder="Jane Doe" />
                </div>
              </div>
            )}
            <div>
              <label htmlFor="email" className="text-sm font-medium">Email</label>
              <div className="mt-1.5 relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 rounded-lg border border-input bg-background pl-10 pr-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-ring/30"
                  placeholder="you@example.com" />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="text-sm font-medium">Password</label>
              <div className="mt-1.5 relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input id="password" type={showPw ? "text" : "password"} required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 rounded-lg border border-input bg-background pl-10 pr-10 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-ring/30" />
                <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label={showPw ? "Hide password" : "Show password"}>
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full h-11 rounded-lg bg-gradient-primary text-primary-foreground font-medium shadow-glow hover:opacity-95 transition disabled:opacity-60">
              {loading ? "Please wait..." : mode === "signin" ? "Sign in" : "Create account"}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" /> OR CONTINUE WITH <div className="h-px flex-1 bg-border" />
          </div>

          <button onClick={onGoogle} className="w-full h-11 rounded-lg border border-input bg-background text-sm font-medium hover:bg-secondary transition flex items-center justify-center gap-2">
            <svg className="h-4 w-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.83z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.83C6.71 7.31 9.14 5.38 12 5.38z"/></svg>
            Sign in with Google
          </button>
        </div>
      </div>
    </div>
  );
}
