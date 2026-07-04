import React, { useEffect, useState } from "react";
import { CheckCircle, Clock, Phone, User, ShieldCheck, MapPin, Navigation } from "lucide-react";
import { Order } from "../types";
import RiderChat from "./RiderChat";

interface OrderTrackerProps {
  order: Order;
  onClose: () => void;
  customerId: string;
  customerName: string;
}

export default function OrderTracker({ order, onClose, customerId, customerName }: OrderTrackerProps) {
  const [activeStep, setActiveStep] = useState(1);

  // Keep tracking status updates reactively
  useEffect(() => {
    const statusMap = {
      confirmed: 1,
      preparing: 2,
      picked_up: 3,
      out_for_delivery: 4,
      delivered: 5,
    };
    setActiveStep(statusMap[order.status] || 1);
  }, [order.status]);

  const steps = [
    { label: "Order Confirmed", desc: "Restaurant verified receipt" },
    { label: "Sanitary Prep", desc: "Staff preparing with active safety logs" },
    { label: "Food Picked Up", desc: "Inspected and sealed by partner" },
    { label: "Out for Delivery", desc: "Partner carrying hot insulated bag" },
    { label: "Arrived & Served", desc: "Delivered securely to your doorstep" },
  ];

  // Helper coordinate rendering for our gorgeous mock map
  const getMockCoordinates = (status: string) => {
    switch (status) {
      case "confirmed":
        return { rider: { top: "80%", left: "20%" }, rest: { top: "80%", left: "20%" } };
      case "preparing":
        return { rider: { top: "78%", left: "25%" }, rest: { top: "80%", left: "20%" } };
      case "picked_up":
        return { rider: { top: "80%", left: "20%" }, rest: { top: "80%", left: "20%" } };
      case "out_for_delivery":
        return { rider: { top: "45%", left: "48%" }, rest: { top: "80%", left: "20%" } };
      case "delivered":
        return { rider: { top: "15%", left: "75%" }, rest: { top: "80%", left: "20%" } };
      default:
        return { rider: { top: "80%", left: "20%" }, rest: { top: "80%", left: "20%" } };
    }
  };

  const mapCoords = getMockCoordinates(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      
      {/* Upper Status summary card */}
      <div className="bg-white/40 backdrop-blur-md border border-white/60 rounded-3xl p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] font-mono font-extrabold text-emerald-700 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-xl uppercase tracking-wider">
            Live Order Tracking
          </span>
          <h2 className="text-xl font-extrabold text-slate-900 mt-2 font-display">Order #{order.id}</h2>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">From: <strong className="text-slate-800">{order.restaurantName}</strong></p>
        </div>

        <div className="flex items-center gap-5">
          <div className="text-right">
            <span className="block text-[10px] font-mono font-extrabold text-slate-400 uppercase">ESTIMATED ARRIVAL</span>
            <span className="text-xl font-black text-emerald-600 flex items-center gap-1 mt-0.5">
              <Clock className="w-5 h-5 text-emerald-500 shrink-0" />
              {order.status === "delivered" ? "Delivered" : `${order.eta} Mins`}
            </span>
          </div>

          <div className="border-l border-slate-200/60 pl-5 text-right">
            <span className="block text-[10px] font-mono font-extrabold text-slate-400 uppercase">SAFETY INDEX MULTIPLIER</span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1.5 rounded-xl inline-block mt-0.5 shadow-xs">
              🛡️ {order.safetyIndexImpact}x
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Timeline Tracking Steps Left */}
        <div className="lg:col-span-1 bg-white/40 backdrop-blur-md border border-white/60 rounded-3xl p-6 shadow-xs space-y-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
            Safety Delivery Milestones
          </h3>

          <div className="relative border-l-2 border-slate-100 pl-5 ml-2.5 space-y-6 text-xs">
            {steps.map((step, idx) => {
              const stepNum = idx + 1;
              const isPassed = activeStep > stepNum;
              const isCurrent = activeStep === stepNum;

              return (
                <div key={idx} className="relative">
                  {/* Indicator icon */}
                  <div className={`absolute -left-[30px] top-0 w-5 h-5 rounded-full flex items-center justify-center border text-[10px] font-black transition-all ${
                    isPassed
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : isCurrent
                      ? "bg-emerald-500/10 border-emerald-600 text-emerald-700 animate-pulse"
                      : "bg-slate-50 border-slate-200 text-slate-400"
                  }`}>
                    {isPassed ? "✓" : stepNum}
                  </div>

                  <div>
                    <h4 className={`font-bold ${isCurrent ? "text-emerald-700" : isPassed ? "text-slate-900" : "text-slate-400"}`}>
                      {step.label}
                    </h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed font-semibold">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mock visual map and rider profile right */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Animated Mock Map */}
          <div className="relative h-64 bg-slate-950 rounded-3xl border border-slate-800 shadow-inner overflow-hidden flex items-center justify-center">
            {/* Map styling grid lines */}
            <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:14px_24px]" />
            
            {/* Visual Route Path Line */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
              <path
                d="M 120 180 Q 250 120, 480 50"
                fill="none"
                stroke="#10b981"
                strokeWidth="4"
                strokeDasharray="5"
                className="animate-[dash_2s_linear_infinite]"
              />
            </svg>

            {/* Restaurant Marker */}
            <div
              style={{ top: "70%", left: "15%" }}
              className="absolute flex flex-col items-center -translate-x-1/2 -translate-y-1/2 shrink-0 z-10"
            >
              <div className="bg-emerald-600 border-2 border-slate-900 p-1.5 rounded-xl shadow-md text-white text-xs">
                🏢
              </div>
              <span className="text-[9px] font-extrabold text-white bg-slate-900/80 px-2 py-0.5 rounded-md mt-1 font-mono uppercase whitespace-nowrap border border-white/10">
                {order.restaurantName}
              </span>
            </div>

            {/* Rider marker position */}
            <div
              style={{ top: mapCoords.rider.top, left: mapCoords.rider.left }}
              className="absolute flex flex-col items-center -translate-x-1/2 -translate-y-1/2 shrink-0 z-20 transition-all duration-1000"
            >
              <div className="bg-emerald-500 border-2 border-white p-2 rounded-full shadow-[0_0_15px_rgba(52,211,153,0.5)] text-white text-xs animate-bounce">
                🛵
              </div>
              <span className="text-[9px] font-extrabold text-emerald-400 bg-slate-950/90 px-2 py-0.5 rounded-md mt-1 font-mono uppercase whitespace-nowrap border border-emerald-500/20">
                Rider En Route
              </span>
            </div>

            {/* Customer Destination marker */}
            <div
              style={{ top: "15%", left: "75%" }}
              className="absolute flex flex-col items-center -translate-x-1/2 -translate-y-1/2 shrink-0 z-10"
            >
              <div className="bg-emerald-600 border-2 border-slate-900 p-1.5 rounded-xl shadow-md text-white text-xs">
                🏠
              </div>
              <span className="text-[9px] font-extrabold text-white bg-slate-900/80 px-2 py-0.5 rounded-md mt-1 font-mono uppercase whitespace-nowrap border border-white/10">
                Your House
              </span>
            </div>
          </div>

          {/* Delivery partner representative profile info */}
          <div className="bg-white/40 backdrop-blur-md border border-white/60 rounded-3xl p-5 shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 rounded-full flex items-center justify-center text-lg font-black shrink-0">
                👤
              </div>
              <div>
                <p className="text-[10px] font-mono font-extrabold text-slate-400 uppercase tracking-wider">
                  Verified Delivery Representative
                </p>
                <h4 className="text-sm font-extrabold text-slate-900 mt-0.5">{order.deliveryPartner}</h4>
                <div className="flex items-center gap-1.5 mt-0.5 text-xs text-emerald-600 font-bold">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Vaccinated & Sanitary Checked</span>
                </div>
              </div>
            </div>

            <a
              href={`tel:${order.partnerPhone}`}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-4 py-3 rounded-xl shadow-md shadow-emerald-100 transition cursor-pointer"
            >
              <Phone className="w-4 h-4" />
              <span>Call Rider</span>
            </a>
          </div>

          {/* Secure Rider Chat */}
          <RiderChat 
            order={order} 
            customerId={customerId} 
            customerName={customerName} 
          />

          {/* Button back */}
          <button
            onClick={onClose}
            className="w-full bg-white/40 backdrop-blur-sm border border-slate-200 text-slate-700 font-extrabold text-xs py-3.5 rounded-xl cursor-pointer hover:bg-white/70 transition"
          >
            Back to Restaurant Listing
          </button>
        </div>

      </div>
    </div>
  );
}
