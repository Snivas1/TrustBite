import React from "react";
import { ShieldCheck, ShoppingCart, User, RefreshCw, Layers, Sun, Moon } from "lucide-react";
import { User as UserType } from "../types";

interface HeaderProps {
  currentUser: UserType;
  allUsers: UserType[];
  onSwitchUser: (email: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  currentView: "home" | "restaurant" | "order-tracking" | "owner" | "admin";
  onSetView: (view: "home" | "restaurant" | "order-tracking" | "owner" | "admin") => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

export default function Header({
  currentUser,
  allUsers,
  onSwitchUser,
  cartCount,
  onOpenCart,
  currentView,
  onSetView,
  isDarkMode,
  onToggleTheme,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full bg-white/60 dark:bg-slate-900/70 backdrop-blur-md border-b border-white/30 dark:border-slate-800/60 shadow-xs transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <div 
          onClick={() => onSetView("home")} 
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div className="p-2 bg-emerald-500 rounded-lg text-white shadow-xs group-hover:scale-105 transition-transform duration-200">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-slate-100">
              Trust<span className="text-emerald-500">Bite</span>
            </span>
            <span className="block text-[9px] font-mono tracking-wider uppercase text-emerald-600 dark:text-emerald-400 font-bold">
              Food Safety Ecosystem
            </span>
          </div>
        </div>

        {/* Dynamic Nav Tabs */}
        <nav className="hidden md:flex items-center gap-1 bg-white/40 dark:bg-slate-950/40 backdrop-blur-xs border border-white/60 dark:border-slate-800/40 p-1 rounded-xl text-sm font-medium shadow-xs">
          <button
            onClick={() => onSetView("home")}
            className={`px-4 py-1.5 rounded-lg transition-all duration-200 cursor-pointer ${
              currentView === "home" || currentView === "restaurant"
                ? "bg-white/85 dark:bg-slate-800/90 text-emerald-600 dark:text-emerald-400 shadow-xs font-bold"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            Order Food
          </button>
          <button
            onClick={() => {
              onSetView("owner");
            }}
            className={`px-4 py-1.5 rounded-lg transition-all duration-200 cursor-pointer ${
              currentView === "owner"
                ? "bg-white/85 dark:bg-slate-800/90 text-emerald-600 dark:text-emerald-400 shadow-xs font-bold"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            Restaurant Portal
          </button>
          <button
            onClick={() => onSetView("admin")}
            className={`px-4 py-1.5 rounded-lg transition-all duration-200 cursor-pointer ${
              currentView === "admin"
                ? "bg-white/85 dark:bg-slate-800/90 text-emerald-600 dark:text-emerald-400 shadow-xs font-bold"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            Safety Admin Panel
          </button>
        </nav>

        {/* Actions & Role Switcher */}
        <div className="flex items-center gap-3">
          {/* Role Switcher Selector */}
          <div className="flex items-center gap-1.5 bg-white/50 dark:bg-slate-800/50 border border-white/80 dark:border-slate-700/60 backdrop-blur-xs px-2.5 py-1.5 rounded-xl shadow-xs">
            <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <select
              value={currentUser.email}
              onChange={(e) => onSwitchUser(e.target.value)}
              className="bg-transparent text-xs text-emerald-700 dark:text-emerald-400 font-semibold focus:outline-none cursor-pointer"
            >
              <optgroup label="Customers">
                {allUsers
                  .filter((u) => u.role === "customer")
                  .map((u) => (
                    <option key={u.id} value={u.email} className="text-gray-700 bg-white dark:bg-slate-900 dark:text-slate-300">
                      👤 {u.name} (User)
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Restaurant Owners">
                {allUsers
                  .filter((u) => u.role === "owner")
                  .map((u) => (
                    <option key={u.id} value={u.email} className="text-gray-700 bg-white dark:bg-slate-900 dark:text-slate-300">
                      👨‍🍳 {u.name} (Owner)
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Government Admin">
                {allUsers
                  .filter((u) => u.role === "admin")
                  .map((u) => (
                    <option key={u.id} value={u.email} className="text-gray-700 bg-white dark:bg-slate-900 dark:text-slate-300">
                      🛡️ {u.name} (Inspector)
                    </option>
                  ))}
              </optgroup>
            </select>
          </div>

          {/* Daytime / Nighttime Toggle */}
          <button
            onClick={onToggleTheme}
            className="p-2 text-slate-600 dark:text-slate-400 hover:text-emerald-500 dark:hover:text-emerald-400 hover:bg-emerald-50/50 dark:hover:bg-slate-800 rounded-xl transition-all duration-200 cursor-pointer"
            title={isDarkMode ? "Switch to Daytime" : "Switch to Nighttime"}
          >
            {isDarkMode ? (
              <Sun className="w-5 h-5 text-amber-500 animate-pulse" />
            ) : (
              <Moon className="w-5 h-5 text-slate-600" />
            )}
          </button>

          {/* Cart Icon (Customer view only) */}
          {currentUser.role === "customer" && (
            <button
              onClick={onOpenCart}
              className="relative p-2 text-slate-600 dark:text-slate-400 hover:text-emerald-500 dark:hover:text-emerald-400 hover:bg-emerald-50/50 dark:hover:bg-slate-800 rounded-xl transition-colors duration-200 cursor-pointer"
              title="Open Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* User Profile Info */}
          <div className="flex items-center gap-2 border-l border-slate-100 dark:border-slate-800 pl-4">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-emerald-500/20 dark:ring-emerald-400/20"
            />
            <div className="hidden lg:block">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-3">{currentUser.name}</p>
              <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 bg-white/60 dark:bg-slate-800/60 border border-white/80 dark:border-slate-700/80 px-1.5 py-0.5 rounded uppercase tracking-wider font-mono">
                {currentUser.role}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Nav Tabs */}
      <div className="flex md:hidden bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border-t border-slate-150 dark:border-slate-800 justify-around py-2 text-xs font-medium text-slate-600 dark:text-slate-400 transition-colors duration-300">
        <button
          onClick={() => onSetView("home")}
          className={`flex flex-col items-center gap-0.5 ${
            currentView === "home" || currentView === "restaurant" ? "text-emerald-600 dark:text-emerald-400 font-bold" : ""
          }`}
        >
          <Layers className="w-4 h-4" />
          Order
        </button>
        <button
          onClick={() => onSetView("owner")}
          className={`flex flex-col items-center gap-0.5 ${currentView === "owner" ? "text-emerald-600 dark:text-emerald-400 font-bold" : ""}`}
        >
          <User className="w-4 h-4" />
          Portal
        </button>
        <button
          onClick={() => onSetView("admin")}
          className={`flex flex-col items-center gap-0.5 ${currentView === "admin" ? "text-emerald-600 dark:text-emerald-400 font-bold" : ""}`}
        >
          <ShieldCheck className="w-4 h-4" />
          Admin
        </button>
      </div>
    </header>
  );
}
