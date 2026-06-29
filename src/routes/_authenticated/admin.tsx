import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { fmt } from "@/lib/cart";
import { toast } from "sonner";
import {
  Plus, Trash2, Pencil, X, Package, ShoppingBag,
  TrendingUp, Users, Star, ImageIcon, Save, Loader2,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin portal — Velora" }] }),
  component: AdminPage,
});

type Product = {
  id: string; name: string; description: string | null;
  price: number; old_price: number | null;
  image_url: string | null; category: string;
  stock: number; featured: boolean;
  rating: number | null; reviews: number | null;
};

type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "cancelled";

const EMPTY: Partial<Product> = { category: "Electronics", stock: 0, price: 0, featured: false, description: "", image_url: "", old_price: null };
const CATS = ["Electronics", "Fashion", "Home & Living", "Beauty", "Sports", "Automotive", "Toys & Games"];
const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  paid: "bg-blue-100 text-blue-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

function AdminPage() {
  const { isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [tab, setTab] = useState<"overview" | "products" | "orders">("overview");
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !isAdmin) {
      toast.error("Admin access required");
      navigate({ to: "/" });
    }
  }, [loading, isAdmin, navigate]);

  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as Product[];
    },
    enabled: isAdmin,
  });

  const { data: orders = [] } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("id, user_id, total, status, created_at, shipping_name, shipping_city, shipping_country, order_items(product_name, quantity, price)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    enabled: isAdmin,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Product deleted"); qc.invalidateQueries({ queryKey: ["admin-products"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: OrderStatus }) => {
      const { error } = await supabase.from("orders").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-orders"] }),
    onError: (e: Error) => toast.error(e.message),
  });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name || !editing?.category) return;
    setSaving(true);
    const payload = {
      name: editing.name,
      description: editing.description ?? null,
      price: Number(editing.price ?? 0),
      old_price: editing.old_price ? Number(editing.old_price) : null,
      image_url: editing.image_url || null,
      category: editing.category,
      stock: Number(editing.stock ?? 0),
      featured: !!editing.featured,
      rating: editing.rating ? Number(editing.rating) : 4.5,
      reviews: editing.reviews ? Number(editing.reviews) : 0,
    };
    const { error } = editing.id
      ? await supabase.from("products").update(payload).eq("id", editing.id)
      : await supabase.from("products").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(editing.id ? "Product updated" : "Product created and saved to database");
    setEditing(null);
    qc.invalidateQueries({ queryKey: ["admin-products"] });
  };

  const totalRevenue = orders.reduce((s, o) => s + Number(o.total), 0);

  if (loading) return <div className="min-h-screen grid place-items-center"><Loader2 className="h-8 w-8 animate-spin text-accent" /></div>;
  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8">

        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              Admin Portal
              <span className="text-xs font-semibold px-2 py-1 rounded-full bg-accent/15 text-accent">Velora</span>
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your store — products, orders and analytics</p>
          </div>
          <Link to="/shop" className="text-sm text-accent hover:underline">← View store</Link>
        </div>

        {/* Tabs */}
        <div className="flex rounded-xl bg-secondary p-1 text-sm mb-8 w-fit gap-1">
          {(["overview", "products", "orders"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-5 h-9 rounded-lg font-medium capitalize transition ${tab === t ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              {t}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total Products", value: products.length, icon: ShoppingBag, color: "text-blue-500" },
                { label: "Total Orders", value: orders.length, icon: Package, color: "text-purple-500" },
                { label: "Total Revenue", value: fmt(totalRevenue), icon: TrendingUp, color: "text-green-500" },
                { label: "Featured Items", value: products.filter(p => p.featured).length, icon: Star, color: "text-yellow-500" },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="rounded-2xl bg-card border border-border p-5">
                  <div className={`${color} mb-3`}><Icon className="h-6 w-6" /></div>
                  <div className="text-2xl font-bold">{value}</div>
                  <div className="text-sm text-muted-foreground mt-0.5">{label}</div>
                </div>
              ))}
            </div>
            <div className="rounded-2xl bg-card border border-border p-6">
              <h2 className="font-bold mb-4">Recent orders</h2>
              <div className="space-y-3">
                {orders.slice(0, 5).map((o) => (
                  <div key={o.id} className="flex items-center justify-between text-sm gap-4">
                    <span className="font-mono text-xs text-muted-foreground">#{o.id.slice(0, 8)}</span>
                    <span className="flex-1 truncate">{o.shipping_name}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[o.status as OrderStatus]}`}>{o.status}</span>
                    <span className="font-bold">{fmt(Number(o.total))}</span>
                  </div>
                ))}
                {orders.length === 0 && <p className="text-sm text-muted-foreground">No orders yet.</p>}
              </div>
            </div>
          </div>
        )}

        {/* Products */}
        {tab === "products" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{products.length} products in database</p>
              <button onClick={() => setEditing({ ...EMPTY })}
                className="h-10 px-5 rounded-full bg-gradient-primary text-primary-foreground font-medium shadow-glow flex items-center gap-2 text-sm">
                <Plus className="h-4 w-4" /> Add product
              </button>
            </div>
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-xs uppercase text-muted-foreground bg-secondary/50">
                    <tr>
                      {["Product", "Category", "Price", "Stock", "Featured", ""].map((h) => (
                        <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-secondary/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-secondary overflow-hidden shrink-0 flex items-center justify-center">
                              {p.image_url
                                ? <img src={p.image_url} alt="" className="h-full w-full object-cover" />
                                : <ImageIcon className="h-4 w-4 text-muted-foreground" />
                              }
                            </div>
                            <div>
                              <Link to="/products/$id" params={{ id: p.id }} className="font-medium hover:text-accent line-clamp-1">{p.name}</Link>
                              {p.old_price && <div className="text-xs text-muted-foreground line-through">{fmt(Number(p.old_price))}</div>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{p.category}</td>
                        <td className="px-4 py-3 font-semibold text-accent">{fmt(Number(p.price))}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${p.stock > 10 ? "bg-green-100 text-green-700" : p.stock > 0 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"}`}>
                            {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {p.featured && <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-accent/10 text-accent">Featured</span>}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => setEditing(p)} className="h-8 w-8 grid place-items-center rounded-lg hover:bg-secondary" title="Edit">
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button onClick={() => { if (confirm(`Delete "${p.name}"?`)) deleteMutation.mutate(p.id); }}
                              className="h-8 w-8 grid place-items-center rounded-lg hover:bg-secondary text-destructive" title="Delete">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {products.length === 0 && (
                      <tr><td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">No products yet. Add your first product.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Orders */}
        {tab === "orders" && (
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase text-muted-foreground bg-secondary/50">
                  <tr>
                    {["Order", "Customer", "Items", "Total", "Status", "Date"].map((h) => (
                      <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-secondary/30 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">#{o.id.slice(0, 8)}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{o.shipping_name}</div>
                        <div className="text-xs text-muted-foreground">{o.shipping_city}, {o.shipping_country}</div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{Array.isArray(o.order_items) ? o.order_items.length : 0} items</td>
                      <td className="px-4 py-3 font-semibold">{fmt(Number(o.total))}</td>
                      <td className="px-4 py-3">
                        <select value={o.status}
                          onChange={(e) => statusMutation.mutate({ id: o.id, status: e.target.value as OrderStatus })}
                          className={`text-xs font-semibold px-2 py-1 rounded-full border-0 outline-none cursor-pointer ${STATUS_COLORS[o.status as OrderStatus]}`}>
                          {(["pending", "paid", "shipped", "delivered", "cancelled"] as OrderStatus[]).map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(o.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">No orders yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
      <Footer />

      {/* Product modal */}
      {editing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setEditing(null)}>
          <form onSubmit={save} onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-card border border-border p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">{editing.id ? "Edit product" : "Add new product"}</h3>
              <button type="button" onClick={() => setEditing(null)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Image preview */}
            {editing.image_url && (
              <div className="h-36 rounded-xl overflow-hidden bg-secondary">
                <img src={editing.image_url} alt="" className="h-full w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
              </div>
            )}

            <div>
              <label className="text-sm font-medium">Product name *</label>
              <input required value={editing.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                placeholder="e.g. Wireless Headphones"
                className="mt-1 w-full h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-ring/30" />
            </div>

            <div>
              <label className="text-sm font-medium">Image URL</label>
              <input value={editing.image_url ?? ""} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                placeholder="https://..."
                className="mt-1 w-full h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-ring/30" />
            </div>

            <div>
              <label className="text-sm font-medium">Category *</label>
              <select required value={editing.category ?? "Electronics"} onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="mt-1 w-full h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-accent">
                {CATS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium">Description</label>
              <textarea value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                rows={3} placeholder="Product description..."
                className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-accent resize-none" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Price ($) *</label>
                <input required type="number" step="0.01" min="0" value={editing.price ?? ""} onChange={(e) => setEditing({ ...editing, price: e.target.value as unknown as number })}
                  placeholder="0.00"
                  className="mt-1 w-full h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-accent" />
              </div>
              <div>
                <label className="text-sm font-medium">Old price ($)</label>
                <input type="number" step="0.01" min="0" value={editing.old_price ?? ""} onChange={(e) => setEditing({ ...editing, old_price: e.target.value as unknown as number })}
                  placeholder="0.00"
                  className="mt-1 w-full h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-accent" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-sm font-medium">Stock</label>
                <input type="number" min="0" value={editing.stock ?? ""} onChange={(e) => setEditing({ ...editing, stock: e.target.value as unknown as number })}
                  className="mt-1 w-full h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-accent" />
              </div>
              <div>
                <label className="text-sm font-medium">Rating</label>
                <input type="number" step="0.1" min="0" max="5" value={editing.rating ?? ""} onChange={(e) => setEditing({ ...editing, rating: e.target.value as unknown as number })}
                  placeholder="4.5"
                  className="mt-1 w-full h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-accent" />
              </div>
              <div>
                <label className="text-sm font-medium">Reviews</label>
                <input type="number" min="0" value={editing.reviews ?? ""} onChange={(e) => setEditing({ ...editing, reviews: e.target.value as unknown as number })}
                  placeholder="0"
                  className="mt-1 w-full h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-accent" />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={!!editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                className="h-4 w-4 rounded" />
              <span className="font-medium">Featured product</span>
              <span className="text-xs text-muted-foreground">(shows on homepage)</span>
            </label>

            <button type="submit" disabled={saving}
              className="w-full h-11 rounded-full bg-gradient-primary text-primary-foreground font-medium shadow-glow flex items-center justify-center gap-2 disabled:opacity-60">
              {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : <><Save className="h-4 w-4" /> {editing.id ? "Save changes" : "Add to database"}</>}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
