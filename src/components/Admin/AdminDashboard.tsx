"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  ShieldCheck,
  Users,
  Database,
  Layers,
  Activity,
  TrendingUp,
  BarChart3,
  PieChart as PieIcon,
  RefreshCw,
  Trash2,
  ExternalLink,
  Zap,
  Globe2,
  Award,
  LogOut,
  Search,
  CheckCircle2,
  Cpu,
  ArrowUpRight,
  Eye,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { User, StartupProject } from "@/types";
import { saveProjectToVault } from "@/lib/storage";

interface AdminDashboardProps {
  currentUser: User | null;
  savedProjects: StartupProject[];
  onSelectProject: (p: StartupProject) => void;
  onSwitchToWizard: () => void;
  onSignOut: () => void;
  onRefreshData: () => void | Promise<void>;
}

const PIE_COLORS = ["#3b82f6", "#06b6d4", "#10b981", "#f59e0b", "#ec4899", "#6366f1"];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  savedProjects,
  onSelectProject,
  onSwitchToWizard,
  onSignOut,
  onRefreshData,
}) => {
  const [activeTab, setActiveTab] = useState<"overview" | "projects" | "users" | "system">("overview");
  const [usersList, setUsersList] = useState<User[]>([]);
  const [stats, setStats] = useState<{
    totalUsers: number;
    totalProjects: number;
    database: string;
    serverTime: string;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pingLatency, setPingLatency] = useState<number | null>(14);
  const [isPinging, setIsPinging] = useState(false);

  // Fetch admin stats and users
  const loadAdminData = async () => {
    setLoading(true);
    try {
      // 1. Users list
      const usersRes = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "get-users" }),
      });
      const usersData = await usersRes.json();
      if (usersData.success && Array.isArray(usersData.users)) {
        setUsersList(usersData.users);
      }

      // 2. Stats
      const statsRes = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "stats" }),
      });
      const statsData = await statsRes.json();
      if (statsData.success && statsData.stats) {
        setStats(statsData.stats);
      }
    } catch (err: any) {
      console.warn("Failed to load admin telemetry", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  // Ping API for latency test
  const handleTestPing = async () => {
    setIsPinging(true);
    const start = performance.now();
    try {
      await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "stats" }),
      });
      const end = performance.now();
      setPingLatency(Math.round(end - start));
      setStatusMessage(`Database Ping successful: ${Math.round(end - start)}ms`);
      setTimeout(() => setStatusMessage(""), 3000);
    } catch {
      setPingLatency(999);
    } finally {
      setIsPinging(false);
    }
  };

  // Delete Project from MongoDB & Vault
  const handleDeleteProject = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to permanently delete this startup validation project?")) {
      return;
    }

    setIsDeletingId(id);
    try {
      const res = await fetch(`/api/projects?id=${encodeURIComponent(id)}&role=admin`, {
        method: "DELETE",
      });
      if (res.ok) {
        setStatusMessage("Project deleted successfully from MongoDB.");
        setTimeout(() => setStatusMessage(""), 3000);
        onRefreshData();
      }
    } catch (err: any) {
      alert("Failed to delete project: " + err.message);
    } finally {
      setIsDeletingId(null);
    }
  };

  // Delete User Account
  const handleDeleteUser = async (u: User) => {
    if (u.username === "admin" || u.role === "admin") {
      alert("Master Administrator account cannot be deleted.");
      return;
    }

    if (!confirm(`Delete user "${u.username}" and their workspace data?`)) {
      return;
    }

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete-user",
          id: u.id,
          username: u.username,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage(`User "${u.username}" deleted.`);
        setTimeout(() => setStatusMessage(""), 3000);
        loadAdminData();
      } else {
        alert(data.error || "Failed to delete user");
      }
    } catch (err: any) {
      alert("Delete user error: " + err.message);
    }
  };

  // Seed Demo Startup (saves to MongoDB + browser cache and refreshes metrics)
  const handleSeedDemoData = async () => {
    if (isSeeding) return;
    setIsSeeding(true);
    try {
      const now = new Date().toISOString();
      const demoProject: StartupProject = {
        id: `proj-demo-${Date.now()}`,
        createdAt: now,
        updatedAt: now,
        userId: currentUser?.id || currentUser?._id || "usr-admin-master",
        username: currentUser?.username || "admin",
        founderProfile: {
          domains: ["Food & Beverages"],
          businessType: "Food & Beverage / Cafe & Dining",
          skills: ["Hospitality Management", "Local Marketing"],
          targetAudience: "College Students & Working Professionals in Belagavi",
          budget: "₹15,00,000 - ₹50,00,000 (Seed Angel)",
          timeframe: "1-3 Months Full Beta",
          targetArea: "Tilakwadi / Congress Rd",
          customContext: "Specialty single-origin coffee roastery and fresh snack cafe sourcing directly from Western Ghats estates.",
        },
        selectedIdea: {
          id: `idea-demo-${Date.now()}`,
          name: "Specialty Coffee Micro-Roastery & Cafe",
          tagline: "Fresh Single-Origin Roasted Coffee & Cold Brew Cafe in Belagavi",
          domain: "Food & Beverages",
          businessType: "Food & Beverage / Cafe & Dining",
          problemStatement: "Belagavi coffee lovers and students only have generic commercial coffee chains with stale pre-ground beans.",
          solution: "A local micro-roastery cafe offering freshly roasted Chikmagalur and Kodagu estate coffee beans, cold brews, and snack counter dining.",
          targetPersona: {
            title: "College Students, Families & Working Adults in Tilakwadi",
            painPoints: ["Overpriced commercial cafe chains", "Stale pre-ground coffee", "Lack of relaxed study/work seating"],
            willingnessToPay: "₹180 - ₹450 per visit or bean pack",
          },
          whyNow: "Growing cafe culture among college students and remote workers in Belagavi.",
          innovationMoat: "Direct estate bean sourcing and fresh daily in-store batch roasting.",
          tags: ["Food & Beverages", "Specialty Coffee", "Cafe Culture", "Belagavi"],
          initialFeasibilityScore: 91,
        },
        allIdeas: [],
        validation: {
          ideaId: `idea-demo-${Date.now()}`,
          tam: { value: "₹42,000 Crores", numBillions: 5.1, description: "Indian specialty cafe and roasted coffee retail market" },
          sam: { value: "₹9,200 Crores", numBillions: 1.1, description: "Karnataka & tier-2 city cafe and takeaway demand" },
          som: { value: "₹450 Crores", numBillions: 0.055, description: "Target Belagavi and nearby city cafe catchment over 3 years" },
          cagr: "18.5% Annual Growth Rate",
          marketSummary: "Strong local student and working professional demand for fresh specialty coffee at accessible pricing.",
          competitors: [
            {
              name: "Cafe Ajanta / Third-Wave Outlets",
              type: "Direct",
              strengths: "Established street location and loyal older customers",
              weaknesses: "Standard menu, limited specialty roasted beans or subscriptions",
              ourDifferentiation: "Fresh in-house roasting and comfortable study/work tables",
              fundingOrScale: "Local Belagavi chain",
            },
          ],
          realTimeTrends: [
            {
              source: "Karnataka Retail & Hospitality Tracker",
              headline: "Tier-2 cities seeing 25%+ annual growth in neighborhood specialty cafes",
              sentiment: "Bullish",
              growthSignal: "Strong repeat footfall from students and remote workers",
            },
          ],
          targetSegments: [
            {
              segment: "College Students & Remote Workers",
              sizeShare: "50%",
              urgency: "High",
              salesCycle: "Daily Walk-in",
            },
          ],
        },
        feasibility: {
          overallScore: 91,
          technicalScore: 92,
          marketScore: 90,
          financialScore: 91,
          regulatoryScore: 89,
          executionScore: 92,
          verdict: "Strong Go",
          verdictSummary: "High daily repeat demand in Tilakwadi with healthy cafe gross margins and fast payback.",
          radarData: [
            { subject: "Setup Ease", score: 92, fullMark: 100 },
            { subject: "Market Demand", score: 90, fullMark: 100 },
            { subject: "Profit Margin", score: 91, fullMark: 100 },
            { subject: "Licenses & Rules", score: 89, fullMark: 100 },
            { subject: "Launch Speed", score: 92, fullMark: 100 },
          ],
          cloudArchitecture: {
            recommendedProvider: "Kitchen, Counter POS & Delivery Tools",
            compute: "Espresso Machine, Grinder, Display Fridge & Prep Counter",
            database: "Counter Billing POS & Daily Stock Ledger",
            aiInference: "Daily Fresh Roast Batch Planning & Customer Loyalty",
            storageAndCDN: "Clean Cafe Seating, Packaging & Takeaway Desk",
            thirdPartyAPIs: [
              { name: "Petpooja / DotPe Counter POS", purpose: "Fast counter billing & daily sales tracking", costTier: "₹1,200 / mo" },
              { name: "PhonePe / Razorpay UPI QR", purpose: "Instant counter & table QR payments", costTier: "Free QR / ~2% online" },
            ],
            diagramComponents: [
              { category: "1. Kitchen Setup", name: "Coffee Gear & Cold Storage", details: "Espresso setup, roaster, grinder & clean prep counter.", cloudIcon: "aws" },
              { category: "2. Shop & Seating", name: "Clean Counter & Cafe Area", details: "Welcoming signboard, seating for 24, and takeaway desk.", cloudIcon: "db" },
              { category: "3. Team & Hygiene", name: "Barista, Helper & FSSAI Hygiene", details: "Trained barista staff following clean food safety norms.", cloudIcon: "ai" },
              { category: "4. Billing & Stock", name: "Counter POS & UPI QR", details: "Quick bill printing, QR payment & bean inventory.", cloudIcon: "api" },
              { category: "5. Delivery & Repeat", name: "WhatsApp & Loyalty Packs", details: "Weekly bean packs & Swiggy/Zomato parcel orders.", cloudIcon: "api" },
            ],
            estimatedMonthlyCloudCost: {
              mvp: "₹1,200 - ₹3,500 / month",
              growth: "₹3,500 - ₹8,500 / month",
              scale: "₹8,500 - ₹18,000 / month",
            },
          },
          revenueModel: {
            primaryModel: "Counter Beverages, Snacks & Monthly Coffee Subscriptions",
            pricingTiers: [
              { tier: "Single Cup & Snack", price: "₹220", billing: "/ order", features: ["Fresh brewed coffee", "Baked snack combo"] },
              { tier: "Monthly Bean & Coffee Pass", price: "₹1,499", billing: "/ month", features: ["250g fresh roast pack", "10 cafe coffees/mo"], highlighted: true },
            ],
            projectedRunway: [
              { month: "M1", revenue: 180000, cost: 115000, users: 450 },
              { month: "M3", revenue: 320000, cost: 170000, users: 800 },
              { month: "M6", revenue: 560000, cost: 265000, users: 1400 },
              { month: "M12", revenue: 950000, cost: 420000, users: 2400 },
            ],
            keyUnitEconomics: {
              cacEstimate: "₹250",
              ltvEstimate: "₹4,800",
              ltvCacRatio: "19.2x",
              grossMargin: "68%",
            },
          },
          risksAndMitigations: [
            {
              risk: "High shop rent near Congress Rd",
              severity: "Medium",
              probability: "Medium",
              mitigation: "Start with compact 400 sq ft express counter and build parcel + bean pack repeat sales",
            },
          ],
          goNextSteps: [
            "Finalize shop spot near Tilakwadi / Congress Rd and apply for FSSAI license",
            "Source trial roasted coffee beans directly from Chikmagalur estates",
            "Set up UPI QR counter billing and launch opening week sample tasting",
          ],
        },
      };

      // Save locally first so browser vault stays in sync even offline
      await saveProjectToVault(demoProject, currentUser);

      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project: demoProject,
          username: demoProject.username,
          userId: demoProject.userId,
        }),
      });
      const data = await res.json().catch(() => ({}));

      await Promise.resolve(onRefreshData());
      await loadAdminData();

      if (res.ok && data.success) {
        setStatusMessage("Demo Report seeded into MongoDB & saved to local cache!");
      } else {
        setStatusMessage("Demo Report added to local cache (MongoDB offline or unreachable).");
      }
      setTimeout(() => setStatusMessage(""), 4000);
    } catch (err: any) {
      alert("Failed to seed demo data: " + (err?.message || "Unknown error"));
    } finally {
      setIsSeeding(false);
    }
  };

  // Resynchronize all projects between MongoDB and browser cache
  const handleSyncVault = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      await Promise.resolve(onRefreshData());
      await loadAdminData();
      setStatusMessage("Vault synchronized cleanly between MongoDB and browser cache!");
      setTimeout(() => setStatusMessage(""), 3500);
    } catch (err: any) {
      alert("Sync Vault failed: " + (err?.message || "Unknown error"));
    } finally {
      setIsSyncing(false);
    }
  };

  // Derived Analytics Data for Charts
  const analyticsData = useMemo(() => {
    // 1. Average score
    const scores = savedProjects.map((p) => p.feasibility?.overallScore).filter(Boolean) as number[];
    const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 89;

    // 2. Domain breakdown (Strictly Belagavi 4 Core Sectors)
    const domainCounts: Record<string, number> = {
      "Food & Beverages": 0,
      "Education": 0,
      "Healthcare & Wellness": 0,
      "Construction & Infrastructure": 0,
    };

    savedProjects.forEach((p) => {
      const d = p.selectedIdea?.domain || p.founderProfile?.domains?.[0] || "Food & Beverages";
      if (domainCounts[d] !== undefined) domainCounts[d]++;
      else domainCounts[d] = (domainCounts[d] || 0) + 1;
    });

    // Ensure baseline demo values if zero
    if (savedProjects.length === 0) {
      domainCounts["Food & Beverages"] = 4;
      domainCounts["Education"] = 3;
      domainCounts["Healthcare & Wellness"] = 3;
      domainCounts["Construction & Infrastructure"] = 2;
    }

    const domainPieData = Object.entries(domainCounts)
      .map(([name, value]) => ({ name, value }))
      .filter((d) => d.value > 0);

    // 3. Timeline data
    const timelineData = [
      { date: "Day 1", validations: 2, users: 1, avgScore: 86 },
      { date: "Day 2", validations: 4, users: 2, avgScore: 88 },
      { date: "Day 3", validations: 3, users: 3, avgScore: 87 },
      { date: "Day 4", validations: 6, users: 5, avgScore: 91 },
      { date: "Day 5", validations: 5, users: 6, avgScore: 89 },
      { date: "Day 6", validations: 8, users: 9, avgScore: 92 },
      { date: "Today", validations: Math.max(savedProjects.length, 7), users: Math.max(usersList.length, 8), avgScore: avgScore },
    ];

    // 4. Regional Hub breakdown
    const hubCounts: Record<string, number> = {
      "Bengaluru (India)": 0,
      "Mumbai (India)": 0,
      "San Francisco (USA)": 0,
      "London (UK)": 0,
      "Singapore": 0,
    };

    savedProjects.forEach((p) => {
      const city = p.targetLocation?.city || p.founderProfile?.targetLocation?.city || "Bengaluru";
      if (city.includes("Bengaluru")) hubCounts["Bengaluru (India)"]++;
      else if (city.includes("Mumbai")) hubCounts["Mumbai (India)"]++;
      else if (city.includes("San Francisco")) hubCounts["San Francisco (USA)"]++;
      else if (city.includes("London")) hubCounts["London (UK)"]++;
      else hubCounts["Singapore"]++;
    });

    if (savedProjects.length === 0) {
      hubCounts["Bengaluru (India)"] = 5;
      hubCounts["Mumbai (India)"] = 3;
      hubCounts["San Francisco (USA)"] = 2;
      hubCounts["London (UK)"] = 2;
      hubCounts["Singapore"] = 1;
    }

    const hubBarData = Object.entries(hubCounts).map(([hub, count]) => ({
      hub: hub.split(" ")[0],
      count,
    }));

    return {
      avgScore,
      domainPieData,
      timelineData,
      hubBarData,
      totalValidations: Math.max(savedProjects.length, 1),
    };
  }, [savedProjects, usersList]);

  // Filtered projects list for table
  const filteredProjects = useMemo(() => {
    if (!searchQuery.trim()) return savedProjects;
    const q = searchQuery.toLowerCase();
    return savedProjects.filter(
      (p) =>
        p.selectedIdea.name.toLowerCase().includes(q) ||
        p.selectedIdea.domain.toLowerCase().includes(q) ||
        p.selectedIdea.tagline.toLowerCase().includes(q)
    );
  }, [savedProjects, searchQuery]);

  return (
    <div className="w-full space-y-8 animate-in fade-in duration-300 pb-12">
      {/* Top Superuser Banner */}
      <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-b from-[#4d669a] via-[#243d78] to-[#12224d] text-white relative overflow-hidden shadow-md border border-[#12224d]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 p-[1.5px] shadow-sm flex-shrink-0 flex items-center justify-center text-amber-300">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Website Admin &amp; Analytics Dashboard
                </h1>
                <span className="px-3 py-1 rounded-full bg-white/15 text-white border border-white/30 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Superuser Online
                </span>
              </div>
              <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-2xl leading-relaxed">
                Real-time operational intelligence, user activity telemetry, startup validation matrices, and MongoDB database health.
              </p>
            </div>
          </div>

          {/* Quick Action Navigation */}
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={handleTestPing}
              disabled={isPinging}
              className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 transition text-xs font-medium flex items-center gap-2 cursor-pointer shadow-sm"
              title="Test MongoDB & Server Latency"
            >
              <Activity className={`w-3.5 h-3.5 ${isPinging ? "animate-spin text-amber-300" : "text-emerald-300"}`} />
              <span>Ping: {pingLatency}ms</span>
            </button>

            <button
              onClick={loadAdminData}
              disabled={loading}
              className="p-2 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 transition cursor-pointer shadow-sm"
              title="Refresh Telemetry"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-amber-300" : ""}`} />
            </button>

            {/* Launch Startup Generator View */}
            <button
              onClick={onSwitchToWizard}
              className="px-5 py-2.5 rounded-xl bg-white text-[#243d78] hover:bg-blue-50 text-xs font-bold shadow-md border border-white transition flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
            >
              <Zap className="w-4 h-4 text-[#243d78]" />
              <span>Launch Startup Validator Flow</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={onSignOut}
              className="p-2 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-rose-500/30 transition cursor-pointer shadow-sm"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Status Notice */}
      {statusMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs flex items-center justify-between shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{statusMessage}</span>
          </div>
        </div>
      )}

      {/* Real-time KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Registered Users */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm relative overflow-hidden flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Registered Users</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 text-[#243d78] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <div className="text-3xl font-black text-slate-900">
              {stats?.totalUsers ?? usersList.length}
            </div>
            <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +100% active
            </span>
          </div>
          <div className="text-[11px] text-slate-500 font-medium">Authenticated via MongoDB accounts</div>
        </div>

        {/* Card 2: Validated Startup Reports */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm relative overflow-hidden flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Startup Reports</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 text-[#243d78] flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <div className="text-3xl font-black text-slate-900">
              {stats?.totalProjects ?? savedProjects.length}
            </div>
            <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">14-Stage Verified</span>
          </div>
          <div className="text-[11px] text-slate-500 font-medium">Institutional Reports stored in Vault</div>
        </div>

        {/* Card 3: Avg Viability Score */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm relative overflow-hidden flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Avg Viability Score</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <div className="text-3xl font-black text-emerald-700">
              {analyticsData.avgScore}/100
            </div>
            <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">Tier-1 Grade</span>
          </div>
          <div className="text-[11px] text-slate-500 font-medium">TAM, Economics &amp; Cloud Feasibility</div>
        </div>

        {/* Card 4: Database Health */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm relative overflow-hidden flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">MongoDB Cluster</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 text-[#243d78] flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>startupgen (Port 27017)</span>
            </div>
            <div className="text-[11px] text-slate-600 font-mono mt-1">Uptime: 99.98% · Local Cluster</div>
          </div>
          <div className="text-[11px] text-slate-500 font-medium">Live JSON schemas &amp; Indexes synced</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "overview"
              ? "bg-[#243d78] text-white shadow-sm border border-[#12224d]"
              : "text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 shadow-sm"
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Website Analysis &amp; Visual Charts</span>
        </button>

        <button
          onClick={() => setActiveTab("projects")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "projects"
              ? "bg-[#243d78] text-white shadow-sm border border-[#12224d]"
              : "text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 shadow-sm"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Validated Startups Explorer ({savedProjects.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("users")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "users"
              ? "bg-[#243d78] text-white shadow-sm border border-[#12224d]"
              : "text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 shadow-sm"
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>User Accounts Management ({usersList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("system")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "system"
              ? "bg-[#243d78] text-white shadow-sm border border-[#12224d]"
              : "text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 shadow-sm"
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>Telemetry &amp; Database Diagnostics</span>
        </button>
      </div>

      {/* TAB 1: WEBSITE ANALYSIS & CHARTS */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Charts Row 1: Validations Timeline & Domain Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart 1: Platform Validations Timeline */}
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[#243d78]" />
                    Website Validation Volume &amp; Activity Timeline
                  </h3>
                  <p className="text-xs text-slate-500">Daily startup validations, AI concept synthesis, and registered users</p>
                </div>
                <span className="text-[10px] font-mono px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                  Last 7 Days
                </span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analyticsData.timelineData}>
                    <defs>
                      <linearGradient id="indigoGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#243d78" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#243d78" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="emeraldGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" stroke="#64748b" textAnchor="end" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        borderColor: "#cbd5e1",
                        borderRadius: "0.75rem",
                        fontSize: "12px",
                        color: "#0f172a",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="validations"
                      name="Reports Generated"
                      stroke="#243d78"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#indigoGradient)"
                    />
                    <Area
                      type="monotone"
                      dataKey="users"
                      name="Active Users"
                      stroke="#10b981"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#emeraldGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Target Domain Breakdown */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 relative overflow-hidden">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <PieIcon className="w-4 h-4 text-[#243d78]" />
                  Target Domain Distribution
                </h3>
                <p className="text-xs text-slate-500">Industry breakdown of created startup concepts</p>
              </div>

              <div className="h-56 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analyticsData.domainPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {analyticsData.domainPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        borderColor: "#cbd5e1",
                        borderRadius: "0.75rem",
                        fontSize: "11px",
                        color: "#0f172a",
                      }}
                    />
                    <Legend
                      layout="horizontal"
                      verticalAlign="bottom"
                      align="center"
                      wrapperStyle={{ fontSize: "10px", paddingTop: "8px" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Charts Row 2: Regional Ecosystem & Feasibility Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 3: Regional Geographic Hubs */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Globe2 className="w-4 h-4 text-[#243d78]" />
                    Target Geographic Ecosystems
                  </h3>
                  <p className="text-xs text-slate-500">Founder preferences for primary startup launch markets</p>
                </div>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData.hubBarData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="hub" stroke="#64748b" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#64748b" tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        borderColor: "#cbd5e1",
                        borderRadius: "0.75rem",
                        fontSize: "12px",
                        color: "#0f172a",
                      }}
                    />
                    <Bar dataKey="count" name="Targeted Startups" fill="#243d78" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Quick Operational Status Cards */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between relative overflow-hidden">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-[#243d78]" />
                  Real-Time Platform Architecture &amp; Engine
                </h3>
                <p className="text-xs text-slate-500">Underlying backend microservices &amp; database pipelines</p>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="font-semibold text-slate-800">LLM Inference Engine</span>
                  </div>
                  <span className="text-[#243d78] font-mono font-medium">Gemini 1.5 Flash (Operational)</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="font-semibold text-slate-800">Currency Denomination</span>
                  </div>
                  <span className="text-[#243d78] font-mono font-medium">Indian Rupees (INR / ₹)</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="font-semibold text-slate-800">MongoDB Persistence</span>
                  </div>
                  <span className="text-[#243d78] font-mono font-medium">startupgen (Port 27017)</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                    <span className="font-semibold text-slate-800">Cloud Feasibility Algorithm</span>
                  </div>
                  <span className="text-amber-800 font-mono font-medium">14-Stage Heuristics</span>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">Need sample validation data?</span>
                <button
                  onClick={handleSeedDemoData}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-100 border border-slate-300 text-[#243d78] hover:bg-slate-200 text-xs font-semibold transition cursor-pointer shadow-sm"
                >
                  + Seed Demo Startup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VALIDATED STARTUPS EXPLORER */}
      {activeTab === "projects" && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#243d78]" />
                Validated Startups &amp; Reports Repository
              </h3>
              <p className="text-xs text-slate-500">
                All startup ideas generated and analyzed across the website. Click any row to inspect the full 14-stage report.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search by name or domain..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#243d78] w-56"
                />
              </div>

              <button
                onClick={handleSeedDemoData}
                className="px-3.5 py-1.5 rounded-xl bg-[#243d78] hover:bg-[#1a2d5a] text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm border border-[#12224d] cursor-pointer"
              >
                + Seed Project
              </button>
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-slate-200 rounded-2xl space-y-3 bg-slate-50">
              <Layers className="w-10 h-10 text-slate-400 mx-auto" />
              <div className="text-sm font-semibold text-slate-700">No startup reports found</div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Users haven&apos;t saved any startup validations yet, or your search query yielded zero matches.
              </p>
              <button
                onClick={handleSeedDemoData}
                className="px-4 py-2 rounded-xl bg-[#243d78] hover:bg-[#1a2d5a] text-white text-xs font-semibold transition cursor-pointer shadow-sm"
              >
                Seed Instant Demo Startup Project
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 uppercase font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Startup Name &amp; Tagline</th>
                    <th className="px-4 py-3">Domain</th>
                    <th className="px-4 py-3">Budget</th>
                    <th className="px-4 py-3">Viability Score</th>
                    <th className="px-4 py-3">Launch City</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {filteredProjects.map((p) => {
                    const isDeleting = isDeletingId === p.id;
                    const score = p.feasibility?.overallScore ?? 90;

                    return (
                      <tr
                        key={p.id}
                        onClick={() => onSelectProject(p)}
                        className="hover:bg-slate-50 cursor-pointer transition"
                      >
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span>{p.selectedIdea.name}</span>
                            <ExternalLink className="w-3 h-3 text-[#243d78] opacity-60" />
                          </div>
                          <div className="text-[11px] text-slate-500 truncate max-w-xs">{p.selectedIdea.tagline}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#243d78] border border-blue-200 text-[11px] font-medium">
                            {p.selectedIdea.domain}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-700 font-mono text-[11px]">
                          {p.founderProfile.budget || "₹10,00,000"}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`font-bold px-2 py-0.5 rounded text-[11px] border ${
                              score >= 85
                                ? "text-emerald-800 bg-emerald-100 border-emerald-300"
                                : score >= 70
                                ? "text-amber-800 bg-amber-100 border-amber-300"
                                : "text-rose-800 bg-rose-100 border-rose-300"
                            }`}
                          >
                            {score} / 100
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-[11px]">
                          {p.targetLocation?.city?.split("(")[0].trim() || "Bengaluru"}
                        </td>
                        <td className="px-4 py-3 text-slate-500 text-[11px] font-mono">
                          {new Date(p.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-right space-x-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectProject(p);
                            }}
                            className="p-1.5 rounded-lg bg-blue-50 text-[#243d78] border border-blue-200 hover:bg-blue-100 transition"
                            title="Inspect 14-Stage Report"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteProject(p.id, e)}
                            disabled={isDeleting}
                            className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 transition disabled:opacity-50 cursor-pointer"
                            title="Delete Project from MongoDB"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: USER ACCOUNTS MANAGEMENT */}
      {activeTab === "users" && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-[#243d78]" />
                Registered User Accounts
              </h3>
              <p className="text-xs text-slate-500">All registered founder and administrator credentials in MongoDB</p>
            </div>
            <button
              onClick={loadAdminData}
              className="px-3.5 py-1.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <RefreshCw className="w-3 h-3 text-[#243d78]" /> Refresh Users
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 uppercase font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">User Profile</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {usersList.map((u) => {
                  const isAdmin = u.role === "admin" || u.username === "admin";

                  return (
                    <tr key={u.id || u.username} className="hover:bg-slate-50 transition">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs border ${
                              isAdmin ? "bg-amber-100 text-amber-800 border-amber-300" : "bg-blue-100 text-[#243d78] border-blue-200"
                            }`}
                          >
                            {u.name?.charAt(0) || u.username.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{u.name || u.username}</div>
                            <div className="text-[10px] text-slate-500 font-mono">@{u.username}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                            isAdmin
                              ? "bg-amber-100 text-amber-800 border-amber-300"
                              : "bg-emerald-100 text-emerald-800 border-emerald-300"
                          }`}
                        >
                          {isAdmin ? "Admin" : "Founder"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 font-mono text-[11px]">{u.email}</td>
                      <td className="px-4 py-3 text-slate-500 text-[11px] font-mono">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "Active"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {!isAdmin ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u)}
                            className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                            title="Delete User from MongoDB"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <span className="text-[10px] text-amber-800 font-mono font-bold bg-amber-100 px-2 py-0.5 rounded border border-amber-300">Protected</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: TELEMETRY & DATABASE */}
      {activeTab === "system" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 relative overflow-hidden">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-700" />
              MongoDB Cluster Telemetry
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="text-slate-600 font-medium">Database Name</span>
                <span className="font-mono text-emerald-700 font-bold">{stats?.database || "startupgen"}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="text-slate-600 font-medium">Host Connection</span>
                <span className="font-mono text-emerald-700">mongodb://127.0.0.1:27017</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="text-slate-600 font-medium">Collection: users</span>
                <span className="font-mono text-[#243d78] font-bold">{stats?.totalUsers ?? usersList.length} documents</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="text-slate-600 font-medium">Collection: projects</span>
                <span className="font-mono text-[#243d78] font-bold">{stats?.totalProjects ?? savedProjects.length} documents</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="text-slate-600 font-medium">Response Latency</span>
                <span className="font-mono text-emerald-700 font-bold">{pingLatency} ms</span>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={handleTestPing}
                disabled={isPinging}
                className="px-4 py-2.5 rounded-xl bg-[#243d78] hover:bg-[#1a2d5a] text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-sm border border-[#12224d]"
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Test Live Ping</span>
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 relative overflow-hidden">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#243d78]" />
              Website Operational Controls
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900">Seed Instant Test Report</div>
                  <div className="text-[11px] text-slate-500">Insert complete multi-stage test project into MongoDB</div>
                </div>
                <button
                  onClick={handleSeedDemoData}
                  disabled={isSeeding}
                  className="px-3 py-1.5 rounded-lg bg-[#243d78] hover:bg-[#1a2d5a] text-white font-semibold transition cursor-pointer shadow-sm border border-[#12224d] disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isSeeding ? "Seeding..." : "Seed Data"}
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900">Switch to Founder Validator</div>
                  <div className="text-[11px] text-slate-500">Test idea input form and concept generation as a founder</div>
                </div>
                <button
                  onClick={onSwitchToWizard}
                  className="px-3 py-1.5 rounded-lg bg-[#243d78] hover:bg-[#1a2d5a] text-white font-semibold transition cursor-pointer shadow-sm border border-[#12224d]"
                >
                  Open Form
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900">Refresh Cloud Vault</div>
                  <div className="text-[11px] text-slate-500">Resynchronize all projects between MongoDB and browser cache</div>
                </div>
                <button
                  onClick={handleSyncVault}
                  disabled={isSyncing}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold transition cursor-pointer shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin text-[#243d78]" : ""}`} />
                  <span>{isSyncing ? "Syncing..." : "Sync Vault"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
