import React from "react";
import { Star, Clock, ShieldAlert, BadgeCheck, AlertTriangle } from "lucide-react";
import { Restaurant } from "../types";

interface RestaurantCardProps {
  key?: string;
  restaurant: Restaurant;
  onClick: () => void;
}

export default function RestaurantCard({ restaurant, onClick }: RestaurantCardProps) {
  const {
    name,
    cuisine,
    rating,
    deliveryTime,
    distance,
    priceForTwo,
    coverImage,
    safetyScore,
    trustBadgeStatus,
    fssaiStatus,
    aiFraudRisk,
  } = restaurant;

  // Compute color based on safety score
  const getSafetyColor = (score: number) => {
    if (score >= 90) return { bg: "bg-emerald-500/10 backdrop-blur-xs", border: "border-emerald-500/20", text: "text-emerald-700", fill: "bg-emerald-500" };
    if (score >= 75) return { bg: "bg-teal-500/10 backdrop-blur-xs", border: "border-teal-500/15", text: "text-teal-700", fill: "bg-teal-500" };
    if (score >= 60) return { bg: "bg-amber-500/10 backdrop-blur-xs", border: "border-amber-500/20", text: "text-amber-700", fill: "bg-amber-500" };
    return { bg: "bg-red-500/10 backdrop-blur-xs", border: "border-red-500/20", text: "text-red-700", fill: "bg-red-500" };
  };

  const safetyStyle = getSafetyColor(safetyScore);

  return (
    <div
      onClick={onClick}
      className="group relative flex flex-col bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border border-white/80 dark:border-slate-800/80 rounded-2xl overflow-hidden cursor-pointer shadow-lg shadow-slate-200/40 dark:shadow-slate-950/40 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 backdrop-saturate-150"
    >
      {/* Cover Image Wrapper */}
      <div className="relative w-full h-48 overflow-hidden bg-gray-100">
        <img
          src={coverImage}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60" />

        {/* Safety Badge Floating */}
        <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
          {trustBadgeStatus === "verified" && (
            <div className="flex items-center gap-1 bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg shadow-sm">
              <BadgeCheck className="w-3.5 h-3.5" />
              <span>HYGIENE TRUST</span>
            </div>
          )}
          {trustBadgeStatus === "suspended" && (
            <div className="flex items-center gap-1 bg-red-500 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg shadow-sm animate-pulse">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>BADGE SUSPENDED</span>
            </div>
          )}
          {trustBadgeStatus === "pending" && (
            <div className="flex items-center gap-1 bg-amber-500 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg shadow-sm">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>COMPLIANCE ALERT</span>
            </div>
          )}
        </div>

        {/* Price & Distance Overlay */}
        <div className="absolute bottom-3 left-3 flex items-center gap-2">
          <span className="text-[10px] font-bold text-white bg-black/40 backdrop-blur-xs px-2 py-1 rounded-md">
            ₹{priceForTwo} FOR TWO
          </span>
          <span className="text-[10px] font-bold text-white bg-black/40 backdrop-blur-xs px-2 py-1 rounded-md">
            {distance} KM
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Name & Rating */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold text-gray-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors duration-200 line-clamp-1">
            {name}
          </h3>
          <div className="flex items-center gap-0.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-2 py-0.5 rounded-md text-amber-800 dark:text-amber-400 text-xs font-bold shrink-0">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span>{rating}</span>
          </div>
        </div>

        {/* Cuisine tags */}
        <p className="text-xs text-gray-500 dark:text-slate-400 mt-1 line-clamp-1">
          {cuisine.join(", ")}
        </p>

        {/* Delivery Time & Status */}
        <div className="flex items-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-400 mt-3 border-b border-white/60 dark:border-slate-800/60 pb-3">
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-gray-400" />
            <span>{deliveryTime} mins</span>
          </div>
          <span className="text-gray-300 dark:text-slate-600">•</span>
          <span className={fssaiStatus === "verified" ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}>
            FSSAI {fssaiStatus === "verified" ? "Active" : "Expired"}
          </span>
        </div>

        {/* TrustBite Dynamic Safety Meter */}
        <div className={`mt-3 p-2.5 rounded-xl border ${safetyStyle.border} ${safetyStyle.bg} dark:bg-slate-950/30 flex items-center justify-between`}>
          <div>
            <span className="block text-[8px] font-mono font-bold uppercase tracking-wider text-gray-400">
              TRUSTBITE INDEX
            </span>
            <span className={`text-xs font-bold ${safetyStyle.text}`}>
              {safetyScore >= 90
                ? "Excellent Hygiene"
                : safetyScore >= 75
                ? "Verified Compliant"
                : safetyScore >= 60
                ? "Warning Alert"
                : "Critical Failure"}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full animate-ping absolute" />
            <div className={`w-8 h-8 rounded-lg ${safetyStyle.fill} flex items-center justify-center text-xs font-black text-white shrink-0`}>
              {safetyScore}
            </div>
          </div>
        </div>

        {/* Warn of AI Fraud alert in list */}
        {aiFraudRisk === "high" && (
          <div className="mt-2 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-400 text-[10px] font-bold p-1.5 rounded-lg flex items-center gap-1">
            <ShieldAlert className="w-3 h-3 text-red-500 shrink-0" />
            <span className="truncate">AI FORGED EVIDENCE FLAGGED</span>
          </div>
        )}
      </div>
    </div>
  );
}
