"use client";

import React, { useState } from "react";
import {
  TrendingUp,
  Globe,
  Radio,
  ExternalLink,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Users,
  Sparkles,
  BarChart3,
  Check,
  X,
  Target,
  Clock,
  Compass,
  IndianRupee,
  Zap,
  MapPin,
  HelpCircle,
  ChevronRight,
  Info,
  CheckCircle2,
  AlertCircle,
  Award,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import { StartupIdea, MarketValidation, FounderProfile } from "@/types";
import { BelagaviGoogleMap } from "@/components/BelagaviGoogleMap";
import {
  resolveSectorKey,
  filterBelagaviCompetitors,
  normalizeBelagaviAreaQuery,
  BELAGAVI_SECTORS,
  BELAGAVI_AREAS,
} from "@/lib/belagavi-data";

interface StepMarketValidationProps {
  idea: StartupIdea;
  validation: MarketValidation;
  onNext: () => void;
  onBack: () => void;
  isEvaluatingCloud: boolean;
  profile?: FounderProfile | null;
}

export const StepMarketValidation: React.FC<StepMarketValidationProps> = ({
  idea,
  validation,
  onNext,
  onBack,
  isEvaluatingCloud,
  profile,
}) => {
  // Default directly to competitors so the user sees them immediately!
  const [activeTab, setActiveTab] = useState<"competitors" | "market" | "users">("competitors");
  const [showMap, setShowMap] = useState(false);
  const [showJargonGuide, setShowJargonGuide] = useState(false);
  const [competitorFilter, setCompetitorFilter] = useState<"all" | "Direct" | "Indirect">("all");
  const [battlecardView, setBattlecardView] = useState<"both" | "chart" | "table">("both");

  // Automatically detect the sector from the idea's domain, business type, and tags
  const detectedSector = React.useMemo((): "food" | "education" | "healthcare" | "construction" => {
    return resolveSectorKey(idea.domain, idea.businessType, idea.tags);
  }, [idea.domain, idea.businessType, idea.tags]);

  const [activeSector, setActiveSector] = useState<"food" | "education" | "healthcare" | "construction">(detectedSector);

  const initialArea = React.useMemo(() => {
    const raw = profile?.targetArea || validation.competitors[0]?.locality || "all";
    return normalizeBelagaviAreaQuery(raw) || "all";
  }, [profile?.targetArea, validation.competitors]);

  const [activeArea, setActiveArea] = useState<string>(initialArea);

  const activeAreaDisplayName = React.useMemo(() => {
    const found = BELAGAVI_AREAS.find((a) => a.id === activeArea);
    return found ? found.name : activeArea;
  }, [activeArea]);

  const ideaContext = React.useMemo(() => {
    return `${idea.name} ${idea.tagline || ""} ${idea.problemStatement || ""} ${idea.solution || ""} ${idea.businessType || ""} ${(idea.tags || []).join(" ")}`;
  }, [idea]);

  // Synchronize when idea changes
  React.useEffect(() => {
    setActiveSector(detectedSector);
  }, [detectedSector]);

  // Synchronize when profile targetArea changes
  React.useEffect(() => {
    if (profile?.targetArea) {
      setActiveArea(normalizeBelagaviAreaQuery(profile.targetArea) || "all");
    }
  }, [profile?.targetArea]);

  // Compute live competitors from Belagavi database for the current sector, area, and course focus
  const sectorBelagaviData = React.useMemo(() => {
    return filterBelagaviCompetitors(activeSector, activeArea, ideaContext);
  }, [activeSector, activeArea, ideaContext]);

  // Ensure battlecards strictly show authentic, relevant Belagavi competitors for the selected sector, area & course
  const currentCompetitorList = React.useMemo(() => {
    const isGenericOrNational = validation.competitors.some(
      (c) =>
        c.name.toLowerCase().includes("blue tokai") ||
        c.name.toLowerCase().includes("third wave") ||
        c.name.toLowerCase().includes("subko") ||
        c.name.toLowerCase().includes("legacy mass") ||
        c.name.toLowerCase().includes("legacy incumbent") ||
        c.name.toLowerCase().includes("unorganized local mom") ||
        c.name.toLowerCase().includes("competitor 1") ||
        c.name.toLowerCase().includes("competitor 2") ||
        c.name.toLowerCase().includes("competitor 3") ||
        (c.fundingOrScale || "").toLowerCase().includes("series b") ||
        (c.fundingOrScale || "").toLowerCase().includes("series c")
    );

    const isMedicalCourse = /medical|mbbs|neet|nursing|paramedical|dental|clinical/i.test(ideaContext);
    const hasMismatchedMedicalCollege =
      activeSector === "education" &&
      !isMedicalCourse &&
      validation.competitors.some((c) => {
        const n = (c.name || "").toLowerCase();
        return (
          n.includes("jnmc") ||
          n.includes("kaher") ||
          n.includes("kle academy") ||
          n.includes("medical college") ||
          n.includes("bims paramedical")
        );
      });

    // If active sector changed, education course filtering applies, or validation has generic/mismatched competitors, use filtered Belagavi sector data
    if (
      isGenericOrNational ||
      hasMismatchedMedicalCollege ||
      activeSector === "education" ||
      activeSector !== detectedSector ||
      (activeArea && activeArea !== "all")
    ) {
      return sectorBelagaviData.competitors;
    }

    // Check if validation.competitors has authentic Belagavi competitors
    const hasLocalBelagaviData = validation.competitors.some(
      (c) => Boolean(c.locality) || Boolean(c.address && c.address.toLowerCase().includes("belagavi"))
    );

    if (hasLocalBelagaviData && validation.competitors.length > 0) {
      return validation.competitors;
    }

    return sectorBelagaviData.competitors;
  }, [validation.competitors, activeSector, detectedSector, sectorBelagaviData, activeArea, ideaContext]);

  // Filtered competitors for tab 2
  const displayedCompetitors = React.useMemo(() => {
    if (competitorFilter === "all") return currentCompetitorList;
    return currentCompetitorList.filter((c) => c.type === competitorFilter);
  }, [currentCompetitorList, competitorFilter]);

  // Separate competitors into (1) Same particular area rivals and (2) Nearby areas that may affect the business
  const { sameAreaCompetitors, nearbyAreaCompetitors, isFilteredBySpecificArea } = React.useMemo(() => {
    const normalizedAreaId = normalizeBelagaviAreaQuery(activeArea);
    const isAllBelagavi = !normalizedAreaId || normalizedAreaId === "all";

    if (isAllBelagavi) {
      return {
        sameAreaCompetitors: displayedCompetitors,
        nearbyAreaCompetitors: [] as typeof displayedCompetitors,
        isFilteredBySpecificArea: false,
      };
    }

    const same: typeof displayedCompetitors = [];
    const nearby: typeof displayedCompetitors = [];

    displayedCompetitors.forEach((c) => {
      const isDirect =
        c.isDirectAreaMatch !== undefined
          ? c.isDirectAreaMatch
          : (c.areaId === normalizedAreaId ||
             (c.locality && normalizeBelagaviAreaQuery(c.locality) === normalizedAreaId));

      if (isDirect) {
        same.push(c);
      } else {
        nearby.push(c);
      }
    });

    return {
      sameAreaCompetitors: same,
      nearbyAreaCompetitors: nearby,
      isFilteredBySpecificArea: true,
    };
  }, [displayedCompetitors, activeArea]);

  const {
    competitorComparisonMatrix,
    targetUserAnalysis: rawTargetUserAnalysis,
    regionalMarketDynamics,
    targetSegments,
  } = validation;

  // Always guarantee non-empty customer & outreach analysis (never blank even if Gemini omitted targetUserAnalysis)
  const targetUserAnalysis = React.useMemo(() => {
    const areaLabel = activeAreaDisplayName || "Belagavi";
    const fallbackPersonaTitle = idea.targetPersona?.title || profile?.targetAudience || "Local Belagavi Customers";
    const fallbackPainPoints =
      idea.targetPersona?.painPoints && idea.targetPersona.painPoints.length > 0
        ? idea.targetPersona.painPoints
        : [
            `Hard to find reliable, high-quality ${idea.domain || "service"} options nearby in ${areaLabel}`,
            "Lack of transparent pricing and clear quality standards at older outlets",
            "Inconvenient booking, follow-up, or support options",
          ];

    const fallback = {
      personaName: fallbackPersonaTitle,
      roleTitle: fallbackPersonaTitle.split(" at ")[0] || "Main Buyer",
      organizationType: profile?.targetAudience || `${BELAGAVI_SECTORS[activeSector]?.label || idea.domain} Buyers in ${areaLabel}`,
      acutePainPoints: fallbackPainPoints,
      buyingTriggerMoments: [
        `Looking for a trusted, modern option right in ${areaLabel}`,
        "Hearing good word-of-mouth reviews from friends, classmates, or neighbors",
        "Wanting clear pricing, convenient timings, and personal attention",
      ],
      willingnessToPayRange: idea.targetPersona?.willingnessToPay || "₹500 - ₹5,000 / visit or month",
      decisionMakers: [
        "Direct Customer / Household Decision Maker",
        "Parents or Family Members (for education & family services)",
        "Local Team or Business Owners (for bulk/group orders)",
      ],
      acquisitionChannels: [
        {
          channel: `Google Maps & Local Search in ${areaLabel}`,
          effectiveness: "High" as const,
          estimatedCac: "₹150 - ₹400 / customer",
        },
        {
          channel: "Instagram Reels, Local Groups & WhatsApp Sharing",
          effectiveness: "High" as const,
          estimatedCac: "₹200 - ₹500 / customer",
        },
        {
          channel: "Walk-in Demos, Free Trials & Referral Discounts",
          effectiveness: "Medium" as const,
          estimatedCac: "₹100 - ₹300 / customer",
        },
      ],
      adoptionFriction: `New customers in ${areaLabel} may hesitate to switch from places they already know until they see your quality first-hand.`,
      retentionDrivers: [
        "Consistent, friendly service and clean space every single visit",
        "WhatsApp updates, membership perks, and quick personal support",
        "Fair pricing with visible results and honest care",
      ],
    };

    if (!rawTargetUserAnalysis) return fallback;

    const looksLikeFakePersonName = (val?: string) => {
      if (!val) return true;
      const t = val.trim();
      if (/customer|buyer|family|families|student|patient|athlete|fitness|enthusiast|parent|resident|owner|shop|clinic|hospital|contractor|builder|professional|worker|college|youth|senior|adult|household|member|user|people|client|local|belagavi|enterprise|business/i.test(t)) {
        return false;
      }
      const words = t.split(/\s+/);
      return words.length >= 2 && words.length <= 3 && words.every((w) => /^[A-Z][a-z.'-]+$/.test(w));
    };

    return {
      personaName:
        rawTargetUserAnalysis.personaName && !looksLikeFakePersonName(rawTargetUserAnalysis.personaName)
          ? rawTargetUserAnalysis.personaName
          : fallback.personaName,
      roleTitle:
        rawTargetUserAnalysis.roleTitle && !looksLikeFakePersonName(rawTargetUserAnalysis.roleTitle)
          ? rawTargetUserAnalysis.roleTitle
          : fallback.roleTitle,
      organizationType:
        rawTargetUserAnalysis.organizationType && !/private enterprise/i.test(rawTargetUserAnalysis.organizationType)
          ? rawTargetUserAnalysis.organizationType
          : fallback.organizationType,
      acutePainPoints:
        rawTargetUserAnalysis.acutePainPoints && rawTargetUserAnalysis.acutePainPoints.length > 0
          ? rawTargetUserAnalysis.acutePainPoints
          : fallback.acutePainPoints,
      buyingTriggerMoments:
        rawTargetUserAnalysis.buyingTriggerMoments && rawTargetUserAnalysis.buyingTriggerMoments.length > 0
          ? rawTargetUserAnalysis.buyingTriggerMoments
          : fallback.buyingTriggerMoments,
      willingnessToPayRange: rawTargetUserAnalysis.willingnessToPayRange || fallback.willingnessToPayRange,
      decisionMakers:
        rawTargetUserAnalysis.decisionMakers && rawTargetUserAnalysis.decisionMakers.length > 0
          ? rawTargetUserAnalysis.decisionMakers
          : fallback.decisionMakers,
      acquisitionChannels:
        rawTargetUserAnalysis.acquisitionChannels && rawTargetUserAnalysis.acquisitionChannels.length > 0
          ? rawTargetUserAnalysis.acquisitionChannels
          : fallback.acquisitionChannels,
      adoptionFriction: rawTargetUserAnalysis.adoptionFriction || fallback.adoptionFriction,
      retentionDrivers:
        rawTargetUserAnalysis.retentionDrivers && rawTargetUserAnalysis.retentionDrivers.length > 0
          ? rawTargetUserAnalysis.retentionDrivers
          : fallback.retentionDrivers,
    };
  }, [rawTargetUserAnalysis, idea, profile, activeAreaDisplayName, activeSector]);

  // Ground matrix competitors strictly in Belagavi rivals for the current sector
  const matrixCompetitors = React.useMemo(() => {
    if (!competitorComparisonMatrix) return [];
    const hasGenericMatrixComps = competitorComparisonMatrix.competitors.some((c) => {
      const n = (c.name || "").toLowerCase();
      return (
        n.includes("blue tokai") ||
        n.includes("third wave") ||
        n.includes("subko") ||
        n.includes("competitor 1") ||
        n.includes("competitor 2") ||
        n.includes("competitor 3") ||
        n.includes("legacy mass")
      );
    });

    if (
      hasGenericMatrixComps ||
      activeSector === "education" ||
      activeSector !== detectedSector ||
      (activeArea && activeArea !== "all") ||
      competitorComparisonMatrix.competitors.length === 0
    ) {
      return displayedCompetitors.slice(0, 3).map((dc) => ({
        name: dc.brand || dc.name,
        scores: competitorComparisonMatrix.features.reduce((acc, feat, idx) => {
          acc[feat] = idx === 0 ? dc.locality : dc.type === "Direct" ? "Direct Rival" : false;
          return acc;
        }, {} as Record<string, any>),
      }));
    }

    return competitorComparisonMatrix.competitors;
  }, [competitorComparisonMatrix, displayedCompetitors, activeSector, detectedSector]);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Top Header & Action Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold mb-2">
            <Radio className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
            Step 3 of 6: Local Competitors &amp; Market
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Competitors &amp; Market for <span className="text-[#243d78]">{idea.name}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mt-1">
            See existing Belagavi businesses in your area, how you can stand out, and how many customers you can get.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap md:flex-nowrap flex-shrink-0">
          <button
            type="button"
            onClick={() => setShowJargonGuide(!showJargonGuide)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 cursor-pointer shadow-sm whitespace-nowrap ${
              showJargonGuide
                ? "bg-blue-50 text-[#243d78] border-blue-200"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
            }`}
            title="See simple explanations of business terms"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#243d78]" />
            <span>{showJargonGuide ? "Hide Guide" : "Simple Guide"}</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="px-3.5 py-2 rounded-xl bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 transition text-xs font-medium flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={isEvaluatingCloud}
            className="px-4 py-2.5 rounded-xl bg-[#243d78] hover:bg-[#1a2d5a] text-white text-xs sm:text-sm font-semibold shadow-sm border border-[#12224d] transition flex items-center gap-2 disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            {isEvaluatingCloud ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Checking...</span>
              </>
            ) : (
              <>
                <span>Next: Score &amp; Costs</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Beginner-Friendly Jargon Buster / Plain English Dictionary (Collapsible) */}
      {showJargonGuide && (
        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-sm animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#243d78] font-bold text-sm">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Business Terms Explained in Simple English</span>
            </div>
            <span className="text-[11px] text-slate-500">Quick 1-minute overview</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#243d78]" /> Total Market (TAM)
              </span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Total money spent across all of India each year by people buying this type of product or service.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-blue-900 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-blue-600" /> Regional Market (SAM)
              </span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Money spent by potential customers in Karnataka and Belagavi district whom you can actually reach.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                <IndianRupee className="w-3.5 h-3.5 text-emerald-600" /> Realistic 3-Year Target (SOM)
              </span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                What a single well-run shop or firm can realistically earn in revenue over 3 years.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-amber-900 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-amber-600" /> Annual Market Growth (CAGR)
              </span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                How fast customer demand in this industry is growing every year in India. Higher means more new customers.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-rose-900 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-rose-600" /> Cost to Get a Customer (CAC)
              </span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                The marketing, signboards, or advertising expense needed to win one paying customer. Lower is better.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-blue-900 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" /> Key Advantage (Why You Win)
              </span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                The special reason (better hygiene, faster delivery, better quality, lower price) why customers will choose you.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tabs Navigation - Put Competitors First by default! */}
      <div className="flex border-b border-slate-200 gap-3 sm:gap-6 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setActiveTab("competitors")}
          className={`pb-3 text-xs sm:text-sm font-semibold transition border-b-2 flex items-center gap-2 flex-shrink-0 cursor-pointer ${
            activeTab === "competitors"
              ? "border-[#243d78] text-[#243d78]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <MapPin className="w-4 h-4 text-[#243d78]" />
          <span>📍 1. Local Competitors in Belagavi</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-[#243d78] border border-blue-200 font-mono font-medium">
            {displayedCompetitors.length} Found
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("market")}
          className={`pb-3 text-xs sm:text-sm font-semibold transition border-b-2 flex items-center gap-2 flex-shrink-0 cursor-pointer ${
            activeTab === "market"
              ? "border-[#243d78] text-[#243d78]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Globe className="w-4 h-4 text-[#243d78]" />
          <span>💰 2. Market Demand &amp; Potential Earnings</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("users")}
          className={`pb-3 text-xs sm:text-sm font-semibold transition border-b-2 flex items-center gap-2 flex-shrink-0 cursor-pointer ${
            activeTab === "users"
              ? "border-[#243d78] text-[#243d78]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Users className="w-4 h-4 text-[#243d78]" />
          <span>👥 3. Customers &amp; How to Reach Them</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 2: MARKET ANALYSIS & SIZING */}
      {/* ========================================================================= */}
      {activeTab === "market" && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* Quick 30-Second Summary Cards (Moved inside Market Tab so Competitor cards are immediately visible!) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: 3-Year Opportunity */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600 font-semibold">
                <span className="flex items-center gap-1.5 text-slate-800">
                  <IndianRupee className="w-4 h-4 text-emerald-600" /> Realistic 3-Year Target
                </span>
                <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded font-mono font-medium">₹ INR</span>
              </div>
              <div className="text-2xl font-black text-slate-900">{validation.som.value}</div>
              <p className="text-[11px] text-slate-500 leading-snug">
                Estimated revenue achievable over 36 months in Belagavi and nearby areas.
              </p>
            </div>

            {/* Card 2: Industry Growth Rate */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600 font-semibold">
                <span className="flex items-center gap-1.5 text-slate-800">
                  <TrendingUp className="w-4 h-4 text-[#243d78]" /> Annual Market Growth
                </span>
                <span className="text-[10px] bg-blue-50 text-blue-800 border border-blue-200 px-1.5 py-0.5 rounded font-mono font-medium">Per Year</span>
              </div>
              <div className="text-2xl font-black text-[#243d78]">{validation.cagr}</div>
              <p className="text-[11px] text-slate-500 leading-snug">
                Year-over-year market growth rate, showing growing consumer demand.
              </p>
            </div>

            {/* Card 3: Top Competitor & Edge */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600 font-semibold">
                <span className="flex items-center gap-1.5 text-slate-800">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" /> Why People Choose You
                </span>
                <span className="text-[10px] bg-indigo-50 text-indigo-800 border border-indigo-200 px-1.5 py-0.5 rounded font-medium">Your Edge</span>
              </div>
              <div className="text-sm font-bold text-slate-900 line-clamp-2">
                {idea.innovationMoat || validation.competitors[0]?.ourDifferentiation || "Better Quality & Service"}
              </div>
              <p className="text-[11px] text-slate-500 leading-snug">
                What makes customers pick you instead of {validation.competitors[0]?.name || "older businesses"}.
              </p>
            </div>

            {/* Card 4: Primary Buyer & Channel */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600 font-semibold">
                <span className="flex items-center gap-1.5 text-slate-800">
                  <Users className="w-4 h-4 text-sky-600" /> Main Customers
                </span>
                <span className="text-[10px] bg-sky-50 text-sky-800 border border-sky-200 px-1.5 py-0.5 rounded font-medium">Customers</span>
              </div>
              <div className="text-sm font-bold text-slate-900 truncate">
                {targetUserAnalysis?.personaName || idea.targetPersona.title}
              </div>
              <div className="text-[11px] text-emerald-700 font-semibold">
                Typical Spend: {targetUserAnalysis?.willingnessToPayRange || idea.targetPersona.willingnessToPay}
              </div>
              <p className="text-[10px] text-slate-500 truncate">
                Best Way to Reach Them: {targetUserAnalysis?.acquisitionChannels[0]?.channel || "Local Word-of-Mouth & Signboards"}
              </p>
            </div>
          </div>
          {/* Visual Market Sizing Funnel & Growth Speed */}
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#243d78]" />
                  How Big Is This Business Market?
                </h3>
                <p className="text-xs text-slate-600">
                  See the overall market size, how much is in Belagavi &amp; nearby areas, and what you can aim to earn in 3 years.
                </p>
              </div>
            </div>

            {/* Stepped Sizing Hierarchy Container */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Level 1: TAM */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-3 relative overflow-hidden group hover:border-slate-300 transition">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-[#243d78]" /> Step 1 · Overall Market
                    </span>
                    <span className="text-[10px] font-semibold text-blue-900 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      Total Market
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900">{validation.tam.value}</div>
                  <div className="text-xs font-semibold text-[#243d78]">Total Money Spent Each Year</div>
                  <p className="text-xs text-slate-600 leading-relaxed">{validation.tam.description}</p>
                </div>
                <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                  <span>Total spending across everyone buying this kind of product or service.</span>
                </div>
              </div>

              {/* Level 2: SAM */}
              <div className="p-5 rounded-2xl bg-white border border-blue-200 shadow-sm flex flex-col justify-between space-y-3 relative overflow-hidden group hover:border-blue-300 transition">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-blue-600" /> Step 2 · Local Reach
                    </span>
                    <span className="text-[10px] font-semibold text-blue-900 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      Reachable Area
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-[#243d78]">{validation.sam.value}</div>
                  <div className="text-xs font-semibold text-blue-900">Market You Can Serve Nearby</div>
                  <p className="text-xs text-slate-600 leading-relaxed">{validation.sam.description}</p>
                </div>
                <div className="pt-3 border-t border-slate-100 text-[11px] text-blue-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                  <span>Customers in Belagavi and nearby cities whom you can actually reach.</span>
                </div>
              </div>

              {/* Level 3: SOM */}
              <div className="p-5 rounded-2xl bg-white border-2 border-emerald-500 shadow-sm flex flex-col justify-between space-y-3 relative overflow-hidden group hover:border-emerald-600 transition">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Step 3 · Your 3-Year Goal
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      3-Year Target
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-700">{validation.som.value}</div>
                  <div className="text-xs font-semibold text-emerald-800">Realistic Sales in 3 Years</div>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">{validation.som.description}</p>
                </div>
                <div className="pt-3 border-t border-emerald-100 text-[11px] text-emerald-800 flex items-center gap-1.5 font-medium">
                  <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 stroke-[3]" />
                  <span>A realistic earnings target if you win even a small 1–3% share of local buyers.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Customer Segments Priority Breakdown */}
          {targetSegments && targetSegments.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Target className="w-4 h-4 text-[#243d78]" />
                    Who Will Buy From You First?
                  </h3>
                  <p className="text-xs text-slate-600">
                    Start by focusing on customer groups who urgently need what you offer and buy quickly.
                  </p>
                </div>
                <span className="text-xs text-slate-500 hidden sm:inline">
                  {targetSegments.length} Customer Groups
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {targetSegments.map((seg, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                          Group {idx + 1}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900">{seg.segment}</h4>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            seg.urgency === "Critical"
                              ? "bg-rose-50 text-rose-800 border-rose-200"
                              : seg.urgency === "High"
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : "bg-blue-50 text-blue-800 border-blue-200"
                          }`}
                        >
                          {seg.urgency} Need
                        </span>
                        <span className="text-[10px] font-mono font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {seg.sizeShare} Share
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100">
                      <div>
                        <span className="text-[10px] text-slate-500 block">How Fast They Decide:</span>
                        <span className="font-semibold text-slate-800">{seg.salesCycle}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Where to Start:</span>
                        <span className="font-medium text-emerald-700">
                          {seg.urgency === "Critical" || seg.salesCycle.includes("week")
                            ? "🎯 Focus Here First"
                            : "Expand Later"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Regional & Strategic Market Dynamics */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Why Demand Is Growing in Belagavi
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Strategic Summary */}
              <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <span>Overall Market Overview</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {validation.marketSummary}
                </p>
              </div>

              {/* Regional Dynamics (if present) */}
              {regionalMarketDynamics ? (
                <div className="p-4 rounded-xl bg-white border border-blue-200 shadow-sm space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#243d78]">
                    <MapPin className="w-4 h-4 text-rose-500" />
                    <span>Local Belagavi Market Notes</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {regionalMarketDynamics}
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#243d78]">
                    <Globe className="w-4 h-4 text-blue-600" />
                    <span>Growing Local Demand</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    More families, students, and businesses in growing cities like Belagavi are looking for clean, reliable, and convenient options.
                  </p>
                </div>
              )}
            </div>

            {/* Tavily Web Intelligence (if present) */}
            {validation.tavilyResearchSummary && (
              <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 text-xs sm:text-sm text-slate-800 leading-relaxed flex items-start gap-3 shadow-sm">
                <Globe className="w-5 h-5 text-[#243d78] flex-shrink-0 mt-0.5" />
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <strong className="text-[#243d78]">Latest Online Market Research</strong>
                    <span className="text-[10px] bg-white text-blue-800 px-2 py-0.5 rounded font-semibold border border-blue-200">
                      Web Search Summary
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{validation.tavilyResearchSummary}</p>
                </div>
              </div>
            )}
          </div>

          {/* Real-Time API Market Trends & Signals */}
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-600" />
                Recent Industry News &amp; Trends
              </h3>
              <div className="flex items-center gap-2">
                {validation.usedTavily && (
                  <span className="text-[11px] text-blue-800 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200 flex items-center gap-1 font-semibold">
                    <Globe className="w-3 h-3 text-blue-600" />
                    Web Verified
                  </span>
                )}
                <span className="text-[11px] text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 font-medium">
                  Updated
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {validation.realTimeTrends.map((trend, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm space-y-3 flex flex-col justify-between hover:border-slate-300 transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        {trend.source}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          trend.sentiment === "Bullish"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                        }`}
                      >
                        {trend.sentiment}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-900 leading-snug">
                      {trend.headline}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <span className="text-emerald-700 font-medium">{trend.growthSignal}</span>
                    {trend.url && (
                      <a
                        href={trend.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#243d78] hover:underline flex items-center gap-1 font-semibold"
                      >
                        Source <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 1: LOCAL BELAGAVI COMPETITOR ANALYSIS (Default Active Tab) */}
      {/* ========================================================================= */}
      {activeTab === "competitors" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Clean Top Control Bar: Area Dropdown, Filters & Map Toggle */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#243d78] text-white flex items-center justify-center font-bold text-lg shadow-sm flex-shrink-0">
                {activeSector === "food" ? "🍽️" : activeSector === "education" ? "🎓" : activeSector === "healthcare" ? "🏥" : "🏗️"}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Sector:</span>
                  <span className="text-sm font-extrabold text-[#243d78]">{BELAGAVI_SECTORS[activeSector].label}</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />
                  <span className="text-xs text-slate-700 font-semibold">Area in Belagavi:</span>
                  <select
                    value={activeArea}
                    onChange={(e) => setActiveArea(e.target.value)}
                    className="text-xs font-bold text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-lg px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-blue-600/20 cursor-pointer"
                  >
                    {BELAGAVI_AREAS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Map Toggle Button - Keeps map collapsed by default so cards are seen immediately without scrolling! */}
              <button
                type="button"
                onClick={() => setShowMap(!showMap)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer shadow-sm ${
                  showMap
                    ? "bg-blue-50 text-[#243d78] border-blue-300 ring-2 ring-blue-500/20"
                    : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                }`}
              >
                <MapPin className="w-3.5 h-3.5 text-rose-600" />
                <span>{showMap ? "Hide Belagavi Map" : "🗺️ View Belagavi Map"}</span>
              </button>

              {/* Competitor Filter */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
                <button
                  type="button"
                  onClick={() => setCompetitorFilter("all")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    competitorFilter === "all"
                      ? "bg-[#243d78] text-white shadow-sm font-bold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/70"
                  }`}
                >
                  All ({currentCompetitorList.length})
                </button>
                <button
                  type="button"
                  onClick={() => setCompetitorFilter("Direct")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    competitorFilter === "Direct"
                      ? "bg-rose-700 text-white shadow-sm font-bold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/70"
                  }`}
                >
                  Direct Only ({currentCompetitorList.filter((c) => c.type === "Direct").length})
                </button>
              </div>
            </div>
          </div>

          {/* Collapsible Belagavi Google Map - Only shows when user clicks "View Belagavi Map" */}
          {showMap && (
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-rose-600" />
                  <span>Interactive Map of Competitors in Belagavi</span>
                </h3>
                <button
                  onClick={() => setShowMap(false)}
                  className="text-xs text-slate-500 hover:text-slate-800 underline font-medium cursor-pointer"
                >
                  Close Map
                </button>
              </div>
              <BelagaviGoogleMap
                compact
                activeSector={activeSector}
                initialArea={activeArea}
                ideaContext={ideaContext}
                onSectorChange={(s) => setActiveSector(s)}
                onAreaChange={(a) => setActiveArea(normalizeBelagaviAreaQuery(a) || "all")}
              />
            </div>
          )}

          {/* Competitor Cards Grid: Grouped by Same Particular Area vs. Nearby Belagavi Areas */}
          {isFilteredBySpecificArea && nearbyAreaCompetitors.length > 0 ? (
            <div className="space-y-8">
              {/* GROUP 1: In-Locality Competitors (Existing Businesses in Selected Area) */}
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50/50 to-white border border-emerald-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-emerald-600 text-white shadow-xs">
                        <MapPin className="w-4 h-4" />
                      </span>
                      <h3 className="text-base font-extrabold text-slate-900">
                        Existing Businesses in {activeAreaDisplayName}
                      </h3>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                        {sameAreaCompetitors.length} in this area
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 pl-8">
                      These businesses are already open and operating in {activeAreaDisplayName}. They serve the same local streets and neighborhood customers.
                    </p>
                  </div>
                  <span className="text-xs font-bold text-emerald-800 bg-white px-3 py-1.5 rounded-xl border border-emerald-200 shadow-2xs whitespace-nowrap self-start sm:self-auto">
                    🟢 Immediate Local Competitors
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {sameAreaCompetitors.map((comp, idx) => (
                    <div
                      key={comp.name + idx}
                      className="p-5 rounded-2xl bg-white border-2 border-emerald-500/30 hover:border-emerald-500 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4 relative overflow-hidden"
                    >
                      <div className="space-y-3">
                        {/* Header: Name + Badge */}
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5 mb-1">
                              <span className="text-[9px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1 font-mono">
                                <MapPin className="w-2.5 h-2.5 text-emerald-600" />
                                SAME AREA: {comp.locality || activeAreaDisplayName}
                              </span>
                            </div>
                            <h4 className="text-base font-extrabold text-slate-900">{comp.name}</h4>
                            <span className="text-[11px] text-slate-500 block">{comp.fundingOrScale}</span>
                          </div>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                              comp.type === "Direct"
                                ? "bg-rose-50 text-rose-800 border-rose-200"
                                : "bg-blue-50 text-blue-800 border-blue-200"
                            }`}
                          >
                            {comp.type === "Direct" ? "Direct Rival" : "Other Option"}
                          </span>
                        </div>

                        {/* Address / Locality */}
                        {(comp.address || comp.locality) && (
                          <div className="flex items-center gap-1.5 text-[11px] text-emerald-800 bg-emerald-50/80 px-2.5 py-1.5 rounded-xl border border-emerald-200">
                            <MapPin className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                            <span className="truncate font-semibold">{comp.address || comp.locality}</span>
                          </div>
                        )}

                        {/* How they affect your business */}
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                          <span className="text-[10px] uppercase font-bold text-slate-700 block mb-0.5">
                            👀 Why this matters to you:
                          </span>
                          <p className="text-slate-800 text-[11px] leading-relaxed">
                            {comp.nearbyAreaImpactNote || `Directly serves customers in ${comp.locality}.`}
                          </p>
                        </div>

                        {/* Competitor Strength */}
                        {comp.strengths && (
                          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                            <span className="text-[10px] uppercase font-bold text-slate-600 block mb-0.5">
                              ⭐ What they do well:
                            </span>
                            <p className="text-slate-700">{comp.strengths}</p>
                          </div>
                        )}

                        {/* Competitor Vulnerability */}
                        <div className="p-2.5 rounded-xl bg-rose-50/70 border border-rose-200 text-xs">
                          <span className="text-[10px] uppercase font-bold text-rose-700 block mb-0.5">
                            ⚠️ Where they fall short (Complaints/Weakness):
                          </span>
                          <p className="text-slate-800">{comp.weaknesses}</p>
                        </div>

                        {/* Our Advantage */}
                        <div className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs">
                          <span className="text-[10px] uppercase font-bold text-emerald-800 block mb-0.5">
                            💡 How you can win over their customers:
                          </span>
                          <p className="text-emerald-900 font-medium">{comp.ourDifferentiation}</p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-500 flex items-center justify-between">
                        <span className="font-medium text-emerald-800">Competitor #{idx + 1}</span>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(comp.name + " " + (comp.address || comp.locality || "Belagavi"))}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#243d78] font-bold hover:underline flex items-center gap-1"
                        >
                          <span>📍 View on Google Maps</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* GROUP 2: Nearby Businesses in Belagavi That May Affect You */}
              <div className="space-y-4 pt-4 border-t-2 border-dashed border-slate-200">
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50/40 to-white border border-amber-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-amber-600 text-white shadow-xs">
                        <Compass className="w-4 h-4" />
                      </span>
                      <h3 className="text-base font-extrabold text-slate-900">
                        Nearby Businesses in Belagavi (That May Affect You)
                      </h3>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                        {nearbyAreaCompetitors.length} nearby businesses
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 pl-8">
                      Popular, established spots in neighboring areas (like Camp, Tilakwadi, or Khade Bazar). Customers might travel a short distance to visit them instead.
                    </p>
                  </div>
                  <span className="text-xs font-bold text-amber-800 bg-white px-3 py-1.5 rounded-xl border border-amber-200 shadow-2xs whitespace-nowrap self-start sm:self-auto flex items-center gap-1">
                    🟡 Nearby Alternatives
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {nearbyAreaCompetitors.map((comp, idx) => (
                    <div
                      key={comp.name + idx}
                      className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-amber-400 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4 relative overflow-hidden"
                    >
                      <div className="space-y-3">
                        {/* Header: Name + Badge */}
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5 mb-1">
                              <span className="text-[9px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200 flex items-center gap-1 font-mono">
                                <Compass className="w-2.5 h-2.5 text-amber-600" />
                                NEARBY: {comp.locality} {comp.distanceKm ? `(~${comp.distanceKm} km)` : ""}
                              </span>
                            </div>
                            <h4 className="text-base font-extrabold text-slate-900">{comp.name}</h4>
                            <span className="text-[11px] text-slate-500 block">{comp.fundingOrScale}</span>
                          </div>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                              comp.type === "Direct"
                                ? "bg-rose-50 text-rose-800 border-rose-200"
                                : "bg-blue-50 text-blue-800 border-blue-200"
                            }`}
                          >
                            {comp.type === "Direct" ? "Direct Rival" : "Other Option"}
                          </span>
                        </div>

                        {/* Address / Locality */}
                        {(comp.address || comp.locality) && (
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-700 bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200">
                            <MapPin className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                            <span className="truncate font-semibold">{comp.address || comp.locality}</span>
                          </div>
                        )}

                        {/* How this nearby rival affects you */}
                        <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs">
                          <span className="text-[10px] uppercase font-bold text-amber-800 block mb-0.5 flex items-center gap-1">
                            👀 Why this matters to you:
                          </span>
                          <p className="text-amber-950 font-medium text-[11px] leading-relaxed">
                            {comp.nearbyAreaImpactNote || `Well-known establishment in ${comp.locality}. May attract customers away from your area.`}
                          </p>
                        </div>

                        {/* Competitor Strength */}
                        {comp.strengths && (
                          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                            <span className="text-[10px] uppercase font-bold text-slate-600 block mb-0.5">
                              ⭐ What they do well:
                            </span>
                            <p className="text-slate-700">{comp.strengths}</p>
                          </div>
                        )}

                        {/* Competitor Vulnerability */}
                        <div className="p-2.5 rounded-xl bg-rose-50/70 border border-rose-200 text-xs">
                          <span className="text-[10px] uppercase font-bold text-rose-700 block mb-0.5">
                            ⚠️ Where they fall short (Complaints/Weakness):
                          </span>
                          <p className="text-slate-800">{comp.weaknesses}</p>
                        </div>

                        {/* Our Advantage */}
                        <div className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs">
                          <span className="text-[10px] uppercase font-bold text-emerald-800 block mb-0.5">
                            💡 How you can win over their customers:
                          </span>
                          <p className="text-emerald-900 font-medium">{comp.ourDifferentiation}</p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-500 flex items-center justify-between">
                        <span className="font-medium text-amber-800">Nearby Competitor #{idx + 1}</span>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(comp.name + " " + (comp.address || comp.locality || "Belagavi"))}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#243d78] font-bold hover:underline flex items-center gap-1"
                        >
                          <span>📍 View on Google Maps</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Target className="w-4 h-4 text-[#243d78]" />
                  <span>Existing Competitors in Belagavi</span>
                </h3>
                <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  📍 {displayedCompetitors.length} Active Businesses Found
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {displayedCompetitors.map((comp, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      {/* Header: Name + Badge */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-base font-extrabold text-slate-900">{comp.name}</h4>
                          <span className="text-[11px] text-slate-500 block">{comp.fundingOrScale}</span>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                            comp.type === "Direct"
                              ? "bg-rose-50 text-rose-800 border-rose-200"
                              : "bg-blue-50 text-blue-800 border-blue-200"
                          }`}
                        >
                          {comp.type === "Direct" ? "Direct Rival" : "Other Option"}
                        </span>
                      </div>

                      {/* Address / Locality */}
                      {(comp.address || comp.locality) && (
                        <div className="flex items-center gap-1.5 text-[11px] text-blue-700 bg-blue-50/80 px-2.5 py-1.5 rounded-xl border border-blue-100">
                          <MapPin className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />
                          <span className="truncate font-semibold">{comp.address || comp.locality}</span>
                        </div>
                      )}

                      {/* Competitor Strength */}
                      {comp.strengths && (
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                          <span className="text-[10px] uppercase font-bold text-slate-600 block mb-0.5">
                            ⭐ What they do well:
                          </span>
                          <p className="text-slate-700">{comp.strengths}</p>
                        </div>
                      )}

                      {/* Competitor Vulnerability */}
                      <div className="p-2.5 rounded-xl bg-rose-50/70 border border-rose-200 text-xs">
                        <span className="text-[10px] uppercase font-bold text-rose-700 block mb-0.5">
                          ⚠️ Where they fall short (Complaints/Weakness):
                        </span>
                        <p className="text-slate-800">{comp.weaknesses}</p>
                      </div>

                      {/* Our Advantage */}
                      <div className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs">
                        <span className="text-[10px] uppercase font-bold text-emerald-800 block mb-0.5">
                          💡 How you can win over their customers:
                        </span>
                        <p className="text-emerald-900 font-medium">{comp.ourDifferentiation}</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-500 flex items-center justify-between">
                      <span>Competitor #{idx + 1}</span>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(comp.name + " " + (comp.address || comp.locality || "Belagavi"))}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#243d78] font-bold hover:underline flex items-center gap-1"
                      >
                        <span>📍 View on Google Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Competitor Feature Comparison Matrix (Battlecard) & Visual Comparison Chart */}
          {competitorComparisonMatrix && (() => {
            const totalFeatures = competitorComparisonMatrix.features.length || 1;
            const competitorChartData = [
              {
                name: `${idea.name} (Our Product)`,
                coverage: 100,
                supportedCount: totalFeatures,
                total: totalFeatures,
                isOurProduct: true,
                color: "#243d78",
              },
              ...matrixCompetitors.map((c, cIdx) => {
                let count = 0;
                competitorComparisonMatrix.features.forEach((feat) => {
                  const val = c.scores[feat];
                  if (val === true) count += 1;
                  else if (typeof val === "string" && val.toLowerCase() !== "false" && val.toLowerCase() !== "no") count += 0.5;
                });
                const pct = Math.min(100, Math.round((count / totalFeatures) * 100));
                const colors = ["#475569", "#64748b", "#0284c7", "#d97706"];
                return {
                  name: c.name.split("(")[0].trim(),
                  coverage: pct,
                  supportedCount: Math.round(count * 10) / 10,
                  total: totalFeatures,
                  isOurProduct: false,
                  color: colors[cIdx % colors.length],
                };
              }),
            ];

            return (
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <Zap className="w-4 h-4 text-[#243d78]" />
                      How You Compare With Competitors
                    </h3>
                    <p className="text-xs text-slate-600">
                      See side-by-side what you offer compared to other businesses in Belagavi.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="bg-slate-100 border border-slate-200 p-0.5 rounded-xl flex items-center gap-1 text-xs">
                      <button
                        type="button"
                        onClick={() => setBattlecardView("both")}
                        className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                          battlecardView === "both"
                            ? "bg-[#243d78] text-white shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        Both
                      </button>
                      <button
                        type="button"
                        onClick={() => setBattlecardView("chart")}
                        className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 cursor-pointer ${
                          battlecardView === "chart"
                            ? "bg-[#243d78] text-white shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <BarChart3 className="w-3 h-3 text-slate-300" />
                        <span>Comparison Chart</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setBattlecardView("table")}
                        className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                          battlecardView === "table"
                            ? "bg-[#243d78] text-white shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        Comparison Table
                      </button>
                    </div>

                    <span className="text-xs text-emerald-800 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                      ✨ Clear Advantage
                    </span>
                  </div>
                </div>

                {/* Visual Competitive Capability Moat Chart */}
                {(battlecardView === "both" || battlecardView === "chart") && (
                  <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-[#243d78]" />
                        <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                          Overall Feature &amp; Service Comparison
                        </span>
                      </div>
                      <span className="text-[10px] text-blue-900 font-mono bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        Score %
                      </span>
                    </div>

                    <div className="h-56 w-full pt-1">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={competitorChartData}
                          layout="vertical"
                          margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                          <XAxis
                            type="number"
                            domain={[0, 100]}
                            stroke="#94a3b8"
                            tickFormatter={(v) => `${v}%`}
                            tick={{ fill: "#64748b", fontSize: 11 }}
                          />
                          <YAxis
                            type="category"
                            dataKey="name"
                            stroke="#94a3b8"
                            width={160}
                            tick={{ fill: "#334155", fontSize: 11 }}
                          />
                          <Tooltip
                            formatter={(val: any, _name: any, item: any) => [
                              `${val}% (${item.payload.supportedCount}/${item.payload.total} features offered)`,
                              "Service Score",
                            ]}
                            contentStyle={{
                              backgroundColor: "#ffffff",
                              borderColor: "#cbd5e1",
                              borderRadius: "0.75rem",
                              fontSize: "12px",
                              color: "#0f172a",
                              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                            }}
                          />
                          <Bar dataKey="coverage" radius={[0, 8, 8, 0]} maxBarSize={28}>
                            {competitorChartData.map((entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={entry.color}
                                stroke={entry.isOurProduct ? "#12224d" : undefined}
                                strokeWidth={entry.isOurProduct ? 1.5 : 0}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {/* Table Matrix */}
                {(battlecardView === "both" || battlecardView === "table") && (
                  <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-700 uppercase text-[10px] tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Service / Feature</th>
                          <th className="px-4 py-3 font-bold text-[#243d78] bg-blue-50/70 border-x border-blue-200">
                            {idea.name} (Your Business)
                          </th>
                          {matrixCompetitors.map((c, i) => (
                            <th key={i} className="px-4 py-3 font-semibold text-slate-600">
                              {c.name.split("(")[0].trim()}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {competitorComparisonMatrix.features.map((feat, fIdx) => (
                          <tr key={fIdx} className="hover:bg-slate-50 transition">
                            <td className="px-4 py-3 font-medium text-slate-900">{feat}</td>
                            <td className="px-4 py-3 font-bold text-emerald-800 bg-emerald-50/30 border-x border-slate-200">
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
                                <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" /> Available
                              </span>
                            </td>
                            {matrixCompetitors.map((c, cIdx) => {
                              const val = c.scores[feat];
                              return (
                                <td key={cIdx} className="px-4 py-3 text-slate-600">
                                  {typeof val === "boolean" ? (
                                    val ? (
                                      <span className="inline-flex items-center text-emerald-700 gap-1 font-semibold">
                                        <Check className="w-3.5 h-3.5" /> Yes
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center text-rose-600 gap-1 font-semibold">
                                        <X className="w-3.5 h-3.5" /> No
                                      </span>
                                    )
                                  ) : (
                                    <span className="text-[11px] px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-600">
                                      {val}
                                    </span>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: TARGET USER ANALYSIS & BUYING JOURNEY */}
      {/* ========================================================================= */}
      {activeTab === "users" && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* Customer Groups & Typical Spend (No fictional persona names) */}
          <div className="rounded-2xl p-6 bg-white border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm">
            <div className="space-y-2.5 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] uppercase tracking-wider font-bold text-[#243d78] bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200 flex items-center gap-1.5">
                  <Users className="w-3 h-3" /> Who Your Customers Are
                </span>
                <span className="text-xs text-slate-500">in {activeAreaDisplayName}</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                {targetUserAnalysis.personaName}
              </h3>
              {targetSegments && targetSegments.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {targetSegments.map((seg, i) => (
                    <span
                      key={i}
                      className="text-[11px] font-medium text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg"
                    >
                      {seg.segment} ({seg.sizeShare})
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center flex-shrink-0 w-full md:w-auto">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 block">
                Typical Customer Spend
              </span>
              <span className="text-lg sm:text-xl font-black text-emerald-700 mt-0.5 block">
                {targetUserAnalysis.willingnessToPayRange}
              </span>
              <span className="text-[10px] text-emerald-800 font-medium">Average Price Range</span>
            </div>
          </div>

          {/* Customer Pain Points vs Buying Catalysts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Left: What Hurts (Pain Points) */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-700 flex items-center gap-2">
                  <X className="w-4 h-4 text-rose-600" /> Everyday Problems They Face
                </h4>
                <span className="text-[10px] bg-rose-50 text-rose-800 border border-rose-200 px-2 py-0.5 rounded font-medium">
                  Why They Need You
                </span>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-700">
                {targetUserAnalysis.acutePainPoints.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50/50 border border-rose-100 leading-relaxed"
                  >
                    <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-700 font-bold flex items-center justify-center flex-shrink-0 text-xs mt-0.5">
                      ✕
                    </span>
                    <span className="text-slate-800">{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: What Triggers Purchase (Buying Catalysts) */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-600" /> When &amp; Why They Buy
                </h4>
                <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded font-medium">
                  Best Moments to Sell
                </span>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-700">
                {targetUserAnalysis.buyingTriggerMoments.map((trigger, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50/50 border border-emerald-100 leading-relaxed"
                  >
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center flex-shrink-0 text-xs mt-0.5">
                      ✓
                    </span>
                    <span className="text-slate-800">{trigger}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Adoption Friction & Counter-Strategy (if present) */}
          {targetUserAnalysis.adoptionFriction && (
            <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-slate-800 leading-relaxed flex items-start gap-3 shadow-sm">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <strong className="text-amber-900 block">What Might Make New Customers Hesitate:</strong>
                <p className="text-slate-700">{targetUserAnalysis.adoptionFriction}</p>
                <div className="text-[11px] text-[#243d78] pt-1 font-medium">
                  💡 <em>Tip: Offer a simple free sample, trial visit, or easy demo so first-time customers feel comfortable trying you out.</em>
                </div>
              </div>
            </div>
          )}

          {/* Customer Acquisition Channels with Plain-English CAC */}
          <div className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#243d78]" />
                  Best Ways to Reach Customers &amp; Marketing Cost
                </h4>
                <p className="text-xs text-slate-600">
                  Where to find your customers and roughly how much you spend to bring in each new buyer.
                </p>
              </div>
              <span className="text-[11px] text-slate-500">
                Good rule: A customer should earn you 3× what you spend to get them
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {targetUserAnalysis.acquisitionChannels.map((channel, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm space-y-3 flex flex-col justify-between hover:border-slate-300 transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        Way #{idx + 1}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          channel.effectiveness === "High"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : channel.effectiveness === "Medium"
                            ? "bg-blue-50 text-blue-800 border-blue-200"
                            : "bg-amber-50 text-amber-800 border-amber-200"
                        }`}
                      >
                        {channel.effectiveness} Return
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 leading-snug">{channel.channel}</p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 text-[11px]">Est. Ad Cost / Buyer:</span>
                    <span className="text-emerald-700 font-bold font-mono">{channel.estimatedCac}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Decision Makers & Retention Drivers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            {/* Buying Decision Makers */}
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#243d78] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" /> Who Decides to Buy
                </span>
                <span className="text-[10px] text-slate-500">Decision Makers</span>
              </div>
              <p className="text-slate-500 text-[11px]">
                The people who choose whether to buy from you:
              </p>
              <ul className="space-y-1.5 text-slate-700">
                {targetUserAnalysis.decisionMakers.map((dm, i) => (
                  <li key={i} className="flex items-center gap-2 p-1.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#243d78]" />
                    <span className="font-medium text-slate-800">{dm}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Retention Drivers */}
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-emerald-600" /> Why Customers Keep Coming Back
                </span>
                <span className="text-[10px] text-emerald-700 font-medium">Repeat Business</span>
              </div>
              <p className="text-slate-500 text-[11px]">
                What keeps your regular customers happy and loyal to your business:
              </p>
              <ul className="space-y-1.5 text-slate-700">
                {targetUserAnalysis.retentionDrivers.map((rd, i) => (
                  <li key={i} className="flex items-center gap-2 p-1.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                    <span className="font-medium text-slate-800">{rd}</span>
                  </li>
                ))}
              </ul>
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
          <span>Back to Choose Idea</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={isEvaluatingCloud}
          className="px-6 py-2.5 rounded-xl bg-[#243d78] hover:bg-[#1a2d5a] text-white text-xs sm:text-sm font-bold shadow-md border border-[#12224d] transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isEvaluatingCloud ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Checking Feasibility...</span>
            </>
          ) : (
            <>
              <span>Next: Practical Feasibility</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
