import React from "react";
import { Search, ShieldAlert, Sparkles, AlertCircle, Heart } from "lucide-react";

interface HeroProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCuisine: string;
  onCuisineSelect: (cuisine: string) => void;
}

const CATEGORIES = [
  { name: "All Foods", icon: "🍽️" },
  { name: "Biryani", icon: "🍛" },
  { name: "North Indian", icon: "🫓" },
  { name: "South Indian", icon: "🧆" },
  { name: "Pizzas", icon: "🍕" },
  { name: "Street Food", icon: "🥙" },
  { name: "Healthy Food", icon: "🥗" },
  { name: "Desserts", icon: "🍰" },
];

export default function Hero({
  searchQuery,
  onSearchChange,
  selectedCuisine,
  onCuisineSelect,
}: HeroProps) {
  return (
    <div className="relative overflow-hidden bg-white/20 backdrop-blur-md border-b border-white/30">
      {/* Visual background decorations */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-100/40 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute -bottom-20 left-10 w-80 h-80 bg-teal-50/50 rounded-full blur-2xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 text-center">
        {/* Verification Sparkle Tag */}
        <div className="inline-flex items-center gap-1.5 bg-emerald-100/60 border border-emerald-200 text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
          <span>India's First Food Safety Delivery Ecosystem</span>
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-900 max-w-4xl mx-auto leading-[1.1]">
          Delicious Food, <span className="text-emerald-500">Verified Safety.</span>
        </h1>
        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto font-medium">
          Order from top-rated local restaurants with full transparency. Monitor live hygiene audits, kitchen freshness evidence, and verified FSSAI licenses.
        </p>

        {/* Search Bar */}
        <div className="mt-8 max-w-2xl mx-auto relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-2xl blur-md opacity-25 group-hover:opacity-35 transition duration-200" />
          <div className="relative flex items-center bg-white/60 backdrop-blur-md rounded-2xl border border-white/80 shadow-lg shadow-slate-200/40 p-1.5 pl-4">
            <Search className="w-5 h-5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search restaurants, dishes, or safety compliance..."
              className="w-full text-sm text-slate-800 bg-transparent py-2.5 px-3 focus:outline-none placeholder-slate-400 font-medium"
            />
            <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-6 py-3.5 rounded-xl shadow-lg shadow-emerald-200 transition-colors duration-200 cursor-pointer">
              Find Food
            </button>
          </div>
        </div>

        {/* Categories Carousel */}
        <div className="mt-12">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 font-mono">
            Browse By Category & Cuisine
          </p>
          <div className="flex items-center justify-center gap-3 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-200">
            {CATEGORIES.map((cat) => {
              const isSelected =
                (cat.name === "All Foods" && selectedCuisine === "") ||
                cat.name === selectedCuisine;
              return (
                <button
                  key={cat.name}
                  onClick={() => onCuisineSelect(cat.name === "All Foods" ? "" : cat.name)}
                  className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl border font-semibold text-xs whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-100 scale-105"
                      : "bg-white/60 backdrop-blur-xs border border-white/80 text-slate-700 hover:border-emerald-400 hover:bg-white/95"
                  }`}
                >
                  <span className="text-base">{cat.icon}</span>
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
