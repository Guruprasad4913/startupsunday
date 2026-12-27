import React, { useState, useMemo } from "react";
import {
  Sparkles,
  ArrowRight,
  Compass,
  Rocket,
  IndianRupee,
  Users,
  Clock,
  Globe2,
  Lightbulb,
  Zap,
  Coffee,
  Package,
  Factory,
  Sprout,
  HeartPulse,
  Truck,
  Store,
  GraduationCap,
  Leaf,
  Cpu,
  Check,
  HardHat,
  Mail,
  HelpCircle,
  MapPin,
  Target,
  ChevronRight,
} from "lucide-react";
import { FounderProfile, MapLocation, StartupIdea } from "@/types";
import { GLOBAL_STARTUP_HUBS, DEFAULT_LOCATION } from "@/lib/location-data";
import { BelagaviGoogleMap } from "@/components/BelagaviGoogleMap";
import {
  BELAGAVI_LOCATION,
  BELAGAVI_AREAS,
  BELAGAVI_SECTORS,
  filterBelagaviCompetitors,
  resolveSectorKey,
} from "@/lib/belagavi-data";

interface StepInputProps {
  onGenerate: (profile: FounderProfile) => void;
  onDirectValidateIdea?: (idea: StartupIdea, profile: FounderProfile) => void;
  isLoading: boolean;
  initialProfile?: FounderProfile;
  defaultEmail?: string;
  onOpenHelp?: () => void;
}

const BUDGET_PRESETS = [
  { label: "< ₹5 Lakhs", value: "< ₹5,00,000 (Bootstrapped Lean MVP)" },
  { label: "₹5L - ₹25L", value: "₹5,00,000 - ₹25,00,000 (Angel Seed)" },
  { label: "₹25L - ₹1 Crore", value: "₹25,00,000 - ₹1,00,00,000 (Pre-Seed Fund)" },
  { label: "₹1 Crore+", value: "₹1,00,00,000+ (Institutional Venture)" },
];

const TIMEFRAME_OPTIONS = [
  "1-3 Months Full Beta",
  "30-Day Pilot Launch",
  "2-Week Rapid MVP (Minimum Viable Product) Sprint",
  "6 Months Enterprise Grade",
];

const INDUSTRY_CATEGORIES = [
  {
    id: "food",
    label: "Food & Beverage",
    domain: "Food & Beverage",
    businessType: "Food & Beverage / Cafe",
    badge: "Cafe & Dining",
    icon: Coffee,
    color: "hover:border-amber-400 hover:bg-amber-50/50",
    activeColor: "border-amber-500 bg-amber-50 text-amber-900",
    exampleProblem: "Specialty single-origin micro-roastery cafe chain with whole-bean monthly doorstep subscription club",
    skills: "Culinary Operations, Supply Chain & Hospitality",
    audience: "Urban Professionals & Coffee Enthusiasts",
  },
  {
    id: "education",
    label: "Education & Coaching",
    domain: "Education",
    businessType: "Education & Coaching Institutes",
    badge: "Academies & Coaching",
    icon: GraduationCap,
    color: "hover:border-cyan-400 hover:bg-cyan-50/50",
    activeColor: "border-cyan-600 bg-cyan-50 text-cyan-900",
    exampleProblem: "Hands-on weekend robotics, 3D printing and electronics maker labs for K-12 students",
    skills: "Curriculum Design, Coaching & Studio Operations",
    audience: "Parents of K-12 Students & Progressive Schools",
  },
  {
    id: "wellness",
    label: "Healthcare & Wellness",
    domain: "Healthcare & Wellness",
    businessType: "Healthcare & Wellness",
    badge: "Clinics & Studios",
    icon: HeartPulse,
    color: "hover:border-rose-400 hover:bg-rose-50/50",
    activeColor: "border-rose-600 bg-rose-50 text-rose-900",
    exampleProblem: "Boutique contrast recovery studio offering infrared saunas, cold plunge suites and pneumatic compression",
    skills: "Physiotherapy, Wellness Operations & Studio Management",
    audience: "Everyday Athletes, Gym-Goers & Stressed Executives",
  },
  {
    id: "construction",
    label: "Construction & Infra",
    domain: "Construction & Infrastructure",
    businessType: "Construction & Infrastructure",
    badge: "Building & Materials",
    icon: HardHat,
    color: "hover:border-emerald-400 hover:bg-emerald-50/50",
    activeColor: "border-emerald-600 bg-emerald-50 text-emerald-900",
    exampleProblem: "Factory-manufactured precast modular wall panels and turnkey commercial interior fit-out contracting company",
    skills: "Civil Engineering, Site Contracting & Materials Supply",
    audience: "Contractors, Commercial Developers & Property Owners",
  },
];

