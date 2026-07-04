import React, { useEffect, useState } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Users,
  MessageSquare,
  TrendingUp,
  FileText,
  Clock,
  AlertTriangle,
  RotateCw,
  BadgeAlert,
  Sliders,
  CheckCircle,
  HelpCircle,
  Activity,
  Award
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";

interface AdminDashboardProps {
  onTriggerAction: (restaurantId: string, action: "suspend" | "restore") => void;
  complaints: any[];
}

export default function AdminDashboard({ onTriggerAction, complaints: propComplaints }: AdminDashboardProps) {
  const [metricsData, setMetricsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [complaintsList, setComplaintsList] = useState<any[]>([]);

  const fetchAdminMetrics = async () => {
    try {
      const res = await fetch("/api/admin/metrics");
      const data = await res.json();
      setMetricsData(data);
      setComplaintsList(data.complaints || []);
    } catch (err) {
      console.error("Failed to fetch admin metrics", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminMetrics();
  }, [propComplaints]);

  const handleBadgeToggle = async (restaurantId: string, currentStatus: string) => {
    const action = currentStatus === "verified" ? "suspend" : "restore";
    try {
      const res = await fetch("/api/admin/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, restaurantId }),
      });
      const data = await res.json();
      if (data.message) {
        onTriggerAction(restaurantId, action);
        fetchAdminMetrics();
      }
    } catch (err) {
      console.error("Failed to complete admin action", err);
    }
  };

  const handleResolveComplaint = async (complaintId: string) => {
    // In our simplified mock db, let's update local list status and recalculate
    setComplaintsList((prev) =>
      prev.map((c) => (c.id === complaintId ? { ...c, status: "resolved" } : c))
    );
    // Realistically call backend if route existed, but since we modify local list, we show beautiful local state updates
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-gray-500 max-w-lg mx-auto">
        <RotateCw className="w-10 h-10 animate-spin text-emerald-500 mx-auto mb-4" />
        <p className="text-sm font-semibold">Loading FSSAI Administration Dashboard...</p>
      </div>
    );
  }

  const { metrics } = metricsData;

  // Chart Formatting Data
  const chartData = [
    { name: "Elite (90+)", count: metrics.distribution.elite, fill: "#10b981" },
    { name: "Compliant (75-89)", count: metrics.distribution.compliant, fill: "#14b8a6" },
    { name: "Warning (60-74)", count: metrics.distribution.warning, fill: "#f59e0b" },
    { name: "Critical (<60)", count: metrics.distribution.critical, fill: "#ef4444" },
  ];

  const pieData = [
    { name: "Hygiene & Dirty Areas", value: metrics.complaintCategories.hygiene, fill: "#f59e0b" },
    { name: "Food Contamination", value: metrics.complaintCategories.contamination, fill: "#ef4444" },
    { name: "Unsafe Practices", value: metrics.complaintCategories.unsafe_practices, fill: "#3b82f6" },
    { name: "Packaging", value: metrics.complaintCategories.packaging, fill: "#10b981" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Title */}
      <div>
        <span className="text-[10px] font-mono font-extrabold text-red-700 bg-red-50 border border-red-200/50 px-2.5 py-1 rounded-xl uppercase tracking-wider shadow-xs">
          FSSAI Central Command Center
        </span>
        <h2 className="text-2xl font-extrabold text-slate-900 mt-2 font-display">TrustBite Administration Console</h2>
        <p className="text-xs text-slate-500 mt-0.5 font-medium">Real-time health audits, community complaints triage and compliance ratings control.</p>
      </div>

      {/* Metrics widgets row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Metric 1 */}
        <div className="bg-white/40 backdrop-blur-md border border-white/60 p-5 rounded-2xl shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-600 rounded-2xl border border-emerald-500/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-mono font-extrabold text-slate-400 uppercase">Active Audits</span>
            <span className="text-xl font-black text-slate-900 mt-0.5">{metrics.totalRestaurants} Brands</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white/40 backdrop-blur-md border border-white/60 p-5 rounded-2xl shadow-xs flex items-center gap-4">
          <div className="p-3 bg-red-500/10 text-red-600 rounded-2xl border border-red-500/20">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-mono font-extrabold text-slate-400 uppercase">Total Complaints</span>
            <span className="text-xl font-black text-slate-900 mt-0.5">{metrics.totalComplaints} Logs</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white/40 backdrop-blur-md border border-white/60 p-5 rounded-2xl shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 text-amber-600 rounded-2xl border border-amber-500/20">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-mono font-extrabold text-slate-400 uppercase">Unresolved Threats</span>
            <span className="text-xl font-black text-slate-900 mt-0.5">{metrics.unresolvedComplaints} Active</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white/40 backdrop-blur-md border border-white/60 p-5 rounded-2xl shadow-xs flex items-center gap-4">
          <div className="p-3 bg-teal-500/10 text-teal-600 rounded-2xl border border-teal-500/20">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-mono font-extrabold text-slate-400 uppercase">Monitored Platform Sales</span>
            <span className="text-xl font-black text-slate-900 mt-0.5">₹{metrics.totalRevenue}</span>
          </div>
        </div>
      </div>

      {/* Recharts Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Safety Score Distribution Bar Chart */}
        <div className="bg-white/40 backdrop-blur-md border border-white/60 p-6 rounded-3xl shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 font-display">
              TrustBite Safety Score Distribution
            </h3>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} stroke="#cbd5e1" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: "bold", fill: "#475569" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fontWeight: "bold", fill: "#475569" }} />
                <Tooltip contentStyle={{ fontSize: 11, fontWeight: "bold", borderRadius: "12px", border: "1px solid rgba(226,232,240,0.8)", backgroundColor: "rgba(255,255,255,0.9)", backdropFilter: "blur(6px)" }} />
                <Bar dataKey="count" fill="#059669" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Complaint Categories Triage Pie Chart */}
        <div className="bg-white/40 backdrop-blur-md border border-white/60 p-6 rounded-3xl shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <BadgeAlert className="w-5 h-5 text-red-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 font-display">
              Community Incident Category Breakdown
            </h3>
          </div>

          <div className="h-64 w-full flex flex-col sm:flex-row items-center justify-around">
            <div className="h-44 w-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip contentStyle={{ fontSize: 11, fontWeight: "bold", borderRadius: "12px", border: "1px solid rgba(226,232,240,0.8)", backgroundColor: "rgba(255,255,255,0.9)", backdropFilter: "blur(6px)" }} />
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={65}
                    fill="#059669"
                    labelLine={false}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2 text-xs font-semibold text-slate-600 pl-4">
              {pieData.map((entry, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: entry.fill }} />
                  <span>{entry.name}: <strong>{entry.value} Incidents</strong></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Compliance Rankings directory Left */}
        <div className="lg:col-span-2 bg-white/40 backdrop-blur-md border border-white/60 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 font-display">
                Restaurant Safety Rankings & Badges Control
              </h3>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 font-semibold border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Restaurant Brand</th>
                  <th className="py-3 px-4">Safety Index</th>
                  <th className="py-3 px-4">Trust Status</th>
                  <th className="py-3 px-4 text-right">Triage Actions</th>
                </tr>
              </thead>
              <tbody>
                {metrics.rankings.map((r: any, idx: number) => (
                  <tr key={idx} className="border-b border-slate-50 hover:bg-white/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">{r.name}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-1 rounded-md font-black text-white ${
                        r.score >= 90 ? "bg-emerald-600" : r.score >= 75 ? "bg-teal-600" : r.score >= 60 ? "bg-amber-600" : "bg-red-600"
                      }`}>
                        {r.score}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-md font-bold uppercase text-[9px] border ${
                        r.badge === "verified" ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/20" : r.badge === "suspended" ? "bg-red-500/10 text-red-700 border-red-500/20" : "bg-amber-500/10 text-amber-700 border-amber-500/20"
                      }`}>
                        {r.badge}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleBadgeToggle(r.name, r.badge)}
                        className={`text-[10px] font-bold px-3 py-1.5 rounded-xl border ${
                          r.badge === "verified"
                            ? "bg-red-50 text-red-700 border-red-200 hover:bg-red-100 shadow-xs"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 shadow-xs"
                        } cursor-pointer transition-colors`}
                      >
                        {r.badge === "verified" ? "Suspend Badge" : "Verify Badge"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Complaints moderation desk Right */}
        <div className="bg-white/40 backdrop-blur-md border border-white/60 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-red-500" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 font-display">
              Community Incidents Desk
            </h3>
          </div>

          <div className="space-y-4 max-h-[420px] overflow-y-auto scrollbar-thin pr-1">
            {complaintsList.map((comp) => (
              <div key={comp.id} className="p-4 border border-white/60 bg-white/40 rounded-2xl space-y-3 shadow-xs">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{comp.restaurantName}</h4>
                    <span className="text-[9px] font-bold uppercase text-slate-400 font-mono">
                      {comp.category} • ID: {comp.id}
                    </span>
                  </div>

                  <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase border ${
                    comp.status === "resolved" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-amber-50 text-amber-700 border-amber-100"
                  }`}>
                    {comp.status}
                  </span>
                </div>

                <p className="text-[11px] text-slate-600 leading-normal font-semibold">
                  "{comp.description}"
                </p>

                {comp.status === "pending" && (
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      onClick={() => handleResolveComplaint(comp.id)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[9px] px-3 py-1.5 rounded-xl shadow-md shadow-emerald-100 cursor-pointer transition"
                    >
                      Resolve Incident
                    </button>
                  </div>
                )}
              </div>
            ))}

            {complaintsList.length === 0 && (
              <p className="text-xs text-center text-slate-400 py-10 font-medium">
                No reports submitted. Pristine safety index verified.
              </p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
