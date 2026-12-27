"use client";

import React, { useState } from "react";
import {
  Cloud,
  Cpu,
  IndianRupee,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Activity,
  Layers,
  Sparkles,
  FileCheck,
  Award,
  Sliders,
  ShieldAlert,
  Check,
  BarChart3,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { StartupIdea, FeasibilityReport, ScoringFactor } from "@/types";

interface StepCloudFeasibilityProps {
  idea: StartupIdea;
  feasibility: FeasibilityReport;
  onNext: () => void;
  onBack: () => void;
}

export const StepCloudFeasibility: React.FC<StepCloudFeasibilityProps> = ({
  idea,
  feasibility,
  onNext,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<"scoring" | "cloud" | "revenue" | "risks">("scoring");

  // Interactive Scoring Engine State
  const defaultFactors = feasibility.scoringEngine?.factors || [
    { id: "tech", name: "Easy to Set Up", score: 86, weight: 20, impact: "Positive", rationale: "Uses straightforward, reliable tools and everyday setup that is easy to launch and run." },
    { id: "market", name: "Customer Demand", score: 84, weight: 25, impact: "Positive", rationale: "Strong yearly growth and steady local need make this a good time to open." },
    { id: "financial", name: "Profit & Pricing", score: 85, weight: 25, impact: "Positive", rationale: "Healthy profit margins mean you recover your marketing and running costs quickly." },
    { id: "regulatory", name: "Licenses & Rules", score: 76, weight: 15, impact: "Neutral", rationale: "Standard local shop registrations and safety approvals are straightforward to complete." },
    { id: "execution", name: "How Fast You Can Start", score: 80, weight: 15, impact: "Positive", rationale: "You can start small with a starter version in a few weeks instead of waiting months." },
  ];

  const [factors, setFactors] = useState<ScoringFactor[]>(defaultFactors);

  // Dynamic calculated score based on interactive weights
  const totalWeight = factors.reduce((sum, f) => sum + f.weight, 0);
  const calculatedViabilityScore = Math.round(
    factors.reduce((sum, f) => sum + (f.score * f.weight), 0) / (totalWeight || 1)
  );

  // Dynamic Runway Calculator State (strictly in Indian Rupees ₹)
  const initialRupeePrice = React.useMemo(() => {
    const tierPrice =
      feasibility.revenueModel?.pricingTiers?.find((t) => t.highlighted)?.price ||
      feasibility.revenueModel?.pricingTiers?.[0]?.price ||
      "";
    const parsed = parseInt(tierPrice.replace(/[^0-9]/g, ""), 10);
    if (!isNaN(parsed) && parsed >= 100) return parsed;
    if (!isNaN(parsed) && parsed > 0 && parsed < 100) return Math.round(parsed * 85);
    return 1500;
  }, [feasibility.revenueModel]);

  const [blendedPrice, setBlendedPrice] = useState<number>(initialRupeePrice);
  const [monthlyGrowthRate, setMonthlyGrowthRate] = useState<number>(25);

  const calculateProjectedRunway = () => {
    let users = 40;
    const months = ["M1", "M2", "M3", "M4", "M6", "M8", "M10", "M12"];
    return months.map((m) => {
      const revenue = Math.round(users * blendedPrice);
      const baseOverhead = Math.min(25000, Math.round(users * blendedPrice * 0.35));
      const cost = Math.round(baseOverhead + revenue * 0.38);
      const margin = revenue > cost ? Math.round(((revenue - cost) / revenue) * 100) : 0;
      users = Math.round(users * (1 + monthlyGrowthRate / 100));
      return { month: m, users, revenue, cost, margin };
    });
  };

  const formatRupeesCompact = (val: number) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)}Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${Math.round(val / 1000)}k`;
    return `₹${val}`;
  };

  const dynamicRunway = calculateProjectedRunway();

  const handleWeightChange = (id: string, newWeight: number) => {
    setFactors((prev) =>
      prev.map((f) => (f.id === id ? { ...f, weight: Math.max(5, Math.min(60, newWeight)) } : f))
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Step Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#243d78] text-xs font-semibold mb-2">
            <Activity className="w-3.5 h-3.5" />
            Step 4 of 6: Business Score &amp; Monthly Costs
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Can This Business Work? Check for <span className="text-[#243d78]">{idea.name}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            See your overall business score, setup plan, monthly income and expenses, and risks to watch out for.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-shrink-0">
          <button
            onClick={onBack}
            className="px-3.5 py-2 rounded-xl bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 transition text-xs font-medium flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
          <button
            onClick={onNext}
            className="px-4 py-2.5 rounded-xl bg-[#243d78] hover:bg-[#1a2d5a] text-white text-xs sm:text-sm font-semibold shadow-sm border border-[#12224d] transition flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <span>Next: Launch Plan</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 1. Prominent Viability Gauge & Verdict Banner (82/100) */}
      <div className="rounded-3xl p-6 sm:p-8 border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-8 bg-white shadow-sm relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
          {/* Circular Viability Speedometer / Gauge */}
          <div className="relative w-36 h-36 flex-shrink-0 flex items-center justify-center">
            <svg className="w-36 h-36 transform -rotate-90 relative" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#e2e8f0"
                strokeWidth="7"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="url(#gaugeGradient)"
                strokeWidth="7"
                fill="transparent"
                strokeDasharray="251.2"
                strokeDashoffset={251.2 - (251.2 * calculatedViabilityScore) / 100}
                strokeLinecap="round"
                className="transition-all duration-700 ease-out"
              />
              <defs>
                <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#243d78" />
                  <stop offset="50%" stopColor="#0284c7" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-black text-slate-900 tracking-tight">
                {calculatedViabilityScore}
              </span>
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest font-mono">
                / 100 SCORE
              </span>
            </div>
          </div>

          <div className="space-y-2.5 max-w-lg">
            <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-start">
              <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500">
                Overall Business Score
              </span>
              <span className="px-3 py-0.5 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-sm flex items-center gap-1">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                {feasibility.verdict}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-[#243d78] border border-blue-200">
                Strong Business Idea
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              {feasibility.verdictSummary}
            </p>
          </div>
        </div>

        {/* 5-Factor Quick Score Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 gap-2.5 w-full md:w-auto">
          {factors.map((f) => (
            <div key={f.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center hover:border-slate-300 transition shadow-sm">
              <div className="text-xs text-slate-600 truncate font-semibold">{f.name.split(" ")[0]}</div>
              <div className="text-base font-extrabold text-[#243d78] font-mono mt-0.5">{f.score}%</div>
              <div className="text-[10px] text-slate-500 font-mono">Importance: {f.weight}%</div>
            </div>
          ))}
        </div>
      </div>

      {/* Plain Language Explainer */}
      <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 flex items-start gap-3 shadow-sm">
        <div className="p-2 rounded-xl bg-white text-[#243d78] border border-blue-200 mt-0.5 flex-shrink-0 shadow-sm">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
        </div>
        <div className="space-y-1 text-xs">
          <span className="font-bold text-slate-900 block text-sm">What Your Score Means ({calculatedViabilityScore}/100)</span>
          <p className="text-slate-600 leading-relaxed">
            Any score above 75 means this is a practical, money-making business idea. We check 5 simple things: Customer Demand, Ease of Setup, Why Customers Pick You, Profit Margins, and Everyday Risks. Use the tabs below to check setup costs, monthly income, and how to handle risks.
          </p>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-200 gap-6 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab("scoring")}
          className={`pb-3 text-xs sm:text-sm font-semibold transition border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "scoring"
              ? "border-[#243d78] text-[#243d78]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Award className="w-4 h-4 text-[#243d78]" />
          1. Overall Score ({calculatedViabilityScore}/100)
        </button>
        <button
          onClick={() => setActiveTab("cloud")}
          className={`pb-3 text-xs sm:text-sm font-semibold transition border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "cloud"
              ? "border-[#243d78] text-[#243d78]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Cloud className="w-4 h-4 text-[#243d78]" />
          2. Setup &amp; Tools Needed
        </button>
        <button
          onClick={() => setActiveTab("revenue")}
          className={`pb-3 text-xs sm:text-sm font-semibold transition border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "revenue"
              ? "border-[#243d78] text-[#243d78]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <IndianRupee className="w-4 h-4 text-[#243d78]" />
          3. Monthly Income &amp; Expenses
        </button>
        <button
          onClick={() => setActiveTab("risks")}
          className={`pb-3 text-xs sm:text-sm font-semibold transition border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "risks"
              ? "border-[#243d78] text-[#243d78]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-amber-600" />
          4. Risks &amp; How to Avoid Them
        </button>
      </div>

      {/* Tab 1: AI Scoring Engine Breakdown */}
      {activeTab === "scoring" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-[#243d78]" />
                Score Breakdown (Adjust What Matters Most to You)
              </h3>
              <p className="text-xs text-slate-600">
                Move the sliders below based on your priorities to see how your overall score changes right away.
              </p>
            </div>
            <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Current Score: {calculatedViabilityScore}/100
            </span>
          </div>

          <div className="space-y-3">
            {factors.map((factor) => (
              <div
                key={factor.id}
                className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200 text-[#243d78] font-extrabold flex items-center justify-center text-xs font-mono shadow-sm">
                      {factor.score}%
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 tracking-tight">{factor.name}</h4>
                      <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{factor.rationale}</p>
                    </div>
                  </div>

                  {/* Weight Slider Control */}
                  <div className="flex items-center gap-3 self-end sm:self-center bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                    <span className="text-[11px] text-slate-600 font-medium">
                      Importance: <strong className="text-[#243d78] font-mono">{factor.weight}%</strong>
                    </span>
                    <input
                      type="range"
                      min="5"
                      max="50"
                      step="5"
                      value={factor.weight}
                      onChange={(e) => handleWeightChange(factor.id, parseInt(e.target.value))}
                      className="w-24 accent-[#243d78] cursor-pointer"
                    />
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden p-0.5 border border-slate-200">
                  <div
                    className="bg-[#243d78] h-full rounded-full transition-all duration-500"
                    style={{ width: `${factor.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Radar Chart Summary Cards */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2.5">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Final Summary
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              With a score of <strong className="text-emerald-700 font-bold">{calculatedViabilityScore}/100</strong>, this business idea beats our 75/100 pass mark. Healthy profit margins, simple daily operations, and steady local demand make this a <span className="text-emerald-800 font-semibold">&quot;Strong Go&quot;</span> idea.
            </p>
          </div>
        </div>
      )}

      {/* Tab 2: Technical Feasibility & Cloud Architecture */}
      {activeTab === "cloud" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Provider & Estimated Costs */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 block">
                Recommended Setup
              </span>
              <div className="text-sm sm:text-base font-bold text-slate-900 mt-1.5 flex items-center gap-2">
                <Cloud className="w-5 h-5 text-[#243d78] flex-shrink-0" />
                <span>{feasibility.cloudArchitecture.recommendedProvider}</span>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 block">
                Tools &amp; Software (Start)
              </span>
              <div className="text-base sm:text-lg font-bold text-emerald-700 mt-1.5 font-mono">
                {feasibility.cloudArchitecture.estimatedMonthlyCloudCost.mvp}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 block">
                Tools &amp; Software (Growing)
              </span>
              <div className="text-base sm:text-lg font-bold text-[#243d78] mt-1.5 font-mono">
                {feasibility.cloudArchitecture.estimatedMonthlyCloudCost.growth}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 block">
                Tools &amp; Software (Full Scale)
              </span>
              <div className="text-base sm:text-lg font-bold text-blue-900 mt-1.5 font-mono">
                {feasibility.cloudArchitecture.estimatedMonthlyCloudCost.scale}
              </div>
            </div>
          </div>

          {/* Interactive Cloud Architecture Diagram Visualizer */}
          <div className="space-y-3">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#243d78]" />
              5 Parts of Your Business Setup
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {feasibility.cloudArchitecture.diagramComponents.map((comp, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition-all duration-200 space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-semibold text-[#243d78] uppercase tracking-wider font-mono">
                      {comp.category}
                    </span>
                    <h4 className="text-xs font-bold text-slate-900">{comp.name}</h4>
                    <p className="text-[11px] text-slate-600 leading-relaxed">{comp.details}</p>
                  </div>
                  <div className="pt-2.5 border-t border-slate-100 text-[10px] text-slate-400 font-mono flex items-center justify-between">
                    <span>Part 0{idx + 1}</span>
                    <div className="w-1.5 h-1.5 rounded-full bg-[#243d78]" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Third-Party APIs Integrated */}
          <div className="space-y-3">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#243d78]" />
              Helpful Tools &amp; Services You Need
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {feasibility.cloudArchitecture.thirdPartyAPIs.map((api, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between hover:border-slate-300 transition"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900">{api.name}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{api.purpose}</div>
                  </div>
                  <span className="text-[11px] text-blue-900 font-mono font-medium px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 whitespace-nowrap">
                    {api.costTier}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Revenue Model & Interactive Runway Simulator */}
      {activeTab === "revenue" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Key Unit Economics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 block">
                Cost to Get 1 Customer
              </span>
              <div className="text-base sm:text-lg font-bold text-amber-700 mt-1 font-mono">
                {feasibility.revenueModel.keyUnitEconomics.cacEstimate}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 block">
                Total Sales Per Customer
              </span>
              <div className="text-base sm:text-lg font-bold text-emerald-700 mt-1 font-mono">
                {feasibility.revenueModel.keyUnitEconomics.ltvEstimate}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 block">
                Sales vs. Ad Cost Ratio
              </span>
              <div className="text-base sm:text-lg font-bold text-[#243d78] mt-1 font-mono">
                {feasibility.revenueModel.keyUnitEconomics.ltvCacRatio}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 block">
                Profit Margin
              </span>
              <div className="text-base sm:text-lg font-bold text-blue-900 mt-1 font-mono">
                {feasibility.revenueModel.keyUnitEconomics.grossMargin}
              </div>
            </div>
          </div>

          {/* Pricing Tiers */}
          <div className="space-y-3">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-emerald-600" />
              Suggested Pricing Plans
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {feasibility.revenueModel.pricingTiers.map((tier, idx) => (
                <div
                  key={idx}
                  className={`p-6 rounded-3xl border transition-all duration-200 flex flex-col justify-between ${
                    tier.highlighted
                      ? "bg-white border-2 border-[#243d78] shadow-md ring-1 ring-[#243d78]/20 -translate-y-1"
                      : "bg-white border border-slate-200 shadow-sm hover:border-slate-300"
                  }`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        {tier.tier}
                      </span>
                      {tier.highlighted && (
                        <span className="text-[10px] bg-[#243d78] text-white font-bold px-2.5 py-0.5 rounded-full shadow-sm">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-extrabold text-slate-900 font-mono">{tier.price}</span>
                      <span className="text-xs text-slate-500">{tier.billing}</span>
                    </div>
                    <ul className="space-y-2.5 pt-3 border-t border-slate-100 text-xs text-slate-700">
                      {tier.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                          <span className="leading-snug">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Financial Runway Simulator */}
          <div className="space-y-4 p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#243d78]" />
                  12-Month Income &amp; Expense Calculator
                </h4>
                <p className="text-xs text-slate-600">
                  Test different average prices and customer growth speeds to see when your business makes profit.
                </p>
              </div>

              <div className="flex items-center gap-4 text-xs flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-slate-600 font-medium">Avg. Price / Buyer (₹):</span>
                  <div className="flex items-center bg-slate-50 border border-slate-300 rounded-lg px-2 focus-within:border-blue-600">
                    <span className="text-slate-500 font-bold text-xs mr-1">₹</span>
                    <input
                      type="number"
                      min="50"
                      max="100000"
                      value={blendedPrice}
                      onChange={(e) => setBlendedPrice(parseInt(e.target.value, 10) || 1500)}
                      className="w-20 py-1 bg-transparent text-slate-900 font-bold font-mono text-xs focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-600 font-medium">Growth:</span>
                  <input
                    type="number"
                    min="5"
                    max="50"
                    value={monthlyGrowthRate}
                    onChange={(e) => setMonthlyGrowthRate(parseInt(e.target.value) || 15)}
                    className="w-14 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-300 text-[#243d78] font-bold font-mono text-xs focus:outline-none focus:border-blue-600"
                  />
                  <span className="text-slate-500 font-mono">% per month</span>
                </div>
              </div>
            </div>

            {/* Visual Runway Comparison Chart: Projected Revenue vs Operating Cost */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5 text-[#243d78]" />
                  Monthly Sales vs. Monthly Expenses
                </span>
                <span className="text-[10px] text-blue-900 font-mono bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  Profit &amp; Growth Chart
                </span>
              </div>

              <div className="h-56 w-full pt-1">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dynamicRunway} margin={{ top: 10, right: 15, left: -5, bottom: 5 }}>
                    <defs>
                      <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#243d78" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#243d78" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#dc2626" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#dc2626" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="month"
                      stroke="#94a3b8"
                      tick={{ fill: "#64748b", fontSize: 11 }}
                    />
                    <YAxis
                      stroke="#94a3b8"
                      tickFormatter={(val) => formatRupeesCompact(Number(val))}
                      tick={{ fill: "#64748b", fontSize: 11 }}
                    />
                    <Tooltip
                      formatter={(val: any, name: any) => [
                        `₹${Number(val).toLocaleString("en-IN")}`,
                        name === "revenue" ? "Expected Income" : "Monthly Expenses",
                      ]}
                      labelFormatter={(label) => `Month: ${label}`}
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        borderColor: "#cbd5e1",
                        borderRadius: "0.75rem",
                        fontSize: "12px",
                        color: "#0f172a",
                        boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                      }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }}
                      formatter={(value) => (
                        <span className="text-slate-700 font-medium">
                          {value === "revenue" ? "Expected Monthly Sales" : "Monthly Running Costs"}
                        </span>
                      )}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#243d78"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#revenueGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="cost"
                      stroke="#dc2626"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#costGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Simulated Timeline Projection Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2.5 pt-2">
              {dynamicRunway.map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-white border border-slate-200 text-center space-y-1 hover:border-slate-300 transition shadow-sm">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block font-mono">{item.month}</span>
                  <div className="text-xs font-bold text-emerald-700 font-mono">₹{item.revenue.toLocaleString("en-IN")}</div>
                  <div className="text-[10px] text-slate-500 font-mono">{item.users} Buyers</div>
                  <div className="text-[9px] text-[#243d78] font-semibold font-mono">{item.margin}% Profit</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: 2x2 Risk Matrix & Mitigation Blueprint */}
      {activeTab === "risks" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Visual 2x2 Risk Matrix Grid */}
          <div className="space-y-3">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              Common Business Risks &amp; How to Handle Them
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* High Severity / High Probability */}
              <div className="p-5 rounded-3xl bg-rose-50/70 border border-rose-200 space-y-2.5 shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-rose-800 uppercase tracking-wider">
                  <span>Big Impact · Likely</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-mono font-semibold border border-rose-200">Watch Closely</span>
                </div>
                <p className="text-xs font-bold text-slate-900">Other Businesses Copying Your Idea</p>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  <strong className="text-rose-800">How to handle it:</strong> Build strong trust with regular customers, keep your quality steady, and offer personal service that big competitors don&apos;t match.
                </p>
              </div>

              {/* High Severity / Low Probability */}
              <div className="p-5 rounded-3xl bg-amber-50/70 border border-amber-200 space-y-2.5 shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-amber-800 uppercase tracking-wider">
                  <span>Big Impact · Less Likely</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-mono font-semibold border border-amber-200">Backup Plan</span>
                </div>
                <p className="text-xs font-bold text-slate-900">Mistakes in Orders, Billing, or Service Quality</p>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  <strong className="text-amber-800">How to handle it:</strong> Keep a simple daily checklist to double-check orders and bills before customers receive them.
                </p>
              </div>

              {/* Low Severity / High Probability */}
              <div className="p-5 rounded-3xl bg-blue-50/70 border border-blue-200 space-y-2.5 shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-[#243d78] uppercase tracking-wider">
                  <span>Medium Impact · Common</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-[#243d78] text-[10px] font-mono font-semibold border border-blue-200">Daily Habit</span>
                </div>
                <p className="text-xs font-bold text-slate-900">Slow Service During Busy Hours</p>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  <strong className="text-[#243d78]">How to handle it:</strong> Prepare popular items early and schedule extra help during peak evening or weekend hours.
                </p>
              </div>

              {/* Low Severity / Low Probability */}
              <div className="p-5 rounded-3xl bg-emerald-50/70 border border-emerald-200 space-y-2.5 shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-800 uppercase tracking-wider">
                  <span>Small Impact · Rare</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-mono font-semibold border border-emerald-200">Routine Check</span>
                </div>
                <p className="text-xs font-bold text-slate-900">Unexpected Jump in Monthly Bills</p>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  <strong className="text-emerald-800">How to handle it:</strong> Review your rent, tools, and ad costs every week and set a strict monthly spending cap.
                </p>
              </div>
            </div>
          </div>

          {/* Actionable Mitigations Table */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-emerald-600" />
              Full List of Risks &amp; Simple Fixes
            </h4>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 uppercase text-[10px] tracking-wider border-b border-slate-200 font-mono">
                  <tr>
                    <th className="px-4 py-3.5 font-semibold">Risk to Watch</th>
                    <th className="px-4 py-3.5 font-semibold">How Likely</th>
                    <th className="px-4 py-3.5 font-semibold">Impact</th>
                    <th className="px-4 py-3.5 font-semibold text-[#243d78]">How to Handle It</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {feasibility.risksAndMitigations.map((risk, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition">
                      <td className="px-4 py-3.5 font-semibold text-slate-900">{risk.risk}</td>
                      <td className="px-4 py-3.5">
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          {risk.probability}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[10px] font-mono font-semibold border ${
                            risk.severity === "High"
                              ? "bg-rose-50 text-rose-800 border-rose-200"
                              : "bg-amber-50 text-amber-800 border-amber-200"
                          }`}
                        >
                          {risk.severity}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 leading-relaxed">{risk.mitigation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Unified Standard Bottom Navigation */}
      <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2.5 rounded-xl bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 transition text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Competitors</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="px-6 py-2.5 rounded-xl bg-[#243d78] hover:bg-[#1a2d5a] text-white text-xs sm:text-sm font-bold shadow-md border border-[#12224d] transition flex items-center gap-2 cursor-pointer"
        >
          <span>Next: Step-by-Step Launch Plan</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