export const StepInput: React.FC<StepInputProps> = ({
  onGenerate,
  onDirectValidateIdea,
  isLoading,
  initialProfile,
  defaultEmail,
  onOpenHelp,
}) => {
  // Founder's Email / Gmail
  const [founderEmail, setFounderEmail] = useState<string>(
    initialProfile?.founderEmail || defaultEmail || ""
  );

  // Selected category preset (empty by default)
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  // Business Type
  const [businessType, setBusinessType] = useState<string>(
    initialProfile?.businessType || ""
  );


  // 1. Startup Concept or Problem Statement
  const [customContext, setCustomContext] = useState<string>(
    initialProfile?.customContext || ""
  );

  // Optional exact startup name
  const [startupName, setStartupName] = useState<string>("");

  // 2. Target Industry / Domains (comma-separated or text)
  const [domainsInput, setDomainsInput] = useState<string>(
    initialProfile?.domains?.join(", ") || ""
  );

  // 3. Founder Skills & Strengths
  const [skillsInput, setSkillsInput] = useState<string>(
    initialProfile?.skills?.join(", ") || ""
  );

  // 4. Initial Budget in Indian Rupees
  const [budget, setBudget] = useState<string>(
    initialProfile?.budget || ""
  );

  // 5. Target Customer Audience
  const [targetAudience, setTargetAudience] = useState<string>(
    initialProfile?.targetAudience || ""
  );

  // 6. Launch Timeframe
  const [timeframe, setTimeframe] = useState<string>(
    initialProfile?.timeframe || ""
  );

  // 7. Target Location / Hub - Defaults to Belagavi, Karnataka
  const [targetLocation, setTargetLocation] = useState<MapLocation>(
    initialProfile?.targetLocation || BELAGAVI_LOCATION
  );
  // 8. Particular Area / Locality in Belagavi
  const [belagaviArea, setBelagaviArea] = useState<string>(
    initialProfile?.targetArea || "Tilakwadi / Congress Rd"
  );
  const [customBelagaviArea, setCustomBelagaviArea] = useState<string>("");
  const [showBelagaviMap, setShowBelagaviMap] = useState<boolean>(false);
  const [showMoreOptions, setShowMoreOptions] = useState<boolean>(false);

  const resolvedBelagaviArea = customBelagaviArea.trim() || belagaviArea;

  const activeSectorKey = useMemo((): "food" | "education" | "healthcare" | "construction" => {
    return resolveSectorKey(domainsInput || selectedCategory, businessType, [customContext]);
  }, [selectedCategory, domainsInput, businessType, customContext]);

  const getBelagaviSectorKey = (catId: string): "food" | "education" | "healthcare" | "construction" => {
    if (catId === "food") return "food";
    if (catId === "education") return "education";
    if (catId === "wellness" || catId === "healthcare") return "healthcare";
    if (catId === "construction") return "construction";
    return activeSectorKey;
  };

  const parseList = (str: string, fallback: string[]): string[] => {
    const list = str
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return list.length > 0 ? list : fallback;
  };

  const handleSelectCategory = (cat: typeof INDUSTRY_CATEGORIES[0]) => {
    if (selectedCategory === cat.id) {
      setSelectedCategory("");
      setDomainsInput("");
      setBusinessType("");
      return;
    }
    const isPresetOrEmpty =
      !customContext.trim() ||
      INDUSTRY_CATEGORIES.some((c) => c.exampleProblem === customContext.trim());
    setSelectedCategory(cat.id);
    setDomainsInput(cat.domain);
    setBusinessType(cat.businessType);
    if (isPresetOrEmpty) {
      setCustomContext(cat.exampleProblem);
    }
    if (!skillsInput.trim()) setSkillsInput(cat.skills);
    if (!targetAudience.trim()) setTargetAudience(cat.audience);
  };

  // Submit profile to synthesize tailored concepts
  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedDomainStr = domainsInput.trim() || "Food & Beverage";
    const domains = parseList(resolvedDomainStr, ["Food & Beverage"]);
    const skills = parseList(skillsInput, ["Business Operations & Local Sales"]);

    const resolvedBusinessType = businessType || "Food & Beverage / Cafe & Dining";

    const finalArea = customBelagaviArea.trim() || belagaviArea;
    const profile: FounderProfile = {
      domains,
      skills,
      businessType: resolvedBusinessType,
      interests: domains,
      targetAudience: targetAudience.trim() || "Local Belagavi Customers",
      budget: budget.trim() || "₹5,00,000 - ₹25,00,000 (Seed Angel)",
      timeframe: timeframe.trim() || "1-3 Months Full Beta",
      customContext: customContext.trim(),
      targetArea: finalArea,
      targetLocation: {
        ...(targetLocation || BELAGAVI_LOCATION),
        city: finalArea.includes("All") ? "Belagavi (Belgaum)" : `Belagavi (${finalArea})`,
        keyHubs: [finalArea, ...(BELAGAVI_LOCATION.keyHubs || [])],
      },
      founderEmail: founderEmail.trim() || undefined,
    };

    onGenerate(profile);
  };

  // Directly validate exact idea if provided
  const handleDirectValidate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!domainsInput.trim() && !startupName.trim() && !customContext.trim()) {
      alert("Please provide a Startup Name, Domain, or Problem Statement.");
      return;
    }
    const domains = parseList(domainsInput, ["Commercial Venture"]);
    const skills = parseList(skillsInput, ["Business Operations & Execution"]);

    const resolvedBusinessType = businessType || "Commercial Operations";

    const finalArea = customBelagaviArea.trim() || belagaviArea;
    const profile: FounderProfile = {
      domains,
      skills,
      businessType: resolvedBusinessType,
      interests: domains,
      targetAudience: targetAudience.trim() || "Target Customers",
      budget: budget.trim() || "₹5,00,000 - ₹25,00,000",
      timeframe: timeframe.trim() || "1-3 Months Full Beta",
      customContext: customContext.trim(),
      targetArea: finalArea,
      targetLocation: {
        ...(targetLocation || BELAGAVI_LOCATION),
        city: finalArea.includes("All") ? "Belagavi (Belgaum)" : `Belagavi (${finalArea})`,
        keyHubs: [finalArea, ...(BELAGAVI_LOCATION.keyHubs || [])],
      },
      founderEmail: founderEmail.trim() || undefined,
    };

    const finalName = startupName.trim() || `${domains[0] || "NextGen"} Venture`;
    const finalProblem = customContext.trim() || `Lack of high-quality, transparent, and sustainable solutions in ${domains.join(", ")}`;

    const directIdea: StartupIdea = {
      id: `idea-${Date.now()}`,
      name: finalName,
      tagline: `High-Impact Solution for ${domains[0] || "Market"}`,
      domain: domains[0] || "Commerce",
      businessType: resolvedBusinessType,
      problemStatement: finalProblem,
      solution: `An innovative and operationally grounded business model delivering direct customer value for ${domains.join(", ")}...`,
      targetPersona: {
        title: targetAudience.trim() || "Target Customer",
        painPoints: ["High operational overhead", "Fragmented legacy options", "Lack of verified quality"],
        willingnessToPay: "₹500 - ₹2,500 / order or monthly service",
      },
      whyNow: "Changing consumer preferences toward authentic quality, local sustainability, and transparent supply chains",
      innovationMoat: "Proprietary formulation/operations, direct grower/producer partnerships, and customer loyalty retention",
      tags: [...domains, businessType || "Commercial"],
      initialFeasibilityScore: 90,
    };

    if (onDirectValidateIdea) {
      onDirectValidateIdea(directIdea, profile);
    } else {
      onGenerate(profile);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Neat, Clean Header */}
      <div className="text-center space-y-2.5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Step 1 of 6: Tell Us Your Business Idea</span>
          {onOpenHelp && (
            <button
              type="button"
              onClick={onOpenHelp}
              className="ml-2 pl-2 border-l border-blue-200 text-emerald-700 hover:text-emerald-800 flex items-center gap-1 font-bold text-[11px] transition cursor-pointer"
            >
              <HelpCircle className="w-3 h-3 text-emerald-600" />
              <span>Need Help?</span>
            </button>
          )}
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          Plan Your Business in <span className="gradient-text">Belagavi</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
          Pick a business type and your Belagavi area below to see nearby competitors, estimated earnings, and a simple step-by-step plan.
        </p>
      </div>

      {/* 1. Industry Category Picker Cards */}
      <div className="space-y-2.5">
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
            <Compass className="w-4 h-4 text-blue-600" />
            <span>1. Choose Your Business Type</span>
          </label>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {INDUSTRY_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat)}
                className={`p-3.5 rounded-2xl border text-left transition relative flex flex-col justify-between gap-2.5 cursor-pointer group ${
                  isSelected
                    ? `${cat.activeColor} shadow-md ring-2 ring-blue-500/30 scale-[1.02]`
                    : `bg-white border-slate-200 text-slate-700 shadow-sm ${cat.color} hover:bg-slate-50`
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="p-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 group-hover:scale-105 transition">
                    <Icon className="w-4 h-4" />
                  </div>
                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-sm">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>
                <div>
                  <div className="text-xs font-bold leading-tight text-slate-900 group-hover:text-blue-700 transition">{cat.label}</div>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">{cat.badge}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Container (Clean Crisp White Card) */}
      <form
        onSubmit={handleGenerate}
        className="rounded-3xl p-5 sm:p-7 space-y-5 shadow-sm border border-slate-200 bg-white relative"
      >
        {/* 2. Belagavi Area Selector (Clean & Simple) */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-rose-600" />
              <span>2. Which Area in Belagavi?</span>
            </label>
            <button
              type="button"
              onClick={() => setShowBelagaviMap(!showBelagaviMap)}
              className="px-3 py-1.5 rounded-xl font-semibold text-xs flex items-center gap-1.5 transition cursor-pointer border bg-white text-slate-700 border-slate-300 hover:bg-slate-100 self-start sm:self-auto"
            >
              <MapPin className="w-3.5 h-3.5 text-rose-600" />
              <span>{showBelagaviMap ? "Hide Map" : "View Area on Map"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <select
                value={belagaviArea}
                onChange={(e) => {
                  setBelagaviArea(e.target.value);
                  if (e.target.value !== "custom") {
                    setCustomBelagaviArea("");
                  }
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 font-semibold focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition cursor-pointer shadow-sm"
              >
                {BELAGAVI_AREAS.filter((a) => a.id !== "all").map((a) => (
                  <option key={a.id} value={a.name}>
                    📍 {a.name} ({a.pincode})
                  </option>
                ))}
                <option value="All Belagavi (Full City)">🌐 All Belagavi (Full City)</option>
                <option value="custom">✏️ Type Another Street / Area...</option>
              </select>
            </div>

            <div>
              <input
                type="text"
                value={customBelagaviArea}
                onChange={(e) => {
                  setCustomBelagaviArea(e.target.value);
                  if (belagaviArea !== "custom") {
                    setBelagaviArea("custom");
                  }
                }}
                placeholder="Or type street / colony (e.g. Angol, Hindwadi)..."
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition shadow-sm"
              />
            </div>
          </div>

          {/* Embedded Belagavi Google Maps (Hidden by default so page stays simple) */}
          {showBelagaviMap && (
            <div className="pt-2 animate-in fade-in duration-300">
              <BelagaviGoogleMap
                mapOnly={true}
                activeSector={activeSectorKey}
                initialArea={resolvedBelagaviArea}
                onAreaChange={(areaName) => {
                  setBelagaviArea(areaName);
                  setCustomBelagaviArea("");
                  setTargetLocation((prev) => ({
                    ...(prev || BELAGAVI_LOCATION),
                    city: areaName.includes("All") ? "Belagavi (Belgaum)" : `Belagavi (${areaName})`,
                    keyHubs: [areaName, ...(BELAGAVI_LOCATION.keyHubs || [])],
                  }));
                }}
              />
            </div>
          )}
        </div>

        {/* 3. Idea Description */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-800 flex items-center justify-between flex-wrap gap-1">
            <span className="flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              3. Describe Your Business Idea (Optional)
            </span>
            <span className="text-[11px] text-slate-500 font-normal">
              Leave blank to get ready-made ideas
            </span>
          </label>
          <textarea
            rows={2}
            value={customContext}
            onChange={(e) => setCustomContext(e.target.value)}
            placeholder="Example: A cozy cafe near colleges, a graphic design & animation studio, a wellness clinic, or an interior contracting firm..."
            className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition resize-none leading-relaxed shadow-sm"
          />
        </div>

        {/* 4. Budget in Indian Rupees */}
        <div className="space-y-2.5 bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <IndianRupee className="w-4 h-4 text-cyan-600" />
              4. Approximate Budget
            </label>
            <span className="text-[10px] text-cyan-800 font-semibold px-2 py-0.5 rounded bg-cyan-100 border border-cyan-200">
              In ₹ Rupees
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {BUDGET_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setBudget(p.value)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition border cursor-pointer ${
                  budget === p.value
                    ? "bg-[#243d78] border-[#12224d] text-white shadow-sm"
                    : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Extra Details Toggle */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowMoreOptions(!showMoreOptions)}
            className="text-xs font-semibold text-[#243d78] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <ChevronRight className={`w-3.5 h-3.5 transition-transform ${showMoreOptions ? "rotate-90" : ""}`} />
            <span>{showMoreOptions ? "Hide Extra Details" : "Add Extra Details (Name, Skills, Customers, Timeline — Optional)"}</span>
          </button>

          {showMoreOptions && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-slate-200 animate-in fade-in duration-200">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  Business Name (Optional)
                </label>
                <input
                  type="text"
                  value={startupName}
                  onChange={(e) => setStartupName(e.target.value)}
                  placeholder="e.g. KalaKriti Design Studio"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 transition shadow-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-pink-600" />
                  When Do You Plan to Open?
                </label>
                <select
                  value={timeframe}
                  onChange={(e) => setTimeframe(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600 transition shadow-sm cursor-pointer"
                >
                  <option value="">Choose timeline...</option>
                  {TIMEFRAME_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <Rocket className="w-3.5 h-3.5 text-emerald-600" />
                  Your Skills &amp; Experience
                </label>
                <input
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="e.g. Designing, Teaching, Cooking, Sales..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 transition shadow-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-cyan-600" />
                  Who Will Buy From You?
                </label>
                <input
                  type="text"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="e.g. Students, Families, Local Shops..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 transition shadow-sm"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-emerald-600" />
                  Your Email (for saving reports)
                </label>
                <input
                  type="email"
                  value={founderEmail}
                  onChange={(e) => setFounderEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 transition shadow-sm"
                />
              </div>
            </div>
          )}
        </div>

        {/* Action Button Row */}
        <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-end gap-3">
          {customContext.trim().length > 10 && (
            <button
              type="button"
              onClick={handleDirectValidate}
              disabled={isLoading}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-semibold transition flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm cursor-pointer whitespace-nowrap"
            >
              <Zap className="w-3.5 h-3.5 text-emerald-600" />
              <span>Check This Exact Idea Now</span>
            </button>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#243d78] hover:bg-[#1a2d5a] text-white font-semibold text-xs sm:text-sm shadow-md border border-[#12224d] transition flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Checking Your Idea...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-blue-200" />
                <span>Next: See Ideas &amp; Competitors</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
