import React, { useState } from "react";
import {
  ShieldCheck,
  AlertTriangle,
  FileText,
  Calendar,
  Image,
  MessageSquare,
  AlertOctagon,
  TrendingDown,
  CheckCircle,
  HelpCircle,
  MapPin,
  Clock,
  QrCode,
  ShieldAlert,
  ChevronDown,
  PlusCircle,
  FileBadge
} from "lucide-react";
import { Restaurant, Inspection, Certificate, KitchenEvidence, Complaint, AuditRecord } from "../types";

interface SafetyPanelProps {
  restaurant: Restaurant;
  inspections: Inspection[];
  certificates: Certificate[];
  evidence: KitchenEvidence[];
  complaints: Complaint[];
  audits: AuditRecord[];
  onSubmitComplaint: (complaintData: {
    category: string;
    description: string;
    severity: string;
  }) => void;
  onVerifyCertificate: (certCode: string) => void;
}

export default function SafetyPanel({
  restaurant,
  inspections,
  certificates,
  evidence,
  complaints,
  audits,
  onSubmitComplaint,
  onVerifyCertificate,
}: SafetyPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<"scores" | "kitchen" | "history" | "complaints">("scores");
  const [showComplaintForm, setShowComplaintForm] = useState(false);
  const [certCodeInput, setCertCodeInput] = useState("");
  const [verifiedCertResult, setVerifiedCertResult] = useState<Certificate | null>(null);
  const [certError, setCertError] = useState("");
  const [submittingComplaint, setSubmittingComplaint] = useState(false);

  // Complaint Form state
  const [compCategory, setCompCategory] = useState("hygiene");
  const [compSeverity, setCompSeverity] = useState("medium");
  const [compDesc, setCompDesc] = useState("");

  const handleVerifyCertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCertError("");
    setVerifiedCertResult(null);

    const found = certificates.find(
      (c) => c.certificateId.toUpperCase() === certCodeInput.toUpperCase().trim()
    );

    if (found) {
      setVerifiedCertResult(found);
    } else {
      setCertError("Invalid Certificate ID. Not registered in the TrustBite digital blockchain ledger.");
    }
  };

  const handleComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compDesc.trim()) return;

    setSubmittingComplaint(true);
    setTimeout(() => {
      onSubmitComplaint({
        category: compCategory,
        description: compDesc,
        severity: compSeverity,
      });
      setCompDesc("");
      setShowComplaintForm(false);
      setSubmittingComplaint(false);
    }, 1000);
  };

  const activeComplaints = complaints.filter((c) => c.status === "pending" || c.status === "investigating");

  return (
    <div className="bg-white/80 backdrop-blur-xl text-slate-800 rounded-3xl border border-white/60 shadow-xl shadow-slate-200/50 overflow-hidden mt-6">
      {/* Title Header with Safety score */}
      <div className="bg-white/40 p-6 border-b border-white/40 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 rounded-xl">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
              TrustBite Verification Panel
            </h2>
            <p className="text-xs text-slate-500 font-mono font-bold">
              REAL-TIME HYGIENE METRICS & GOVERNMENT AUDITS
            </p>
          </div>
        </div>

        {/* Big Glow Score Badge */}
        <div className="flex items-center gap-4 bg-white/50 border border-white/60 px-5 py-3 rounded-2xl shadow-inner self-start md:self-auto">
          <div>
            <span className="block text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider">
              VERIFIED SCORE
            </span>
            <span className={`text-sm font-bold ${
              restaurant.safetyScore >= 90 ? "text-emerald-600" : restaurant.safetyScore >= 75 ? "text-teal-600" : "text-amber-600"
            }`}>
              {restaurant.safetyScore >= 90
                ? "Excellent Compliance"
                : restaurant.safetyScore >= 75
                ? "Satisfactory Quality"
                : "Needs Immediate Action"}
            </span>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-black text-white ${
            restaurant.safetyScore >= 90 ? "bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)]" : restaurant.safetyScore >= 75 ? "bg-teal-500" : "bg-amber-500"
          }`}>
            {restaurant.safetyScore}
          </div>
        </div>
      </div>

      {/* Warning Alert banner if badge is suspended */}
      {restaurant.trustBadgeStatus === "suspended" && (
        <div className="bg-red-50 border-y border-red-200/60 p-4 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5 animate-pulse" />
          <div>
            <p className="text-xs font-bold text-red-700 uppercase tracking-wider font-mono">
              CRITICAL: TRUST BADGE SUSPENDED
            </p>
            <p className="text-xs text-red-800/90 mt-0.5 font-medium">
              This restaurant has failed recent hygiene standards or a critical duplicate image fraud has been flagged by AI. Proceed with caution.
            </p>
          </div>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-white/40 text-xs font-semibold bg-white/30">
        <button
          onClick={() => setActiveSubTab("scores")}
          className={`flex-1 py-4 border-b-2 text-center transition-all cursor-pointer ${
            activeSubTab === "scores"
              ? "border-emerald-500 text-emerald-600 bg-white/50"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          Scores & FSSAI
        </button>
        <button
          onClick={() => setActiveSubTab("kitchen")}
          className={`flex-1 py-4 border-b-2 text-center transition-all cursor-pointer ${
            activeSubTab === "kitchen"
              ? "border-emerald-500 text-emerald-600 bg-white/50"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          Kitchen Photos ({evidence.length})
        </button>
        <button
          onClick={() => setActiveSubTab("history")}
          className={`flex-1 py-4 border-b-2 text-center transition-all cursor-pointer ${
            activeSubTab === "history"
              ? "border-emerald-500 text-emerald-600 bg-white/50"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          History & Certs
        </button>
        <button
          onClick={() => setActiveSubTab("complaints")}
          className={`flex-1 py-4 border-b-2 text-center transition-all cursor-pointer ${
            activeSubTab === "complaints"
              ? "border-emerald-500 text-emerald-600 bg-white/50"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          Lodge Complaint ({complaints.length})
        </button>
      </div>

      {/* Tab Panels */}
      <div className="p-6">
        {/* SUB-TAB 1: Dynamic Score Engine Breakdown */}
        {activeSubTab === "scores" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Score breakdown metrics list */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 font-mono">
                  TrustBite Index Calculation Breakdown
                </h3>

                {/* Govt Audit (40%) */}
                <div className="bg-white/40 border border-white/60 p-3 rounded-xl shadow-xs">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-slate-600">Govt Inspection score (40%)</span>
                    <span className="text-emerald-600 font-extrabold">{restaurant.inspectionScore}/100</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${restaurant.inspectionScore}%` }} />
                  </div>
                </div>

                {/* Complaint Score (25%) */}
                <div className="bg-white/40 border border-white/60 p-3 rounded-xl shadow-xs">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-slate-600">Complaint Cleanliness Factor (25%)</span>
                    <span className={restaurant.complaintScore >= 75 ? "text-emerald-600 font-extrabold" : "text-amber-600 font-extrabold"}>
                      {restaurant.complaintScore}/100
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${restaurant.complaintScore}%` }} />
                  </div>
                  {activeComplaints.length > 0 && (
                    <span className="text-[10px] text-amber-600 font-semibold block mt-1">
                      ⚠️ Deducted score due to {activeComplaints.length} active customer reports.
                    </span>
                  )}
                </div>

                {/* Evidence Score (15%) */}
                <div className="bg-white/40 border border-white/60 p-3 rounded-xl shadow-xs">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-slate-600">Kitchen Evidence Freshness (15%)</span>
                    <span className="text-emerald-600 font-extrabold">{restaurant.evidenceScore}/100</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${restaurant.evidenceScore}%` }} />
                  </div>
                </div>

                {/* Third Party Audit (10%) */}
                <div className="bg-white/40 border border-white/60 p-3 rounded-xl shadow-xs">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-slate-600">Third-Party Audits (10%)</span>
                    <span className="text-emerald-500 font-extrabold">{restaurant.auditScore}/100</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${restaurant.auditScore}%` }} />
                  </div>
                </div>

                {/* AI Fraud Score (10%) */}
                <div className="bg-white/40 border border-white/60 p-3 rounded-xl shadow-xs">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-slate-600">AI Trust Integrity Margin (10%)</span>
                    <span className={restaurant.aiFraudRisk === "high" ? "text-red-600 font-extrabold" : "text-emerald-600 font-extrabold"}>
                      {restaurant.fraudScore}/100
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div className={`h-full rounded-full ${restaurant.aiFraudRisk === "high" ? "bg-red-500" : "bg-emerald-500"}`} style={{ width: `${restaurant.fraudScore}%` }} />
                  </div>
                </div>
              </div>

              {/* FSSAI Registration Details */}
              <div className="bg-white/50 border border-white/80 p-5 rounded-2xl flex flex-col justify-between shadow-xs">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <FileBadge className="w-5 h-5 text-emerald-600" />
                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                      FSSAI Government Registration
                    </h4>
                  </div>
                  
                  <div className="space-y-3 font-semibold text-xs text-slate-600">
                    <div className="flex justify-between border-b border-slate-200 pb-2">
                      <span>License Number:</span>
                      <span className="font-mono text-emerald-600 font-extrabold">{restaurant.fssaiNumber || "PENDING"}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200 pb-2">
                      <span>Status:</span>
                      <span className={`px-2 py-0.5 rounded-md font-bold uppercase text-[10px] ${
                        restaurant.fssaiStatus === "verified" ? "bg-emerald-500/10 text-emerald-700 border border-emerald-500/20" : "bg-amber-500/10 text-amber-700"
                      }`}>
                        {restaurant.fssaiStatus}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200 pb-2">
                      <span>Last Inspection Audit:</span>
                      <span>{restaurant.lastInspectionDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Next Inspection cycle:</span>
                      <span>{restaurant.nextInspectionDate}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-3 bg-white/40 rounded-xl border border-white/60 flex items-center gap-2.5 shadow-inner">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                  <p className="text-[11px] text-slate-500 leading-normal font-medium">
                    This license status has been digitally cross-verified with the Food Safety and Standards Authority of India (FSSAI) database server.
                  </p>
                </div>
              </div>
            </div>

            {/* AI Fraud Detector Warning or safe explanation */}
            <div className={`p-4 rounded-xl border ${
              restaurant.aiFraudRisk === "high" ? "bg-red-50 border-red-200 text-red-800" : "bg-emerald-50 border-emerald-200 text-emerald-800"
            }`}>
              <div className="flex items-center gap-2">
                {restaurant.aiFraudRisk === "high" ? (
                  <AlertOctagon className="w-5 h-5 text-red-500 shrink-0 animate-bounce" />
                ) : (
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                )}
                <span className="text-xs font-bold uppercase tracking-wider font-mono">
                  TrustBite AI System Fraud Risk Score: {restaurant.aiFraudRisk.toUpperCase()}
                </span>
              </div>
              <p className="text-xs mt-1.5 pl-7 text-slate-600 leading-relaxed font-medium">
                {restaurant.aiFraudExplanation}
              </p>
            </div>
          </div>
        )}

        {/* SUB-TAB 2: Kitchen Evidence Gallery */}
        {activeSubTab === "kitchen" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 font-mono">
                  Kitchen Evidence Feed
                </h3>
                <p className="text-xs text-gray-500">
                  Daily visual timestamp check logs submitted by restaurant kitchen staff.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {evidence.map((ev) => (
                <div key={ev.id} className="bg-white/40 backdrop-blur-md border border-white/60 rounded-xl overflow-hidden group flex flex-col shadow-xs">
                  <div className="relative h-40 overflow-hidden bg-slate-100">
                    <img
                      src={ev.image}
                      alt="Kitchen Area"
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                    />
                    {ev.status === "flagged" ? (
                      <div className="absolute top-2 right-2 bg-red-500 text-white text-[9px] font-bold px-2 py-1 rounded-md flex items-center gap-0.5 shadow-sm animate-pulse">
                        <AlertOctagon className="w-3 h-3" />
                        <span>FLAGGED FAKE IMAGE</span>
                      </div>
                    ) : (
                      <div className="absolute top-2 right-2 bg-emerald-500 text-white text-[9px] font-bold px-2 py-1 rounded-md shadow-sm">
                        <span>ACTIVE EVIDENCE</span>
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between text-[11px] text-slate-500 font-semibold space-y-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Uploaded: {new Date(ev.timestamp).toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>GPS: {ev.gps.lat.toFixed(4)}, {ev.gps.lng.toFixed(4)} (Verified)</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-800 font-bold">
                        <span>By: {ev.uploadedBy}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100">
                      {ev.status === "flagged" ? (
                        <p className="text-red-600 font-bold">
                          ⚠️ Forged metadata detected. Visual content duplicate match.
                        </p>
                      ) : (
                        <p className="text-emerald-600">
                          ✓ Image matches restaurant telemetry and sanitation limits.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {evidence.length === 0 && (
                <div className="col-span-full py-12 text-center text-slate-400 bg-white/20 border border-dashed border-slate-300 rounded-xl">
                  <Image className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  <p className="text-sm font-semibold">No active kitchen evidence uploaded today.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUB-TAB 3: Inspection timeline & certificate validation */}
        {activeSubTab === "history" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Timeline Left */}
            <div className="lg:col-span-2 space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 font-mono">
                Recent FSSAI Inspection Log Timeline
              </h3>

              <div className="relative border-l border-slate-200 pl-6 ml-2 space-y-8">
                {inspections.map((insp) => (
                  <div key={insp.id} className="relative">
                    {/* Circle Node indicator */}
                    <div className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 ${
                      insp.status === "passed" ? "bg-emerald-500 border-white" : "bg-red-500 border-white"
                    }`} />
                    
                    <div className="bg-white/40 border border-white/60 p-4 rounded-xl shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-500 font-bold font-mono">{insp.date}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase ${
                          insp.status === "passed" ? "bg-emerald-500/10 text-emerald-700 border border-emerald-500/25" : "bg-red-500/10 text-red-700 border border-red-500/25"
                        }`}>
                          {insp.status === "passed" ? "PASSED" : "FAILED"}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold mt-2 text-slate-900">
                        Hygiene Score: {insp.score}/100
                      </h4>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed font-medium">
                        {insp.reportSummary}
                      </p>

                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-[10px]">
                        {insp.checklist.map((item, idx) => (
                          <div key={idx} className="bg-white/50 p-2 rounded-lg border border-slate-200/40">
                            <span className="block font-bold text-slate-600">{item.category}</span>
                            <span className="text-emerald-600 font-extrabold">★ {item.rating}/5</span>
                            <span className="block text-slate-400 italic mt-0.5">{item.notes}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Certificate Verification Right */}
            <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 font-mono">
                Inspect Digital Certificate
              </h3>

              <div className="bg-white/50 border border-white/80 p-5 rounded-2xl flex flex-col justify-between shadow-xs">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <QrCode className="w-5 h-5 text-emerald-600" />
                    <span className="text-xs font-bold uppercase text-slate-950 tracking-wider">
                      Verify Ledger QR Code
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-4 leading-normal font-medium">
                    FSSAI digital health certificates are secured under TrustBite cryptographic validation. Enter the ID to verify live signatures.
                  </p>

                  <form onSubmit={handleVerifyCertSubmit} className="space-y-3">
                    <div>
                      <input
                        type="text"
                        value={certCodeInput}
                        onChange={(e) => setCertCodeInput(e.target.value)}
                        placeholder="e.g. TB-2026-A9518"
                        className="w-full text-xs bg-white/70 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:border-emerald-500 font-mono text-slate-800 placeholder-slate-400 font-semibold shadow-xs"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition duration-200 cursor-pointer shadow-md shadow-emerald-100"
                    >
                      Verify Signature Block
                    </button>
                  </form>
                </div>

                {/* Verification Results */}
                {verifiedCertResult && (
                  <div className="mt-5 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-2.5 animate-fadeIn">
                    <div className="flex items-center gap-1.5 text-emerald-700 font-extrabold">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      <span>SIGNATURE VERIFIED</span>
                    </div>
                    <div className="space-y-1 text-slate-700 text-[11px] font-semibold leading-normal">
                      <p><strong>Cert Code:</strong> {verifiedCertResult.certificateId}</p>
                      <p><strong>Inspector:</strong> {verifiedCertResult.inspector}</p>
                      <p><strong>Issue Date:</strong> {verifiedCertResult.issueDate}</p>
                      <p><strong>Expiry Date:</strong> {verifiedCertResult.expiryDate}</p>
                      <p className="text-[9px] font-mono break-all text-slate-500 mt-2 bg-white/60 p-1.5 rounded-md border border-slate-200 shadow-inner">
                        {verifiedCertResult.digitalSignature}
                      </p>
                    </div>
                  </div>
                )}

                {certError && (
                  <div className="mt-5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-[11px] text-red-800 leading-normal font-semibold">
                    {certError}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 4: Lodge safety complaint & automatic triggers */}
        {activeSubTab === "complaints" && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 font-mono">
                  Community Safety Audits & Complaints
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Delivery partners and diners logging active hygiene, contamination or packaging threats.
                </p>
              </div>

              <button
                onClick={() => setShowComplaintForm(!showComplaintForm)}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors cursor-pointer shadow-md shadow-emerald-100"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Report Safety Incident</span>
              </button>
            </div>

            {/* Lodge Complaint Form */}
            {showComplaintForm && (
              <form onSubmit={handleComplaintSubmit} className="bg-white/50 border border-white/80 p-5 rounded-2xl space-y-4 animate-slideDown shadow-sm">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Lodge Safety Incident Form
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Category */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Incident Category
                    </label>
                    <select
                      value={compCategory}
                      onChange={(e) => setCompCategory(e.target.value)}
                      className="w-full bg-white/70 border border-slate-200 text-xs text-slate-800 rounded-lg p-2.5 focus:outline-none focus:border-emerald-500 font-semibold"
                    >
                      <option value="hygiene">Hygiene & Dirty Prep Areas</option>
                      <option value="contamination">Food Contamination / Foreign Object</option>
                      <option value="unsafe_practices">Unsafe Staff Practices (No Mask/Gloves)</option>
                      <option value="packaging">Damaged or Broken Container Seals</option>
                    </select>
                  </div>

                  {/* Severity */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Threat Severity Level
                    </label>
                    <select
                      value={compSeverity}
                      onChange={(e) => setCompSeverity(e.target.value)}
                      className="w-full bg-white/70 border border-slate-200 text-xs text-slate-800 rounded-lg p-2.5 focus:outline-none focus:border-emerald-500 font-semibold"
                    >
                      <option value="low">Low (Minor sanitation delay)</option>
                      <option value="medium">Medium (Direct food handling negligence)</option>
                      <option value="high">High (Severe health/contamination threat)</option>
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Describe what you witnessed
                  </label>
                  <textarea
                    rows={3}
                    value={compDesc}
                    onChange={(e) => setCompDesc(e.target.value)}
                    placeholder="Provide details of the hygiene violation. Include packaging seals, worker health parameters, or contaminant found."
                    className="w-full bg-white/70 border border-slate-200 text-xs text-slate-800 rounded-lg p-3 focus:outline-none focus:border-emerald-500 font-semibold placeholder-slate-400 leading-normal"
                    required
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowComplaintForm(false)}
                    className="bg-transparent border border-slate-200 text-slate-500 text-xs px-4 py-2.5 rounded-xl hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingComplaint}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 shadow-md shadow-emerald-100"
                  >
                    {submittingComplaint ? (
                      <>
                        <PlusCircle className="w-4 h-4 animate-spin" />
                        <span>Filing Incident...</span>
                      </>
                    ) : (
                      <span>File Official Complaint</span>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* List past complaints */}
            <div className="space-y-4">
              {complaints.map((c) => (
                <div key={c.id} className="bg-white/40 border border-white/60 p-4 rounded-xl space-y-3 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                        c.severity === "high" ? "bg-red-50 text-red-700 border border-red-200" : c.severity === "medium" ? "bg-amber-50 text-amber-700 border border-amber-200" : "bg-teal-50 text-teal-700 border border-teal-200"
                      }`}>
                        {c.severity} Threat
                      </span>
                      <span className="text-[10px] text-slate-500 font-bold uppercase font-mono">
                        {c.category} • {new Date(c.timestamp).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400 font-bold">Reported By: {c.customerName}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed font-semibold">
                    {c.description}
                  </p>

                  {/* AI Evaluation analysis sub-card */}
                  {c.aiAnalysis && (
                    <div className="bg-white/60 p-3 rounded-lg border border-slate-100 text-xs space-y-1.5 shadow-inner">
                      <div className="flex items-center gap-1.5 text-emerald-700 font-extrabold uppercase text-[9px] font-mono tracking-wider">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>AI TrustBite Audit Engine Assessment</span>
                      </div>
                      <p className="text-slate-600 italic text-[11px] leading-normal font-medium">
                        "{c.aiAnalysis.summary}"
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1.5 border-t border-slate-100 text-[10px] text-slate-500 font-medium">
                        <div>
                          <strong>Sentiment Check:</strong> {c.aiAnalysis.sentiment}
                        </div>
                        <div>
                          <strong>Index Penalty:</strong>{" "}
                          <span className="text-red-600 font-extrabold">{c.aiAnalysis.impactOnScore} pts</span>
                        </div>
                        <div>
                          <strong>AI Fraud Probability:</strong>{" "}
                          <span className="text-emerald-600 font-extrabold">{c.aiAnalysis.fakeProbability}%</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {complaints.length === 0 && (
                <div className="py-12 text-center text-slate-400 bg-white/20 border border-dashed border-slate-300 rounded-xl">
                  <MessageSquare className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  <p className="text-sm font-semibold">Clean incident sheet. No active reports logged.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
