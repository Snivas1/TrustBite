import React, { useState } from "react";
import { X, ShieldAlert, ShoppingBag, ShieldCheck, Ticket, MapPin, CheckCircle } from "lucide-react";
import { MenuItem, Restaurant } from "../types";

interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  restaurant: Restaurant | null;
  onUpdateQuantity: (menuItemId: string, delta: number) => void;
  onCheckout: (address: string) => void;
}

export default function CartModal({
  isOpen,
  onClose,
  cartItems,
  restaurant,
  onUpdateQuantity,
  onCheckout,
}: CartModalProps) {
  const [couponCode, setCouponCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponMsg, setCouponMsg] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("Flat 402, Prestige Shantiniketan, Whitefield, Bengaluru");

  if (!isOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponCode.toUpperCase() === "TRUSTSAFE") {
      setDiscountPercent(15);
      setCouponMsg("15% Food Safety Launch Promo Applied!");
    } else if (couponCode.toUpperCase() === "CLEANEATS") {
      setDiscountPercent(20);
      setCouponMsg("20% Off Clean Kitchen Special Promo Applied!");
    } else {
      setCouponMsg("Invalid coupon code.");
      setDiscountPercent(0);
    }
  };

  const getSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0);
  };

  const subtotal = getSubtotal();
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const deliveryFee = subtotal > 0 ? 40 : 0;
  const platformFee = subtotal > 0 ? 10 : 0;
  const total = subtotal - discountAmount + deliveryFee + platformFee;

  const handleCheckoutSubmit = () => {
    if (cartItems.length === 0) return;
    onCheckout(deliveryAddress);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/30 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative bg-white/85 backdrop-blur-xl w-full max-w-lg rounded-3xl border border-white/60 shadow-2xl overflow-hidden animate-fadeIn flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-white/40 px-6 py-4.5 border-b border-white/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-emerald-600" />
            <span className="text-base font-extrabold text-slate-900 uppercase tracking-tight font-display">Your Food Basket</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-white/60 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh] space-y-6 scrollbar-thin">
          
          {/* Restaurant Context */}
          {restaurant && (
            <div className="p-4 rounded-2xl border border-white/80 bg-white/40 shadow-xs flex justify-between items-center">
              <div>
                <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider font-mono">Ordering From</p>
                <h4 className="text-sm font-extrabold text-slate-900 mt-0.5">{restaurant.name}</h4>
              </div>

              <div className="flex items-center gap-1.5 bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-md shadow-emerald-100 shrink-0">
                <ShieldCheck className="w-4 h-4" />
                <span>Score: {restaurant.safetyScore}</span>
              </div>
            </div>
          )}

          {/* Safety Penalty Index Warning */}
          {restaurant && restaurant.safetyScore < 70 && (
            <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold rounded-xl flex items-start gap-2 shadow-xs">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-amber-900">LOW HYGIENE SCORE PENALTY</p>
                <p className="text-slate-600 mt-0.5 text-[11px] leading-normal font-medium">
                  Your trust index multiplier is <strong>{parseFloat((restaurant.safetyScore/75).toFixed(2))}x</strong>. Ordering from clean restaurants boosts your account safety profile!
                </p>
              </div>
            </div>
          )}

          {/* Cart items list */}
          <div className="space-y-3">
            {cartItems.map((item) => (
              <div key={item.menuItem.id} className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-3">
                  <img
                    src={item.menuItem.image}
                    alt={item.menuItem.name}
                    className="w-12 h-12 rounded-xl object-cover shrink-0"
                  />
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">{item.menuItem.name}</h5>
                    <span className="text-[10px] font-mono font-bold text-slate-400">
                      ₹{item.menuItem.price} × {item.quantity}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 border border-slate-200 bg-white/50 px-2 py-1 rounded-xl">
                  <button
                    onClick={() => onUpdateQuantity(item.menuItem.id, -1)}
                    className="text-slate-500 hover:text-emerald-600 font-extrabold px-1 text-sm cursor-pointer"
                  >
                    -
                  </button>
                  <span className="text-xs font-black text-slate-800 w-4 text-center">{item.quantity}</span>
                  <button
                    onClick={() => onUpdateQuantity(item.menuItem.id, 1)}
                    className="text-slate-500 hover:text-emerald-600 font-extrabold px-1 text-sm cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}

            {cartItems.length === 0 && (
              <div className="py-12 text-center text-slate-400 bg-white/20 border border-dashed border-slate-300 rounded-2xl">
                <ShoppingBag className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                <p className="text-sm font-semibold">Your basket is currently empty.</p>
                <p className="text-xs text-slate-500 mt-1 font-medium">Explore our restaurants to add dishes.</p>
              </div>
            )}
          </div>

          {cartItems.length > 0 && (
            <>
              {/* Delivery Address */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                  Delivery Address
                </label>
                <div className="flex gap-2 bg-white/70 border border-slate-200 rounded-xl p-3">
                  <MapPin className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full bg-transparent text-xs text-slate-800 focus:outline-none placeholder-slate-400 font-semibold"
                    placeholder="Enter your delivery location..."
                  />
                </div>
              </div>

              {/* Coupon code form */}
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Ticket className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Enter Coupon (TRUSTSAFE)"
                    className="w-full text-xs bg-white/70 border border-slate-200 rounded-xl pl-9 pr-3 py-3 focus:outline-none focus:border-emerald-500 font-mono text-slate-800 placeholder-slate-400 uppercase font-bold"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-white/80 hover:bg-slate-50 text-slate-700 font-bold text-xs px-5 rounded-xl border border-slate-200 cursor-pointer shadow-xs transition duration-200"
                >
                  Apply
                </button>
              </form>

              {couponMsg && (
                <p className={`text-[11px] font-bold ${discountPercent > 0 ? "text-emerald-600" : "text-red-600"}`}>
                  {couponMsg}
                </p>
              )}

              {/* Order total list summary */}
              <div className="space-y-2 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500">
                <div className="flex justify-between">
                  <span>Basket Subtotal</span>
                  <span className="text-slate-800">₹{subtotal}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>Coupon Discount</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Sanitary Packaging & Delivery</span>
                  <span className="text-slate-800">₹{deliveryFee}</span>
                </div>
                <div className="flex justify-between">
                  <span>TrustBite Platform Fee</span>
                  <span className="text-slate-800">₹{platformFee}</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-3 text-sm font-extrabold text-slate-950">
                  <span>Grand Total</span>
                  <span className="text-emerald-600 text-base font-extrabold font-mono">₹{total}</span>
                </div>
              </div>
            </>
          )}

        </div>

        {/* Footer Actions */}
        {cartItems.length > 0 && (
          <div className="bg-white/40 px-6 py-4 border-t border-white/40 flex justify-end gap-3 shadow-inner">
            <button
              onClick={onClose}
              className="bg-transparent border border-slate-200 text-slate-500 font-bold text-xs px-4 py-3 rounded-xl hover:bg-slate-100 cursor-pointer transition"
            >
              Cancel
            </button>
            <button
              onClick={handleCheckoutSubmit}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-6 py-3 rounded-xl shadow-md shadow-emerald-100 cursor-pointer flex items-center gap-1.5 transition"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Confirm & Place Order</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
