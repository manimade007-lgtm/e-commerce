import { Link, useNavigate } from "@tanstack/react-router";
import { Search, Heart, ShoppingCart, User, LogOut, Package, Shield } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { useState } from "react";

export function Navbar() {
  const { user, profile, isAdmin, loading, signOut } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const displayName = profile?.full_name?.split(" ")[0] ?? user?.email?.split("@")[0] ?? "Account";
  const initial = (profile?.full_name ?? user?.email ?? "U")[0].toUpperCase();

  return (
    <header className="sticky top-0 z-50 glass border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="h-9 w-9 rounded-xl bg-gradient-primary grid place-items-center text-primary-foreground font-bold shadow-glow">V</div>
            <span className="text-xl font-display font-bold tracking-tight">VELORA</span>
          </Link>

          <div className="hidden md:flex flex-1 max-w-2xl items-center rounded-full bg-secondary/80 px-2 h-11">
            <input
              className="flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground"
              placeholder="Search for products, brands and more..."
            />
            <button className="h-8 w-8 rounded-full bg-gradient-primary grid place-items-center text-primary-foreground" aria-label="Search">
              <Search className="h-4 w-4" />
            </button>
          </div>

          <nav className="ml-auto flex items-center gap-2 sm:gap-5 text-sm">
            <button className="hidden sm:flex items-center gap-1.5 hover:text-accent transition-colors">
              <Heart className="h-4 w-4" /> Wishlist
            </button>
            <Link to="/cart" className="flex items-center gap-1.5 hover:text-accent transition-colors relative">
              <ShoppingCart className="h-4 w-4" /> Cart
              {count > 0 && <span className="ml-0.5 text-xs bg-accent text-accent-foreground rounded-full px-1.5 min-w-5 text-center">{count}</span>}
            </Link>

            {loading ? (
              <div className="h-8 w-20 rounded-full bg-secondary animate-pulse" />
            ) : user ? (
              <div className="relative">
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 hover:text-accent transition-colors"
                >
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt={displayName} className="h-8 w-8 rounded-full object-cover border border-border" />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-gradient-primary grid place-items-center text-primary-foreground text-xs font-bold shadow-glow">
                      {initial}
                    </div>
                  )}
                  <span className="hidden sm:inline font-medium">{displayName}</span>
                  {isAdmin && <span className="hidden sm:inline text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-accent/15 text-accent">Admin</span>}
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-popover shadow-elegant p-1 text-sm z-50">
                    <div className="px-3 py-2 border-b border-border mb-1">
                      <p className="font-semibold truncate">{profile?.full_name ?? displayName}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    <Link to="/orders" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary">
                      <Package className="h-4 w-4" /> My orders
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary text-accent">
                        <Shield className="h-4 w-4" /> Admin portal
                      </Link>
                    )}
                    <button
                      onClick={async () => { setMenuOpen(false); await signOut(); navigate({ to: "/" }); }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary text-left text-destructive"
                    >
                      <LogOut className="h-4 w-4" /> Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="flex items-center gap-1.5 hover:text-accent transition-colors">
                <User className="h-4 w-4" /> Sign in
              </Link>
            )}
          </nav>
        </div>

        <nav className="hidden md:flex items-center gap-7 h-11 text-sm font-medium">
          <Link to="/" className="text-foreground/80 hover:text-accent transition-colors" activeOptions={{ exact: true }} activeProps={{ className: "text-accent border-b-2 border-accent h-full flex items-center" }}>Home</Link>
          <Link to="/shop" className="text-foreground/80 hover:text-accent transition-colors" activeProps={{ className: "text-accent border-b-2 border-accent h-full flex items-center" }}>Shop</Link>
          {["Deals", "New Arrivals", "Best Sellers", "Brands", "Blog"].map((item) => (
            <a key={item} href="#" className="text-foreground/80 hover:text-accent transition-colors">{item}</a>
          ))}
        </nav>
      </div>
    </header>
  );
}
