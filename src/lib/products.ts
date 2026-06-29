export type Product = {
  id: string;
  name: string;
  subtitle?: string;
  price: number;
  oldPrice?: number;
  discount?: number;
  rating: number;
  reviews: number;
  emoji: string;
  tint: string;
};

export const flashDeals: Product[] = [
  { id: "1", name: "Noise Cancelling", subtitle: "Headphones", price: 59.99, oldPrice: 99.99, discount: 40, rating: 4.8, reviews: 128, emoji: "🎧", tint: "from-purple-100 to-pink-100" },
  { id: "2", name: "Smart Watch", subtitle: "Series 9", price: 129.99, oldPrice: 199.99, discount: 30, rating: 4.7, reviews: 96, emoji: "⌚", tint: "from-blue-100 to-cyan-100" },
  { id: "3", name: "Nike Air Max 270", subtitle: "Men's Shoes", price: 89.99, oldPrice: 119.99, discount: 25, rating: 4.8, reviews: 88, emoji: "👟", tint: "from-orange-100 to-amber-100" },
  { id: "4", name: "Leather Backpack", subtitle: "Premium", price: 79.99, oldPrice: 99.99, discount: 20, rating: 4.6, reviews: 75, emoji: "🎒", tint: "from-stone-100 to-amber-100" },
  { id: "5", name: "Perfume", subtitle: "Bloom", price: 49.99, oldPrice: 69.99, discount: 30, rating: 4.7, reviews: 43, emoji: "🌸", tint: "from-pink-100 to-rose-100" },
];

export const categories = [
  { name: "Electronics", emoji: "💻", tint: "from-blue-100 to-indigo-100" },
  { name: "Fashion", emoji: "🧥", tint: "from-amber-100 to-orange-100" },
  { name: "Home & Living", emoji: "☕", tint: "from-emerald-100 to-teal-100" },
  { name: "Beauty", emoji: "💄", tint: "from-pink-100 to-rose-100" },
  { name: "Sports", emoji: "🏀", tint: "from-orange-100 to-red-100" },
  { name: "Automotive", emoji: "🚗", tint: "from-slate-100 to-gray-100" },
  { name: "Toys & Games", emoji: "📚", tint: "from-violet-100 to-purple-100" },
];
