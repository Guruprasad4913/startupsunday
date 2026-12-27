"use client";

import React, { useState } from "react";
import {
  Rocket,
  Milestone,
  Calendar,
  CheckCircle2,
  Layers,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  IndianRupee,
  TrendingUp,
  Clock,
  Code2,
  Zap,
  HelpCircle,
  Info,
  ChevronRight,
  Target,
  Check,
  Briefcase,
  PlusCircle,
} from "lucide-react";
import { StartupIdea, FeasibilityReport, MVPRecommendation, BusinessRoadmap, FounderProfile } from "@/types";

interface StepMvpAndRoadmapProps {
  idea: StartupIdea;
  feasibility: FeasibilityReport;
  profile?: FounderProfile;
  onNext: () => void;
  onBack: () => void;
  onStartNewValidation?: () => void;
}

export const StepMvpAndRoadmap: React.FC<StepMvpAndRoadmapProps> = ({
  idea,
  feasibility,
  profile,
  onNext,
  onBack,
  onStartNewValidation,
}) => {
  const [activeTab, setActiveTab] = useState<"mvp" | "roadmap">("mvp");
  const [showJargonGuide, setShowJargonGuide] = useState(false);

  const isTechIdea =
    (idea.businessType || "").toLowerCase().includes("software") ||
    (idea.businessType || "").toLowerCase().includes("saas");

  const activeTimeframe =
    profile?.timeframe ||
    feasibility.mvpRecommendation?.timeframe ||
    (feasibility.mvpRecommendation?.timelineWeeks
      ? `${feasibility.mvpRecommendation.timelineWeeks} Weeks`
      : "1-3 Months Full Beta");
  const tfLower = activeTimeframe.toLowerCase();

  const is2Week = tfLower.includes("2-week") || tfLower.includes("2 week") || tfLower.includes("14") || tfLower.includes("rapid mvp") || (!profile?.timeframe && feasibility.mvpRecommendation?.timelineWeeks === 2);
  const is30Day = tfLower.includes("30-day") || tfLower.includes("30 day") || tfLower.includes("4-week") || tfLower.includes("4 week") || tfLower.includes("pilot launch") || (!profile?.timeframe && feasibility.mvpRecommendation?.timelineWeeks === 4);
  const is6Month = tfLower.includes("6 month") || tfLower.includes("enterprise") || tfLower.includes("24 week") || tfLower.includes("180") || (!profile?.timeframe && feasibility.mvpRecommendation?.timelineWeeks === 24);

  const displayWeeks = is2Week ? 2 : is30Day ? 4 : is6Month ? 24 : (feasibility.mvpRecommendation?.timelineWeeks || 10);

  let timelineDaysText = "60 - 90 Days";
  let timelineWeeksText = `${feasibility.mvpRecommendation?.timelineWeeks || 10} Weeks to Open`;
  let targetSpeedBadge = "Ready for Launch";
  let sprintTimelineTitle = "Step-by-Step Launch Schedule";
  let sprintTimelineDescription = "A simple week-by-week plan to open smoothly and serve your first paying customers.";
  let tab1Badge = "60-90 Day Launch";

  if (is2Week) {
    timelineDaysText = "14 Days";
    timelineWeeksText = "2 Weeks to Open";
    targetSpeedBadge = "Quickest Way to Start";
    sprintTimelineTitle = "2-Week Quick Launch Plan";
    sprintTimelineDescription = "A simple week-by-week checklist to test demand and serve your first customers in 14 days.";
    tab1Badge = "14-Day Launch";
  } else if (is30Day) {
    timelineDaysText = "30 Days";
    timelineWeeksText = "4 Weeks to Open";
    targetSpeedBadge = "1-Month Launch";
    sprintTimelineTitle = "30-Day Launch Schedule";
    sprintTimelineDescription = "A clear week-by-week checklist to open your doors and get your first paying buyers in 30 days.";
    tab1Badge = "30-Day Launch";
  } else if (is6Month) {
    timelineDaysText = "180 Days";
    timelineWeeksText = "24 Weeks to Open";
    targetSpeedBadge = "Full Setup";
    sprintTimelineTitle = "6-Month Full Launch Schedule";
    sprintTimelineDescription = "Step-by-step plan over 6 months to finish setup, get approvals, and launch at full strength.";
    tab1Badge = "6-Month Plan";
  }

  const mvp: MVPRecommendation = feasibility.mvpRecommendation || (isTechIdea ? {
    mvpName: `${idea.name} Starter Version`,
    timelineWeeks: 4,
    coreValueProposition: "A simple, easy-to-use first version that solves your customers' main problem right away.",
    featureBacklog: {
      mustHave: [
        "Quick sign-up and easy customer onboarding",
        "Core problem-solving tool ready for daily use",
        "Clear results screen with printable/shareable summary",
        "Simple login for team members and business owners",
      ],
      shouldHave: [
        "Automatic email and WhatsApp/SMS updates",
        "Simple online bill payment and subscription flow",
        "Past activity history and download option",
        "Custom alert reminders",
      ],
      couldHave: [
        "Custom shop/brand look and domain name",
        "Extra privacy and regional settings",
        "Connections to accounting or chat tools",
      ],
    },
    recommendedStack: {
      frontend: "Clean website & mobile-friendly dashboard",
      backend: "Reliable cloud server setup",
      database: "Safe customer & business database",
      aiModel: "Smart assistant for fast answers",
      lowCodeAccelerators: [
        "Ready-made safe login system",
        "Online UPI & card payment setup",
        "Fast data caching for speed",
        "Automatic customer email alerts",
      ],
    },
    fourWeekSprintPlan: [
      {
        week: 1,
        title: "Basic Setup & Accounts",
        goals: [
          "Set up your database and save structure",
          "Add simple user login and account safety",
          "Prepare sample test data",
        ],
        deliverable: "Working test site with login ready",
      },
      {
        week: 2,
        title: "Main Feature Setup",
        goals: [
          "Connect the main smart helper tool",
          "Keep loading times fast and smooth",
          "Test accuracy on real examples",
        ],
        deliverable: "Main feature working cleanly in under a second",
      },
      {
        week: 3,
        title: "Customer Screen & Payments",
        goals: [
          "Build easy-to-read customer screens",
          "Connect UPI / card payment checkout",
          "Add printable PDF report download",
        ],
        deliverable: "Full flow working from sign-up to payment and report",
      },
      {
        week: 4,
        title: "Testing & Public Opening",
        goals: [
          "Check everything works well under heavy use",
          "Invite 5 real people to try it and give feedback",
          "Open to the public and bring in first buyers",
        ],
        deliverable: "Live website open with your first 25 paying customers",
      },
    ],
  } : {
    mvpName: `${idea.name} Starter Opening`,
    timelineWeeks: 4,
    coreValueProposition: "Start with a small, focused local setup: reliable suppliers, great service, and profitable pricing from Day 1.",
    featureBacklog: {
      mustHave: [
        "Trusted local suppliers & quality raw materials",
        "Clean workshop/shop setup and daily quality checks",
        "WhatsApp ordering and simple counter billing",
        "Fast delivery to first buyers and feedback collection",
      ],
      shouldHave: [
        "Repeat customer discounts and membership list",
        "Neat branded packaging and uniforms",
        "Local delivery tracking and rider coordination",
        "Weekly expense and stock notebook/app",
      ],
      couldHave: [
        "Bulk supply deals for offices or contractors",
        "Opening a second branch nearby",
        "Written training guide for new staff",
      ],
    },
    recommendedStack: {
      frontend: "Shop counter, phone booking & WhatsApp catalog",
      backend: "Daily order tracking & stock checklist",
      database: "Simple billing & customer record system",
      aiModel: "Daily demand & delivery planning",
      lowCodeAccelerators: [
        "UPI / QR code & card payments",
        "WhatsApp Business for order bills & updates",
        "Local delivery partners for fast drop-off",
        "Zoho / Tally for simple GST billing",
      ],
    },
    fourWeekSprintPlan: [
      {
        week: 1,
        title: "Suppliers & Licenses",
        goals: [
          "Lock in raw material suppliers and local helpers",
          "Check sample quality and finish basic licenses (FSSAI/GST/Shop Act)",
          "Write simple daily rules for quality and cleanliness",
        ],
        deliverable: "Confirmed suppliers and approved samples ready",
      },
      {
        week: 2,
        title: "Shop Setup & Ordering",
        goals: [
          "Set up your starter shop, kitchen, or work space",
          "Start WhatsApp ordering and signboard visibility",
          "Set up UPI payment QR and receipt printer",
        ],
        deliverable: "Shop ready to take orders and accept payments",
      },
      {
        week: 3,
        title: "Samples & First Orders",
        goals: [
          "Give first 25 trial orders to nearby local customers",
          "Spread the word in nearby streets and local groups",
          "Confirm 3 regular repeat buyers or local partners",
        ],
        deliverable: "First confirmed orders and repeat customer promises",
      },
      {
        week: 4,
        title: "Full Local Launch",
        goals: [
          "Open full daily service for your Belagavi area",
          "Ask early buyers for reviews and fix any small issues",
          "Keep daily costs low and service fast",
        ],
        deliverable: "Open daily with steady sales and happy repeat buyers",
      },
    ],
  });

  const roadmap: BusinessRoadmap = feasibility.businessRoadmap || {
    phases: [
      {
        phase: 1,
        title: "Check Demand & Open Small",
        timeframe: "Months 1 - 2",
        milestones: [
          "Talk to 15 potential local customers about what they need",
          "Launch your simple starter version",
          "Get your first 5 paying or committed customers",
          "Build a list of interested buyers nearby",
        ],
        keyMetrics: "5+ Early Orders · Good customer feedback · Smooth daily setup",
        fundingGoal: "Own Savings / Small Family & Friends Support (₹5L–₹20L)",
        status: "Active",
      },
      {
        phase: 2,
        title: "First Regular Customers",
        timeframe: "Months 3 - 5",
        milestones: [
          "Serve your first 50 regular local customers",
          "Make sure more than half come back to buy again",
          "Make UPI and repeat billing quick and easy",
          "Reach ₹3.5 Lakhs in monthly sales",
        ],
        keyMetrics: "₹3.5 Lakhs Monthly Sales · Happy repeat customers",
        fundingGoal: "Reinvest Profits or Local Angel Support (₹50L)",
        status: "Upcoming",
      },
      {
        phase: 3,
        title: "Grow Across Belagavi",
        timeframe: "Months 6 - 9",
        milestones: [
          "Grow to 250+ regular buyers across nearby areas",
          "Add wholesale or bulk orders from nearby businesses",
          "Cross ₹20 Lakhs in monthly sales",
          "Hire 2 reliable team leads to manage daily work",
        ],
        keyMetrics: "₹20 Lakhs Monthly Sales · Very few lost customers",
        fundingGoal: "Growth Loan or Seed Investors",
        status: "Planned",
      },
      {
        phase: 4,
        title: "Expand to Nearby Cities",
        timeframe: "Months 10 - 12",
        milestones: [
          "Offer larger business packages and yearly contracts",
          "Expand to Hubballi-Dharwad, Kolhapur, and nearby towns",
          "Cross ₹60 Lakhs in monthly sales",
          "Prepare for larger expansion funding if needed",
        ],
        keyMetrics: "₹60 Lakhs Monthly Sales · Strong profit margins",
        fundingGoal: "Major Expansion Capital",
        status: "Planned",
      },
    ],
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Top Header & Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#243d78] text-xs font-semibold">
              <Rocket className="w-3.5 h-3.5" />
              Step 5 of 6: Step-by-Step Launch Plan &amp; Growth
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              <span>Selected Launch Period: {activeTimeframe}</span>
            </div>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Your Launch &amp; Growth Plan for <span className="text-[#243d78]">{idea.name}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mt-1">
            A clear {timelineDaysText} step-by-step plan: what to open with on Day 1, what can wait, and how to grow over 12 months.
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
            title="See simple meanings for launch terms"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#243d78]" />
            <span>{showJargonGuide ? "Hide Guide" : "Simple Guide"}</span>
          </button>

          {onStartNewValidation && (
            <button
              type="button"
              onClick={onStartNewValidation}
              className="px-3 py-2 rounded-xl bg-blue-50 text-[#243d78] border border-blue-200 hover:bg-blue-100 transition text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
              title="Start a new business check from Step 1"
            >
              <PlusCircle className="w-3.5 h-3.5 text-[#243d78]" />
              <span>Start Over</span>
            </button>
          )}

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
            className="px-4 py-2.5 rounded-xl bg-[#243d78] hover:bg-[#1a2d5a] text-white text-xs sm:text-sm font-bold shadow-sm border border-[#12224d] transition flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <span>Next: Final Report</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Beginner-Friendly Jargon Buster / Plain English Execution Guide (Collapsible) */}
      {showJargonGuide && (
        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-sm animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#243d78] font-bold text-sm">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Launch Words Explained Simply</span>
            </div>
            <span className="text-[11px] text-slate-500">Easy tips so you don&apos;t overspend early</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <Rocket className="w-3.5 h-3.5 text-[#243d78]" /> Starter Version (MVP)
              </span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                The simplest version of your business that solves 1 main problem and lets you start earning quickly.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-600" /> What Comes First
              </span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Must-Have (needed on Day 1) · Add Soon (next step) · Save for Later (extras). Keeps starting costs low.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-blue-900 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-600" /> Weekly Goals
              </span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Small 7-day checklists so you finish one real task every week without feeling overwhelmed.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-amber-900 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-amber-600" /> Early Customer Promise
              </span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                A simple written or WhatsApp confirmation from an early customer saying they want to buy once you open.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-rose-900 flex items-center gap-1.5">
                <IndianRupee className="w-3.5 h-3.5 text-rose-600" /> Monthly &amp; Yearly Sales
              </span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Regular monthly income from repeat buyers, multiplied by 12 to show your yearly earnings.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-indigo-900 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-indigo-600" /> Early vs. Growth Money
              </span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Early money helps you open your first setup. Growth money helps you expand once customers are already paying.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Executive 60-Second Launch Briefing (High-level glance for busy founders) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Time to First Customer */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600 font-semibold">
            <span className="flex items-center gap-1.5 text-slate-800">
              <Clock className="w-4 h-4 text-[#243d78]" /> Selected Launch Period
            </span>
            <span className="text-[10px] bg-blue-50 text-[#243d78] border border-blue-200 px-1.5 py-0.5 rounded font-mono font-medium">
              {displayWeeks} Weeks
            </span>
          </div>
          <div className="text-lg sm:text-xl font-black text-slate-900 leading-snug">{activeTimeframe}</div>
          <p className="text-[11px] text-slate-600 leading-snug">
            <strong className="text-emerald-700">{timelineDaysText}:</strong>{" "}
            {is2Week
              ? "Fast 2-week plan to test demand and serve your very first customers."
              : is30Day
              ? "Quick 1-month plan to get your doors open and win your first buyers."
              : is6Month
              ? "Step-by-step 6-month plan to complete full setup, licenses, and launch."
              : "Steady 1–3 month plan to set up smoothly and start taking regular orders."}
          </p>
        </div>

        {/* Card 2: Core Job of MVP */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600 font-semibold">
            <span className="flex items-center gap-1.5 text-slate-800">
              <Target className="w-4 h-4 text-emerald-600" /> Main Thing You Offer
            </span>
            <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded font-medium">Main Focus</span>
          </div>
          <div className="text-sm font-bold text-slate-900 line-clamp-2">
            {mvp.coreValueProposition}
          </div>
          <p className="text-[10px] text-emerald-800 leading-snug font-medium">
            Tip: Do this one main thing really well before adding extra features.
          </p>
        </div>

        {/* Card 3: First Revenue Milestone */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600 font-semibold">
            <span className="flex items-center gap-1.5 text-slate-800">
              <IndianRupee className="w-4 h-4 text-[#243d78]" /> First Sales Goal
            </span>
            <span className="text-[10px] bg-blue-50 text-[#243d78] border border-blue-200 px-1.5 py-0.5 rounded font-mono font-medium">Stage 1</span>
          </div>
          <div className="text-2xl font-black text-[#243d78]">5 Early Buyers</div>
          <p className="text-[11px] text-slate-600 leading-snug">
            {roadmap.phases[0]?.milestones[2] || "Get your first 5 paying customers or confirmed trial orders."}
          </p>
        </div>

        {/* Card 4: Build vs Buy Speed Strategy */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600 font-semibold">
            <span className="flex items-center gap-1.5 text-slate-800">
              <Zap className="w-4 h-4 text-indigo-600" /> Save Time Using
            </span>
            <span className="text-[10px] bg-indigo-50 text-indigo-800 border border-indigo-200 px-1.5 py-0.5 rounded font-medium">Ready Tools</span>
          </div>
          <div className="text-sm font-bold text-slate-900 truncate">
            {mvp.recommendedStack.lowCodeAccelerators[0] || "UPI Payments & WhatsApp"}
          </div>
          <p className="text-[11px] text-slate-600 leading-snug">
            Use ready-made UPI billing, WhatsApp, and simple apps instead of building everything from scratch.
          </p>
        </div>
      </div>

      {/* Sub-Tabs Switcher */}
      <div className="flex border-b border-slate-200 gap-3 sm:gap-6 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setActiveTab("mvp")}
          className={`pb-3 text-xs sm:text-sm font-semibold transition border-b-2 flex items-center gap-2 flex-shrink-0 cursor-pointer ${
            activeTab === "mvp"
              ? "border-[#243d78] text-[#243d78]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Rocket className="w-4 h-4 text-[#243d78]" />
          <span>1. Starter Launch Plan ({is2Week ? "2-Week" : is30Day ? "30-Day" : is6Month ? "6-Month" : "Step-by-Step"})</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-[#243d78] border border-blue-200 font-mono font-medium">
            {tab1Badge}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("roadmap")}
          className={`pb-3 text-xs sm:text-sm font-semibold transition border-b-2 flex items-center gap-2 flex-shrink-0 cursor-pointer ${
            activeTab === "roadmap"
              ? "border-[#243d78] text-[#243d78]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Milestone className="w-4 h-4 text-[#243d78]" />
          <span>2. 12-Month Growth Plan</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-mono font-medium">
            4 Clear Stages
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: MVP RECOMMENDATION & 4-WEEK SPRINT PLAN */}
      {/* ========================================================================= */}
      {activeTab === "mvp" && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* MVP Overview Banner */}
          <div className="rounded-2xl p-6 border border-slate-200 bg-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-[#243d78] tracking-wider">
                  Your Starter Launch Plan
                </span>
                <span className="text-xs bg-blue-50 text-[#243d78] px-2 py-0.5 rounded-full border border-blue-200 font-semibold">
                  {timelineWeeksText}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900">{mvp.mvpName}</h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
                {mvp.coreValueProposition}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center flex-shrink-0 shadow-sm">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Selected Launch Period
              </span>
              <span className="text-xl sm:text-2xl font-black text-emerald-700 mt-0.5 block">{timelineDaysText}</span>
              <span className="text-[11px] text-[#243d78] font-semibold block mt-0.5">{activeTimeframe}</span>
              <span className="text-[10px] text-emerald-600 font-medium">{targetSpeedBadge}</span>
            </div>
          </div>

          {/* MoSCoW Feature Backlog Matrix with Guardrails */}
          <div className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h4 className="text-sm sm:text-base font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#243d78]" />
                  What You Need on Day 1 vs. What Can Wait
                </h4>
                <p className="text-xs text-slate-600">
                  Focus on the essentials for opening day. Add extra features only after customers start paying you.
                </p>
              </div>
              <span className="text-xs text-slate-500 hidden sm:inline">
                Tip: Don&apos;t spend money on extras before Day 1 sales
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Must-Have */}
              <div className="p-5 rounded-2xl bg-white border-2 border-emerald-500 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black text-emerald-700 uppercase tracking-wider block">
                      Must Have on Day 1
                    </span>
                    <span className="text-[10px] text-slate-500">Needed to open your doors</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Essential
                  </span>
                </div>
                <ul className="space-y-2 text-xs text-slate-800 pt-1">
                  {mvp.featureBacklog.mustHave.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 p-2 rounded-lg bg-emerald-50/60 border border-emerald-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5 stroke-[2.5]" />
                      <span className="leading-snug font-medium">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Should-Have */}
              <div className="p-5 rounded-2xl bg-white border border-blue-200 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black text-[#243d78] uppercase tracking-wider block">
                      Add Soon After Opening
                    </span>
                    <span className="text-[10px] text-slate-500">Add after first 10 buyers</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#243d78] border border-blue-200">
                    Next Step
                  </span>
                </div>
                <ul className="space-y-2 text-xs text-slate-800 pt-1">
                  {mvp.featureBacklog.shouldHave.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 p-2 rounded-lg bg-blue-50/40 border border-blue-100">
                      <CheckCircle2 className="w-4 h-4 text-[#243d78] flex-shrink-0 mt-0.5" />
                      <span className="leading-snug">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Could-Have */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black text-slate-700 uppercase tracking-wider block">
                      Save for Later
                    </span>
                    <span className="text-[10px] text-slate-500">Skip for opening day</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                    Later
                  </span>
                </div>
                <ul className="space-y-2 text-xs text-slate-600 pt-1">
                  {mvp.featureBacklog.couldHave.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="w-2 h-2 rounded-full bg-slate-400 mt-1.5 flex-shrink-0" />
                      <span className="leading-snug">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Rapid Sprint Launch Plan (Visual Stepped Timeline) */}
          <div className="space-y-4">
            <div>
              <h4 className="text-sm sm:text-base font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" />
                {sprintTimelineTitle}
              </h4>
              <p className="text-xs text-slate-600">
                {sprintTimelineDescription}
              </p>
            </div>

            <div className={`grid gap-4 ${
              mvp.fourWeekSprintPlan.length <= 2
                ? "grid-cols-1 md:grid-cols-2"
                : mvp.fourWeekSprintPlan.length === 3
                ? "grid-cols-1 md:grid-cols-3"
                : "grid-cols-1 sm:grid-cols-2 md:grid-cols-4"
            }`}>
              {mvp.fourWeekSprintPlan.map((sprint) => (
                <div
                  key={sprint.week}
                  className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-[#243d78]/40 transition space-y-4 flex flex-col justify-between shadow-sm"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase px-2.5 py-1 rounded-lg bg-blue-50 text-[#243d78] border border-blue-200">
                        {sprint.periodLabel || `Week 0${sprint.week}`}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {sprint.daysLabel || `Days ${(sprint.week - 1) * 7 + 1} - ${sprint.week * 7}`}
                      </span>
                    </div>

                    <h5 className="text-xs font-bold text-slate-900 leading-snug">{sprint.title}</h5>

                    <ul className="space-y-2 text-[11px] text-slate-600">
                      {sprint.goals.map((g, gi) => (
                        <li key={gi} className="flex items-start gap-1.5">
                          <Check className="w-3.5 h-3.5 text-[#243d78] flex-shrink-0 mt-0.5" />
                          <span>{g}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-slate-200 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-emerald-700 block">
                      Goal for This Week:
                    </span>
                    <p className="text-[11px] text-slate-800 font-medium leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                      {sprint.deliverable}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Build vs Buy Stack & Low-Code Accelerators */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-sm">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Code2 className="w-4 h-4 text-[#243d78]" />
                Tools &amp; Setup Needed to Run Smoothly
              </h4>
              <span className="text-xs text-[#243d78] bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200 font-semibold">
                Saves Months of Extra Work
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                  {idea.businessType && idea.businessType !== "Tech & Software" ? "How Customers Order" : "Customer Website / App"}
                </span>
                <span className="text-slate-900 font-semibold block leading-snug">{mvp.recommendedStack.frontend}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                  {idea.businessType && idea.businessType !== "Tech & Software" ? "Daily Operations" : "Backend System"}
                </span>
                <span className="text-slate-900 font-semibold block leading-snug">{mvp.recommendedStack.backend}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                  {idea.businessType && idea.businessType !== "Tech & Software" ? "Stock & Records" : "Customer Database"}
                </span>
                <span className="text-slate-900 font-semibold block leading-snug">{mvp.recommendedStack.database}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                  {idea.businessType && idea.businessType !== "Tech & Software" ? "Delivery & Planning" : "Smart Assistant"}
                </span>
                <span className="text-emerald-700 font-semibold block leading-snug">{mvp.recommendedStack.aiModel}</span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-2 text-xs items-center">
              <span className="text-slate-600 text-[11px] font-semibold">
                Helpful Ready-Made Tools:
              </span>
              {mvp.recommendedStack.lowCodeAccelerators.map((acc, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-[#243d78] text-[11px] font-semibold flex items-center gap-1"
                >
                  <Zap className="w-3 h-3 text-amber-500" />
                  <span>{acc}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: 12-MONTH BUSINESS ROADMAP & FUNDING PHASES */}
      {/* ========================================================================= */}
      {activeTab === "roadmap" && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Milestone className="w-5 h-5 text-[#243d78]" />
                  {is6Month ? "Your 18-Month Growth Plan" : "Your 12-Month Growth Plan"}
                </h3>
                <p className="text-xs text-slate-600">
                  4 simple stages to take your business from opening day to steady profits and expansion.
                </p>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                4 Simple Stages
              </span>
            </div>

            <div className="space-y-4">
              {roadmap.phases.map((phase) => (
                <div
                  key={phase.phase}
                  className={`p-6 rounded-2xl bg-white border transition relative shadow-sm ${
                    phase.status === "Active"
                      ? "border-2 border-emerald-500"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm ${
                          phase.status === "Active"
                            ? "bg-emerald-600 text-white shadow-sm"
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                        }`}
                      >
                        0{phase.phase}
                      </span>
                      <div>
                        <h4 className="text-base font-bold text-slate-900">{phase.title}</h4>
                        <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                          <Calendar className="w-3.5 h-3.5 text-[#243d78]" />
                          <span>{phase.timeframe}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-[#243d78] border border-blue-200 flex items-center gap-1.5">
                        <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Target: {phase.fundingGoal}</span>
                      </span>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full border ${
                          phase.status === "Active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {phase.status === "Active" ? "● Currently In Focus" : phase.status}
                      </span>
                    </div>
                  </div>

                  {/* Milestones & Key Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 text-xs">
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">
                        Main Tasks to Complete
                      </span>
                      <ul className="space-y-2 text-slate-800">
                        {phase.milestones.map((m, mi) => (
                          <li key={mi} className="flex items-start gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                            <CheckCircle2 className="w-4 h-4 text-[#243d78] flex-shrink-0 mt-0.5" />
                            <span className="leading-snug">{m}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider block flex items-center gap-1.5">
                          <TrendingUp className="w-3.5 h-3.5" /> Targets to Hit in This Stage
                        </span>
                        <p className="text-xs font-bold text-slate-900 leading-relaxed bg-white p-2.5 rounded-lg border border-slate-200 font-mono">
                          {phase.keyMetrics}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-500 flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 text-[#243d78] flex-shrink-0" />
                        <span>Hitting these goals shows your business is ready for the next stage.</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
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
          <span>Back to Feasibility</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="px-6 py-2.5 rounded-xl bg-[#243d78] hover:bg-[#1a2d5a] text-white text-xs sm:text-sm font-bold shadow-md border border-[#12224d] transition flex items-center gap-2 cursor-pointer"
        >
          <span>Ready! View Final Business Report</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
