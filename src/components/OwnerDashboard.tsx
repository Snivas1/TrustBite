import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  Upload,
  Calendar,
  Layers,
  Sparkles,
  FileBadge,
  ChevronRight,
  User,
  ShieldAlert,
  Image as ImageIcon,
  DollarSign,
  Briefcase,
  Activity,
  History,
  Clock,
  RotateCw
} from "lucide-react";
import { Restaurant, Order, Complaint, KitchenEvidence, Inspection } from "../types";

interface OwnerDashboardProps {
  restaurantId: string;
  onUploadEvidence: (image: string, uploadedBy: string) => void;
  onVerifyFssai: (licenseNum: string) => void;
  onRequestReinspection: () => void;
  complaints: Complaint[];
  evidence: KitchenEvidence[];
}

export default function OwnerDashboard({
  restaurantId,
  onUploadEvidence,
  onVerifyFssai,
  onRequestReinspection,
  complaints,
  evidence,
}: OwnerDashboardProps) {
  const [ownerData, setOwnerData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [fssaiInput, setFssaiInput] = useState("");
  const [verifyingFssai, setVerifyingFssai] = useState(false);
  const [fssaiMsg, setFssaiMsg] = useState("");
  const [reinspecting, setReinspecting] = useState(false);
  const [reinspectMsg, setReinspectMsg] = useState("");

  // Preset images for kitchen evidence upload demo
  const presetKitchens = [
    { name: "Daily Prep Station", url: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=400&auto=format&fit=crop&q=80" },
    { name: "Cold Storage Room", url: "https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=400&auto=format&fit=crop&q=80" },
    { name: "Dish Sanitation Deck", url: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=400&auto=format&fit=crop&q=80" },
    // This is the DUPLICATE image url to test AI fraud detection!
    { name: "Spice Route Duplicate (TEST FRAUD DETECTION)", url: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=400&auto=format&fit=crop&q=80", isDuplicate: true },
  ];

  const fetchOwnerMetrics = async () => {
    try {
      const res = await fetch(`/api/owner/metrics/${restaurantId}`);
      const data = await res.json();
      setOwnerData(data);
    } catch (err) {
      console.error("Failed to load owner data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwnerMetrics();
  }, [restaurantId, evidence, complaints]);

  const handleFssaiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fssaiInput.length !== 14 || isNaN(Number(fssaiInput))) {
      setFssaiMsg("FSSAI License must be a valid 14-digit code.");
      return;
    }

    setVerifyingFssai(true);
    setFssaiMsg("");

    setTimeout(async () => {
      try {
        const res = await fetch("/api/fssai/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ licenseNumber: fssaiInput, restaurantId }),
        });
        const data = await res.json();
        if (data.status === "verified") {
          setFssaiMsg("FSSAI central repository confirmed license status active!");
          onVerifyFssai(fssaiInput);
          fetchOwnerMetrics();
        } else {
          setFssaiMsg(data.error || "FSSAI registration check failed.");
        }
      } catch (err) {
        setFssaiMsg("Verification endpoint unavailable.");
      } finally {
        setVerifyingFssai(false);
      }
    }, 1500);
  };

  const handleUploadClick = (imageUrl: string, isDuplicate = false) => {
    onUploadEvidence(imageUrl, "Chef Owner Vikram");
    // Trigger local reload after short timeout
    setTimeout(() => {
      fetchOwnerMetrics();
    }, 1000);
  };

  const handleReinspectClick = () => {
    setReinspecting(true);
    setReinspectMsg("Scheduling Government Auditor. Re-inspecting...");
    
    onRequestReinspection();

    setTimeout(() => {
      setReinspecting(false);
      setReinspectMsg("Inspection Scheduled! Safe standard recalculation initiated.");
      fetchOwnerMetrics();
    }, 15000);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-gray-500 max-w-lg mx-auto">
        <RotateCw className="w-10 h-10 animate-spin text-emerald-500 mx-auto mb-4" />
        <p className="text-sm font-semibold">Loading Restaurant Portal Metrix...</p>
      </div>
    );
  }

  const { restaurant, revenue, ordersCount, activeComplaints, pastInspections, orders } = ownerData;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Upper Brand Info and status warnings */}
      <div className="bg-white/40 backdrop-blur-md border border-white/60 rounded-3xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono font-extrabold text-emerald-700 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-xl uppercase tracking-wider">
            Owner Management Dashboard
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-2 font-display">{restaurant.name}</h2>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">{restaurant.address}</p>
        </div>

        {/* Dynamic Badge Display */}
        <div className="flex gap-4">
          <div className="bg-slate-900 border border-slate-800 px-5 py-3 rounded-2xl shadow-inner text-white flex items-center gap-4">
            <div>
              <span className="block text-[8px] font-mono text-gray-400 font-bold uppercase tracking-wider">
                SAFETY INDEX
              </span>
              <span className={`text-xs font-bold ${
                restaurant.safetyScore >= 90 ? "text-emerald-400" : "text-amber-400"
              }`}>
                {restaurant.safetyScore >= 90 ? "Premium Compliant" : "Needs Auditing"}
              </span>
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black text-slate-900 ${
              restaurant.safetyScore >= 90 ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
            }`}>
              {restaurant.safetyScore}
            </div>
          </div>
        </div>
      </div>

      {/* WARNING NOTICES if score drops or license expired */}
      {restaurant.trustBadgeStatus === "suspended" && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-2xl flex items-start gap-3 animate-pulse">
          <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-red-900 font-mono">
              IMPORTANT NOTICE: HYGIENE BADGE SUSPENDED
            </h4>
            <p className="text-xs text-red-700/90 mt-0.5 leading-normal font-semibold">
              Your safety score fell below 60 or our AI Fraud detector flagged duplicate kitchen uploads. Your "HYGIENE TRUST" badge has been suspended in search listings. Update fresh kitchen photos or request a FSSAI auditor re-inspection to clear warnings!
            </p>
          </div>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Metric 1 */}
        <div className="bg-white/40 backdrop-blur-md border border-white/60 p-5 rounded-2xl shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-600 rounded-2xl border border-emerald-500/20">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-mono font-extrabold text-slate-400 uppercase">Total Revenue</span>
            <span className="text-xl font-black text-slate-900 mt-0.5">₹{revenue}</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white/40 backdrop-blur-md border border-white/60 p-5 rounded-2xl shadow-xs flex items-center gap-4">
          <div className="p-3 bg-teal-500/10 text-teal-600 rounded-2xl border border-teal-500/20">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-mono font-extrabold text-slate-400 uppercase">Orders Served</span>
            <span className="text-xl font-black text-slate-900 mt-0.5">{ordersCount}</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white/40 backdrop-blur-md border border-white/60 p-5 rounded-2xl shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 text-amber-600 rounded-2xl border border-amber-500/20">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-mono font-extrabold text-slate-400 uppercase">Active Complaints</span>
            <span className="text-xl font-black text-slate-900 mt-0.5">{activeComplaints.length}</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white/40 backdrop-blur-md border border-white/60 p-5 rounded-2xl shadow-xs flex items-center gap-4">
          <div className={`p-3 rounded-2xl border ${restaurant.fssaiStatus === "verified" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" : "bg-red-500/10 text-red-500 border-red-500/20"}`}>
            <FileBadge className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-mono font-extrabold text-slate-400 uppercase">FSSAI Status</span>
            <span className="text-xl font-black text-slate-900 mt-0.5 uppercase text-xs">
              {restaurant.fssaiStatus}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Interactive Operations Column Left */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Upload Kitchen photo section */}
          <div className="bg-white/40 backdrop-blur-md border border-white/60 rounded-3xl p-6 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 font-display">
                Submit Kitchen Safety Evidence
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                Upload your daily station photo to keep evidence score at 100%. Demo presets are provided below.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {presetKitchens.map((preset, idx) => (
                <div key={idx} className="bg-white/50 border border-slate-100 rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs">
                  <div className="relative h-28 overflow-hidden bg-slate-100">
                    <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                    {preset.isDuplicate && (
                      <div className="absolute top-2 right-2 bg-red-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-md animate-pulse">
                        TEST FRAUD DETECTION DUPLICATE
                      </div>
                    )}
                  </div>
                  <div className="p-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">{preset.name}</span>
                    <button
                      onClick={() => handleUploadClick(preset.url, preset.isDuplicate)}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-xl border ${
                        preset.isDuplicate 
                          ? "bg-red-50 text-red-700 border-red-200 hover:bg-red-100" 
                          : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                      } cursor-pointer transition-colors shadow-xs`}
                    >
                      {preset.isDuplicate ? "Forge Image" : "Upload"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Submitting FSSAI Government Registration license */}
          <div className="bg-white/40 backdrop-blur-md border border-white/60 rounded-3xl p-6 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 font-display">
                Register or Renew FSSAI Government License
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                Submit your 14-digit central license registry number to verify status.
              </p>
            </div>

            <form onSubmit={handleFssaiSubmit} className="flex gap-2 max-w-md">
              <input
                type="text"
                maxLength={14}
                value={fssaiInput}
                onChange={(e) => setFssaiInput(e.target.value)}
                placeholder="Enter 14-digit License (e.g. 11223043000561)"
                className="w-full text-xs bg-white/70 border border-slate-200 rounded-xl px-3 py-3 focus:outline-none focus:border-emerald-500 font-mono text-slate-800 placeholder-slate-400 uppercase font-bold"
              />
              <button
                type="submit"
                disabled={verifyingFssai}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-6 py-3 rounded-xl shrink-0 cursor-pointer shadow-md shadow-emerald-100 transition"
              >
                {verifyingFssai ? "Verifying..." : "Verify FSSAI"}
              </button>
            </form>

            {fssaiMsg && (
              <p className="text-[11px] font-bold text-emerald-600">
                {fssaiMsg}
              </p>
            )}
          </div>

          {/* Past Audits Timeline List */}
          <div className="bg-white/40 backdrop-blur-md border border-white/60 rounded-3xl p-6 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 font-display">
                FSSAI Inspection Reports & Audits History
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                Archive of past inspections completed for your restaurant.
              </p>
            </div>

            <div className="space-y-4">
              {pastInspections.map((insp: any) => (
                <div key={insp.id} className="bg-white/50 border border-slate-100 p-4 rounded-2xl text-xs space-y-2 shadow-xs">
                  <div className="flex justify-between font-bold">
                    <span className="text-slate-500">{insp.date}</span>
                    <span className={insp.status === "passed" ? "text-emerald-600 font-extrabold" : "text-red-500 font-extrabold"}>
                      HYGIENE SCORE: {insp.score}/100
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed font-semibold">
                    "{insp.reportSummary}"
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Dashboard Right Actions Column */}
        <div className="space-y-8">
          
          {/* Re-inspection scheduling card */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-3xl p-6 shadow-lg shadow-emerald-100 space-y-4 relative overflow-hidden">
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-xl" />
            
            <div>
              <Sparkles className="w-8 h-8 text-white mb-2" />
              <h4 className="text-base font-extrabold uppercase tracking-tight">Request Emergency Re-Inspection</h4>
              <p className="text-xs text-white/80 mt-1 leading-normal">
                If your badge is suspended or you've solved active user complaints, trigger an FSSAI auditor sweep.
              </p>
            </div>

            <button
              onClick={handleReinspectClick}
              disabled={reinspecting}
              className="w-full bg-white text-emerald-700 font-extrabold text-xs py-3 rounded-xl shadow-md hover:bg-emerald-50 cursor-pointer transition-colors"
            >
              {reinspecting ? "Inspector Swabbing Kitchen..." : "Schedule Audit Now"}
            </button>

            {reinspectMsg && (
              <p className="text-[10px] font-mono text-center text-emerald-100 bg-emerald-900/40 p-2 rounded-lg border border-emerald-500/20">
                {reinspectMsg}
              </p>
            )}

            {reinspecting && (
              <p className="text-[9px] text-white/80 italic text-center font-medium">
                *Note: Simulated inspector will complete verification and elevate safety score in 15 seconds.
              </p>
            )}
          </div>

          {/* Active Complaints Log panel */}
          <div className="bg-white/40 backdrop-blur-md border border-white/60 rounded-3xl p-6 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 font-display">
                Active Customer Complaints
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                Active tickets impacting your live safety score.
              </p>
            </div>

            <div className="space-y-3 max-h-[350px] overflow-y-auto scrollbar-thin">
              {activeComplaints.map((comp: any) => (
                <div key={comp.id} className="border border-amber-200 bg-amber-50 p-3 rounded-2xl text-xs space-y-1.5 shadow-xs">
                  <div className="flex justify-between items-center text-[10px] font-extrabold text-amber-700">
                    <span className="uppercase">{comp.category}</span>
                    <span>{new Date(comp.timestamp).toLocaleDateString()}</span>
                  </div>
                  <p className="text-slate-700 font-semibold">"{comp.description}"</p>
                </div>
              ))}

              {activeComplaints.length === 0 && (
                <p className="text-xs text-center text-slate-400 py-6 font-semibold">
                  No active complaints found. Perfect cleanliness record!
                </p>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
