"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";

/* ───────────────────────────── Types & constants ───────────────────────────── */

type View = "landing" | "wizard" | "scorecard" | "radar";
type ScorecardOrigin = "wizard" | "radar";

type Pitch = {
  name: string;
  sector: string;
  problem: string;
  audience: string;
  marketSize: string;
  revenueModel: string;
  stage: string;
};

type Analysis = {
  fitScore: number;
  unicornPotential: string;
  strengths: string[];
  risks: string[];
  strategicAdvice: string[];
};

/** Stored in localStorage under `camellab_pitches` (array, newest first). */
type PitchRecord = {
  id: string;
  startupName: string;
  sector: string;
  fitScore: number;
  unicornPotential: string;
  strengths: string[];
  risks: string[];
  strategicAdvice: string[];
  createdAt: string; // ISO timestamp
  problem: string;
  audience: string;
  marketSize: string;
  revenueModel: string;
  stage: string;
  sample?: boolean; // true only for the built-in demo pitches (never stored)
};

type FieldErrors = Partial<Record<keyof Pitch, string>>;

const EMPTY_PITCH: Pitch = {
  name: "",
  sector: "FinTech",
  problem: "",
  audience: "",
  marketSize: "",
  revenueModel: "",
  stage: "",
};

const SECTORS = ["FinTech", "HealthTech", "Logistics", "AI", "E-Commerce", "SaaS"];
const AUDIENCES = ["B2B SMEs", "Consumers", "Enterprise", "Government & Public Sector"];
const REVENUE_MODELS = ["SaaS Subscription", "Commission", "Freemium", "Usage-Based", "Marketplace Fees"];
const STAGES = ["Idea", "MVP", "Early Traction"];
const STEPS = ["Concept", "Market", "Business Model"];
const PROBLEM_MAX = 500;
const MARKET_MAX = 400;

/** Set to false if camel_lab_logo.webp is only the icon (no "CamelLab" text). */
const LOGO_HAS_WORDMARK = true;

/* ───────────────────────────── Sample pitches (always shown in Sami's View) ───────────────────────────── */

const SAMPLE_PITCHES: PitchRecord[] = [
  {
    id: "sample-qawafel",
    startupName: "Qawafel Logistics",
    sector: "Logistics",
    fitScore: 91,
    unicornPotential: "High Unicorn Potential",
    strengths: [
      "Vision 2030 logistics hub strategy creates sustained demand for digital freight infrastructure.",
      "A fragmented trucking market with thousands of small carriers is ripe for aggregation.",
      "Existing cross-border trade lanes give a natural expansion path across the GCC.",
    ],
    risks: [
      "Carrier adoption depends on trust and fast payment, which is costly to build.",
      "Well-funded regional freight platforms could respond with aggressive pricing.",
      "Fuel costs and transport regulation changes may compress marketplace margins.",
    ],
    strategicAdvice: [
      "Own one high-volume corridor such as Riyadh–Jeddah before broadening the network.",
      "Guarantee carrier payment within 48 hours to win supply and lock in loyalty.",
    ],
    createdAt: "2026-11-28T08:15:00.000Z",
    problem:
      "B2B freight marketplace connecting Saudi shippers with verified carriers through digital bidding, live tracking and e-invoicing.",
    audience: "Enterprise",
    marketSize: "Large road freight market with a highly fragmented carrier base.",
    revenueModel: "Commission",
    stage: "Early Traction",
    sample: true,
  },
  {
    id: "sample-tibbcare",
    startupName: "TibbCare AI",
    sector: "HealthTech",
    fitScore: 86,
    unicornPotential: "High Unicorn Potential",
    strengths: [
      "Arabic-first clinical AI fills a clear gap left by global health platforms.",
      "National health transformation programs are pushing digital adoption across providers and insurers.",
      "Insurers and hospital groups offer large, recurring B2B contracts.",
    ],
    risks: [
      "SFDA and Ministry of Health approvals could slow clinical deployments.",
      "Patient data must stay in-Kingdom, which raises infrastructure costs.",
      "Long hospital procurement cycles may delay early revenue.",
    ],
    strategicAdvice: [
      "Start with one hospital group and publish measurable wait-time reductions as proof.",
      "Secure SFDA and PDPL compliance early and make it a selling point.",
    ],
    createdAt: "2026-11-30T11:40:00.000Z",
    problem:
      "Arabic AI triage and virtual care assistant that routes patients to the right clinic and cuts wait times for private hospitals.",
    audience: "Enterprise",
    marketSize: "Fast-growing digital health segment with few Arabic-first AI providers.",
    revenueModel: "SaaS Subscription",
    stage: "MVP",
    sample: true,
  },
  {
    id: "sample-mizan",
    startupName: "Mizan FinTech",
    sector: "FinTech",
    fitScore: 82,
    unicornPotential: "Strong Regional Play",
    strengths: [
      "ZATCA e-invoicing mandates give SMEs a compliance reason to adopt from day one.",
      "Invoice data enables faster, better-priced credit decisions than traditional underwriting.",
      "The SME financing gap remains large despite national support programs.",
    ],
    risks: [
      "Lending requires licensing and funding partners, which adds regulatory complexity.",
      "Established banks and fintechs already court the same SME segment.",
      "Credit losses could erode margins if underwriting models are unproven.",
    ],
    strategicAdvice: [
      "Lead with the compliance product and add lending only after building a clean data history.",
      "Partner with a licensed lender before building your own balance sheet.",
    ],
    createdAt: "2026-11-25T14:05:00.000Z",
    problem:
      "SME accounting and cash-flow platform pairing ZATCA-compliant e-invoicing with instant working-capital offers.",
    audience: "B2B SMEs",
    marketSize: "Over a million SMEs in the Kingdom with a persistent financing gap.",
    revenueModel: "Commission",
    stage: "MVP",
    sample: true,
  },
  {
    id: "sample-diyar",
    startupName: "Diyar PropTech",
    sector: "SaaS",
    fitScore: 74,
    unicornPotential: "Promising but Early",
    strengths: [
      "Ejar and national real-estate digitization push the market toward standard digital workflows.",
      "Rapid housing and giga-project growth expands the pool of managed units.",
      "Recurring SaaS revenue suits the long-term nature of property portfolios.",
    ],
    risks: [
      "Landlords often rely on informal tools, making onboarding and switching slow.",
      "Government platforms could absorb core features over time.",
      "Low per-unit pricing demands high volume to reach venture-scale revenue.",
    ],
    strategicAdvice: [
      "Target professional property managers with large portfolios before individual landlords.",
      "Add payments and a maintenance marketplace to lift revenue per managed unit.",
    ],
    createdAt: "2026-11-22T09:30:00.000Z",
    problem:
      "Property management SaaS for landlords and facility managers covering Ejar contracts, rent collection and maintenance workflows.",
    audience: "B2B SMEs",
    marketSize: "Millions of rental units managed with fragmented tooling.",
    revenueModel: "SaaS Subscription",
    stage: "MVP",
    sample: true,
  },
];

/* ───────────────────────────── localStorage helpers ───────────────────────────── */

const PITCHES_KEY = "camellab_pitches";
const MAX_SAVED = 100;

const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback);
const strArr = (v: unknown, max: number) =>
  Array.isArray(v) ? v.filter((s): s is string => typeof s === "string").slice(0, max) : [];

/** Defensive: never trust whatever is sitting in localStorage. */
function normalizeRecord(raw: unknown): PitchRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const score = Number(r.fitScore);
  if (typeof r.id !== "string" || typeof r.startupName !== "string" || !Number.isFinite(score)) return null;
  return {
    id: r.id,
    startupName: r.startupName,
    sector: str(r.sector, "Other"),
    fitScore: Math.max(0, Math.min(100, Math.round(score))),
    unicornPotential: str(r.unicornPotential, "Promising but Early"),
    strengths: strArr(r.strengths, 3),
    risks: strArr(r.risks, 3),
    strategicAdvice: strArr(r.strategicAdvice, 2),
    createdAt: str(r.createdAt, new Date(0).toISOString()),
    problem: str(r.problem),
    audience: str(r.audience),
    marketSize: str(r.marketSize),
    revenueModel: str(r.revenueModel),
    stage: str(r.stage),
  };
}

function readPitches(): PitchRecord[] {
  try {
    const raw = localStorage.getItem(PITCHES_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeRecord).filter((r): r is PitchRecord => r !== null);
  } catch {
    return [];
  }
}

function buildRecord(pitch: Pitch, analysis: Analysis): PitchRecord {
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    startupName: pitch.name.trim(),
    sector: pitch.sector,
    fitScore: analysis.fitScore,
    unicornPotential: analysis.unicornPotential,
    strengths: analysis.strengths,
    risks: analysis.risks,
    strategicAdvice: analysis.strategicAdvice,
    createdAt: new Date().toISOString(),
    problem: pitch.problem.trim(),
    audience: pitch.audience,
    marketSize: pitch.marketSize.trim(),
    revenueModel: pitch.revenueModel,
    stage: pitch.stage,
  };
}

function persistRecord(record: PitchRecord) {
  try {
    localStorage.setItem(PITCHES_KEY, JSON.stringify([record, ...readPitches()].slice(0, MAX_SAVED)));
  } catch {
    /* storage full or blocked: the scorecard still renders from state */
  }
}

/* ───────────────────────────── Small helpers ───────────────────────────── */

function formatDate(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function scoreTone(score: number) {
  if (score >= 85) return { badge: "bg-[#059669] text-white", dot: "bg-[#059669]" };
  if (score >= 70) return { badge: "bg-gold text-white", dot: "bg-gold" };
  return { badge: "bg-[#EFE9DF] text-charcoal", dot: "bg-[#9CA3AF]" };
}

function interpret(score: number) {
  if (score >= 80) {
    return {
      headline: "Strong market alignment with a scalable operating model.",
      meaningTitle: "Saudi market opportunity is real and timing is favorable.",
      meaningBody:
        "Your idea shows strong product-market fit and the potential to scale in a large, growing ecosystem.",
      marketFit: "Strong",
      scalability: "High",
    };
  }
  if (score >= 60) {
    return {
      headline: "Promising fit, with clear gaps to close before scaling.",
      meaningTitle: "There is a credible opportunity, but the edge is not yet proven.",
      meaningBody:
        "The Saudi demand signal is encouraging. Sharpening your wedge and evidence will decide how far this scales.",
      marketFit: "Good",
      scalability: "Moderate",
    };
  }
  if (score >= 40) {
    return {
      headline: "Interesting idea, but the Saudi case needs sharper focus.",
      meaningTitle: "The opportunity exists, but the path to venture scale is unclear.",
      meaningBody:
        "Narrow the target customer and prove local demand before investing further in the full product.",
      marketFit: "Partial",
      scalability: "Limited",
    };
  }
  return {
    headline: "The current concept needs a pivot before it fits CamelLab.",
    meaningTitle: "Market pull and defensibility are not yet convincing.",
    meaningBody:
      "Revisit the problem, the customer and the model. A tighter concept could change this picture quickly.",
    marketFit: "Weak",
    scalability: "Low",
  };
}

/* ───────────────────────── Root: tiny view router ───────────────────────── */

export default function Home() {
  const [view, setView] = useState<View>("landing");
  const [draft, setDraft] = useState<Pitch>(EMPTY_PITCH);
  const [record, setRecord] = useState<PitchRecord | null>(null);
  const [origin, setOrigin] = useState<ScorecardOrigin>("wizard");

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

  const goHome = () => setView("landing");

  function handleResult(pitch: Pitch, analysis: Analysis) {
    const rec = buildRecord(pitch, analysis);
    persistRecord(rec); // saved immediately so Sami's View can read it
    setRecord(rec);
    setOrigin("wizard");
    setView("scorecard");
  }

  function handleReview(rec: PitchRecord) {
    setRecord(rec);
    setOrigin("radar");
    setView("scorecard");
  }

  function validateAnother() {
    setDraft(EMPTY_PITCH);
    setView("wizard");
  }

  switch (view) {
    case "wizard":
      return <Wizard draft={draft} onChange={setDraft} onBack={goHome} onResult={handleResult} />;
    case "scorecard":
      return (
        <Scorecard
          record={record}
          origin={origin}
          onAnother={validateAnother}
          onRadar={() => setView("radar")}
        />
      );
    case "radar":
      return (
        <Radar
          onHome={goHome}
          onValidator={() => setView("wizard")}
          onReview={handleReview}
        />
      );
    default:
      return <Landing onValidate={() => setView("wizard")} onSamiView={() => setView("radar")} />;
  }
}

/* ───────────────────────────── View 1: Landing ───────────────────────────── */

function Landing({ onValidate, onSamiView }: { onValidate: () => void; onSamiView: () => void }) {
  return (
    <main className="bg-paper relative flex min-h-dvh flex-col overflow-hidden">
      <Dunes />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-6 sm:px-8 sm:pt-8">
        <Image
          src="/camel_lab_logo.webp"
          alt="CamelLab"
          width={180}
          height={44}
          priority
          className="h-9 w-auto sm:h-11"
        />
        <button type="button" onClick={onSamiView} className="btn-outline">
          Sami &amp; Fouad&rsquo;s View
        </button>
      </header>

      <section className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-5 pt-14 text-center sm:px-8 sm:pt-20">
        <p className="flex items-center gap-3 text-[0.7rem] font-medium uppercase tracking-[0.28em] text-gold sm:text-xs">
          <span aria-hidden className="h-px w-8 bg-gold sm:w-12" />
          Venture Studio / Riyadh
        </p>

        <h1 className="mt-6 text-balance text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.035em] text-charcoal sm:text-6xl lg:text-7xl">
          Building Saudi Arabia&rsquo;s Next Billion-Dollar Tech Unicorns
        </h1>

        <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-charcoal/80 sm:text-xl">
          Test your startup idea with our AI Venture Validator backed by Saudi market intelligence
        </p>

        <button type="button" onClick={onValidate} className="btn-primary mt-9 sm:mt-10">
          Validate Your Idea
          <ArrowRight />
        </button>
      </section>

      <section className="relative z-10 mx-auto mt-14 grid w-full max-w-6xl grid-cols-1 gap-4 px-5 sm:px-8 md:mt-16 md:grid-cols-[1.05fr_1.15fr_1fr] md:items-start md:gap-6">
        <BentoCard
          className="md:-translate-y-3"
          stat="3"
          title="Unicorns Vision"
          text="Backing bold founders building the future."
          art={<Spheres />}
        />
        <BentoCard
          stat="3,000+"
          title="Jobs by 2030"
          text="Creating meaningful opportunities in MENA."
          art={<GrowthBars />}
        />
        <BentoCard
          title="AI-Powered Screening"
          text="Smarter insights. Faster decisions."
          art={<Network />}
        />
      </section>

      <footer className="relative z-10 mx-auto mt-auto flex w-full max-w-6xl flex-col gap-8 px-5 pb-6 pt-14 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-1 items-center gap-4 text-[0.7rem] font-medium uppercase tracking-[0.22em] text-charcoal/70 sm:text-xs">
          <span className="whitespace-nowrap">Built in Riyadh</span>
          <span aria-hidden className="h-1 w-1 rounded-full bg-gold" />
          <span className="whitespace-nowrap">For the world</span>
          <span aria-hidden className="hidden h-px flex-1 bg-gold/30 md:block" />
        </div>

        <div className="flex flex-col items-start">
          <Camel className="h-9 w-auto text-gold" />
          <p className="mt-2 text-[0.7rem] font-medium uppercase leading-relaxed tracking-[0.22em] text-charcoal/80 sm:text-xs">
            Saudi founders
            <br />
            Global ambition
          </p>
          <span aria-hidden className="mt-2 h-px w-full bg-gold" />
        </div>
      </footer>

      <SignatureFooter className="relative z-10 px-5 pb-6" />
    </main>
  );
}

/* ───────────────────────────── View 2: Pitch Wizard ───────────────────────────── */

const fieldBase =
  "w-full rounded-2xl border border-[#E7DFD2] bg-[#F7F4EE] px-5 py-3.5 text-base text-charcoal shadow-[inset_0_1px_2px_rgba(120,90,50,0.06)] transition-colors placeholder:text-charcoal/40 focus:border-gold focus:bg-white sm:py-4 sm:text-lg";

function validateStep(step: number, d: Pitch): FieldErrors {
  const e: FieldErrors = {};
  if (step === 0) {
    if (d.name.trim().length < 2) e.name = "Enter your startup name.";
    if (!d.sector) e.sector = "Choose a sector.";
    if (d.problem.trim().length < 30) e.problem = "Describe the problem and solution (at least 30 characters).";
  }
  if (step === 1) {
    if (!d.audience) e.audience = "Select your primary audience in Saudi Arabia.";
    if (d.marketSize.trim().length < 10) e.marketSize = "Add a market size estimate or key competitors (at least 10 characters).";
  }
  if (step === 2) {
    if (!d.revenueModel) e.revenueModel = "Select a revenue model.";
    if (!d.stage) e.stage = "Select your current stage.";
  }
  return e;
}

function Wizard({
  draft,
  onChange,
  onBack,
  onResult,
}: {
  draft: Pitch;
  onChange: (p: Pitch) => void;
  onBack: () => void;
  onResult: (pitch: Pitch, analysis: Analysis) => void;
}) {
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const isLast = step === STEPS.length - 1;

  function set<K extends keyof Pitch>(key: K, value: Pitch[K]) {
    onChange({ ...draft, [key]: value });
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function next() {
    const found = validateStep(step, draft);
    if (Object.keys(found).length) {
      setErrors(found);
      return;
    }
    setErrors({});
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function back() {
    setErrors({});
    setApiError(null);
    setStep((s) => Math.max(s - 1, 0));
  }

  async function submit() {
    for (let s = 0; s < STEPS.length; s++) {
      const found = validateStep(s, draft);
      if (Object.keys(found).length) {
        setStep(s);
        setErrors(found);
        return;
      }
    }

    setLoading(true);
    setApiError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? "Something went wrong. Please try again.");
      onResult(draft, data as Analysis);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Network error. Check your connection and try again.");
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    if (isLast) void submit();
    else next();
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#f3e8d6_0%,#e9d8bb_100%)] px-4 py-8 sm:px-6 sm:py-12">
      <style>{`
        .step-pane{animation:stepIn .35s ease both}
        @keyframes stepIn{from{opacity:0;transform:translateX(14px)}to{opacity:1;transform:none}}
      `}</style>
      <Dunes />

      <div className="relative z-10 w-full max-w-3xl rounded-[2rem] border border-white/80 bg-[#FDFCFA]/95 p-6 shadow-[0_40px_80px_-30px_rgba(120,90,50,0.45),0_2px_8px_rgba(120,90,50,0.08)] sm:p-10">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Image
              src="/camel_lab_logo.webp"
              alt="CamelLab"
              width={180}
              height={44}
              priority
              className="h-8 w-auto sm:h-10"
            />
            {!LOGO_HAS_WORDMARK && (
              <span className="text-xl font-semibold tracking-tight sm:text-2xl">CamelLab</span>
            )}
          </div>
          <span className="rounded-full bg-[linear-gradient(135deg,#c79a66,#a37845)] px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-white shadow-[0_8px_18px_-8px_rgba(143,106,63,0.8)] sm:text-xs">
            AI-Powered
          </span>
        </div>

        <h1 className="mt-8 text-4xl font-semibold tracking-[-0.03em] sm:mt-10 sm:text-5xl">
          Venture Validator
        </h1>
        <p className="mt-2 text-base text-charcoal/70 sm:text-xl">
          Turn your idea into an investable opportunity.
        </p>

        {/* Progress */}
        <ol className="mt-8 flex items-center gap-3 border-b border-[#E7DFD2] sm:mt-10 sm:gap-5" aria-label="Progress">
          {STEPS.map((label, i) => {
            const active = i === step;
            const done = i < step;
            return (
              <li key={label} className={`flex items-center gap-3 sm:gap-5 ${i < STEPS.length - 1 ? "flex-1" : ""}`}>
                <button
                  type="button"
                  onClick={() => done && !loading && setStep(i)}
                  disabled={!done || loading}
                  aria-current={active ? "step" : undefined}
                  className="relative flex items-center gap-3 pb-4 disabled:cursor-default"
                >
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-full text-sm font-semibold transition-colors sm:h-11 sm:w-11 sm:text-base ${active
                      ? "bg-charcoal text-white"
                      : done
                        ? "bg-gold text-white"
                        : "bg-[#EFE9DF] text-charcoal/65"
                      }`}
                  >
                    {done ? <Check /> : String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`text-base font-medium sm:text-lg ${active ? "inline text-charcoal" : "hidden text-charcoal/65 sm:inline"}`}
                  >
                    {label}
                  </span>
                  {active && <span aria-hidden className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-gold" />}
                </button>
                {i < STEPS.length - 1 && <span aria-hidden className="mb-4 h-px flex-1 bg-[#E3D8C6]" />}
              </li>
            );
          })}
        </ol>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate aria-busy={loading}>
          <div key={step} className="step-pane mt-8 space-y-6">
            {step === 0 && (
              <>
                <Field id="name" label="Startup Name" error={errors.name}>
                  <input
                    id="name"
                    type="text"
                    maxLength={80}
                    value={draft.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="e.g. NamaaPay"
                    autoComplete="off"
                    aria-invalid={!!errors.name}
                    className={fieldBase}
                  />
                </Field>

                <Field id="sector" label="Sector" error={errors.sector}>
                  <Select id="sector" value={draft.sector} onChange={(v) => set("sector", v)} options={SECTORS} />
                  <p className="mt-2.5 flex flex-wrap gap-x-1 text-sm">
                    {SECTORS.map((s, i) => (
                      <span key={s}>
                        <button
                          type="button"
                          onClick={() => set("sector", s)}
                          className={`transition-colors ${draft.sector === s ? "font-semibold text-charcoal" : "text-charcoal/45 hover:text-charcoal"
                            }`}
                        >
                          {s}
                        </button>
                        {i < SECTORS.length - 1 && <span className="text-charcoal/45">,</span>}
                      </span>
                    ))}
                  </p>
                </Field>

                <Field id="problem" label="Problem & Solution" error={errors.problem}>
                  <div className="relative">
                    <textarea
                      id="problem"
                      rows={4}
                      maxLength={PROBLEM_MAX}
                      value={draft.problem}
                      onChange={(e) => set("problem", e.target.value)}
                      placeholder="What problem are you solving, and how does your solution work?"
                      aria-invalid={!!errors.problem}
                      className={`${fieldBase} resize-none pb-10`}
                    />
                    <span className="pointer-events-none absolute bottom-3 right-5 text-sm tabular-nums text-charcoal/55">
                      {draft.problem.length} / {PROBLEM_MAX}
                    </span>
                  </div>
                </Field>
              </>
            )}

            {step === 1 && (
              <>
                <Field id="audience" label="Target Audience in Saudi Arabia" error={errors.audience}>
                  <Select
                    id="audience"
                    value={draft.audience}
                    onChange={(v) => set("audience", v)}
                    options={AUDIENCES}
                    placeholder="Select your primary audience"
                  />
                </Field>

                <Field id="marketSize" label="Estimated Market Size / Competitors" error={errors.marketSize}>
                  <div className="relative">
                    <textarea
                      id="marketSize"
                      rows={4}
                      maxLength={MARKET_MAX}
                      value={draft.marketSize}
                      onChange={(e) => set("marketSize", e.target.value)}
                      placeholder="e.g. SAR 4B SME payments market; competitors include Tamara, STC Pay, Geidea"
                      aria-invalid={!!errors.marketSize}
                      className={`${fieldBase} resize-none pb-10`}
                    />
                    <span className="pointer-events-none absolute bottom-3 right-5 text-sm tabular-nums text-charcoal/55">
                      {draft.marketSize.length} / {MARKET_MAX}
                    </span>
                  </div>
                </Field>
              </>
            )}

            {step === 2 && (
              <>
                <Field id="revenueModel" label="Revenue Model" error={errors.revenueModel}>
                  <Select
                    id="revenueModel"
                    value={draft.revenueModel}
                    onChange={(v) => set("revenueModel", v)}
                    options={REVENUE_MODELS}
                    placeholder="Select a revenue model"
                  />
                </Field>

                <Field id="stage" label="Current Stage" error={errors.stage}>
                  <div role="radiogroup" aria-label="Current Stage" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {STAGES.map((s) => {
                      const selected = draft.stage === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => set("stage", s)}
                          className={`rounded-2xl border px-5 py-3.5 text-left text-base font-medium transition-colors sm:text-lg ${selected
                            ? "border-charcoal bg-charcoal text-white"
                            : "border-[#E7DFD2] bg-[#F7F4EE] text-charcoal hover:border-gold"
                            }`}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </Field>
              </>
            )}
          </div>

          {apiError && (
            <p role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {apiError}
            </p>
          )}

          {/* Actions */}
          <div className="mt-8 flex items-center justify-between gap-4">
            {step > 0 ? (
              <button
                type="button"
                onClick={back}
                disabled={loading}
                className="rounded-full px-3 py-2 text-base font-medium text-charcoal/70 transition-colors hover:text-charcoal disabled:opacity-50"
              >
                &larr; Back
              </button>
            ) : (
              <span />
            )}

            {isLast ? (
              <button
                type="submit"
                disabled={loading}
                className="btn-primary px-6 text-sm disabled:cursor-not-allowed disabled:opacity-80 sm:px-8 sm:text-lg"
              >
                {loading ? (
                  <>
                    <Spinner />
                    Analyzing&hellip;
                  </>
                ) : (
                  <>Analyze with CamelLab AI ✨</>
                )}
              </button>
            ) : (
              <button type="submit" className="btn-primary text-base sm:text-lg">
                Next Step
                <ArrowRight />
              </button>
            )}
          </div>
        </form>

        {/* Footer */}
        <div className="mt-8 flex flex-col gap-3 border-t border-[#EFE8DB] pt-5 text-sm text-charcoal/65 sm:flex-row sm:items-center sm:justify-between sm:text-base">
          <p className="flex items-center gap-2.5">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-gold" />
            Private by design. Your idea stays yours.
          </p>
          <button
            type="button"
            onClick={onBack}
            disabled={loading}
            className="self-start text-charcoal/55 underline-offset-4 transition-colors hover:text-charcoal hover:underline disabled:opacity-50 sm:self-auto"
          >
            &larr; Back to Home
          </button>
        </div>
      </div>

      <SignatureFooter className="relative z-10 mt-6" />
    </main>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2.5 block text-lg font-semibold tracking-tight sm:text-xl">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

function Select({
  id,
  value,
  onChange,
  options,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${fieldBase} cursor-pointer appearance-none pr-12 ${value ? "" : "text-charcoal/40"}`}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o} value={o} className="text-charcoal">
            {o}
          </option>
        ))}
      </select>
      <svg
        aria-hidden
        className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-charcoal/70"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        {...stroke}
        strokeWidth={2}
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}

/* ───────────────────────────── View 3: AI Venture Scorecard ───────────────────────────── */

function Scorecard({
  record,
  origin,
  onAnother,
  onRadar,
}: {
  record: PitchRecord | null;
  origin: ScorecardOrigin;
  onAnother: () => void;
  onRadar: () => void;
}) {
  if (!record) {
    return (
      <main className="bg-paper grid min-h-dvh place-items-center px-6 text-center">
        <div className="glass-card max-w-md p-10">
          <h2 className="text-2xl font-semibold tracking-tight">No analysis yet</h2>
          <p className="mt-3 text-charcoal/70">Run the Venture Validator to see your scorecard here.</p>
          <button type="button" onClick={onAnother} className="btn-primary mt-8 text-base">
            Validate an idea
            <ArrowRight />
          </button>
        </div>
      </main>
    );
  }

  const copy = interpret(record.fitScore);
  const date = formatDate(record.createdAt);

  return (
    <main className="bg-paper min-h-dvh px-4 py-6 sm:px-6 sm:py-10">
      <style>{`
        .rise{animation:rise .55s cubic-bezier(.2,.7,.2,1) both}
        @keyframes rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
      `}</style>

      <div className="rise mx-auto w-full max-w-6xl rounded-[2rem] border border-[#EFE8DB] bg-[#FDFCFA] p-5 shadow-[0_40px_80px_-40px_rgba(120,90,50,0.35),0_2px_8px_rgba(120,90,50,0.06)] sm:p-10">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Image
              src="/camel_lab_logo.webp"
              alt="CamelLab"
              width={180}
              height={44}
              priority
              className="h-8 w-auto sm:h-10"
            />
            {!LOGO_HAS_WORDMARK && (
              <span className="text-xl font-semibold tracking-tight sm:text-2xl">CamelLab</span>
            )}
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <span className="hidden text-base text-charcoal/60 sm:inline">Venture Validator</span>
            <span className="flex items-center gap-2 rounded-full border border-[#E7DFD2] bg-white px-3 py-1.5 text-[0.65rem] font-medium uppercase tracking-[0.16em] text-charcoal/80 sm:px-4 sm:text-xs">
              <span aria-hidden className="h-2 w-2 rounded-full bg-[#059669]" />
              Analysis complete
            </span>
          </div>
        </div>

        {/* Title row */}
        <div className="mt-8 flex flex-col gap-4 sm:mt-10 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <h1 className="break-words text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
                {record.startupName}
              </h1>
              <span className="rounded-full border border-[#E7DFD2] bg-[#F7F4EE] px-3.5 py-1.5 text-sm font-medium text-charcoal/80">
                {record.sector}
              </span>
              {record.sample && (
                <span className="rounded-full bg-[#F1E4CF] px-3 py-1 text-xs font-medium text-[#8F6A3F]">
                  Sample pitch
                </span>
              )}
            </div>
            <p className="mt-2 text-base text-charcoal/65 sm:text-xl">
              Your venture validation results, built for the Saudi ecosystem.
            </p>
            {date && <p className="mt-1 text-sm text-charcoal/50">Screened {date}</p>}
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[linear-gradient(135deg,#c79a66,#a37845)] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_18px_-8px_rgba(143,106,63,0.8)]">
            <Shield className="h-5 w-5" />
            {record.unicornPotential}
          </span>
        </div>

        {/* Hero: score ring + meaning */}
        <section className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[1.15fr_1fr]">
          <div className="flex flex-col items-center gap-6 rounded-[1.75rem] border border-[#EFE8DB] bg-white p-6 shadow-[0_18px_40px_-28px_rgba(120,90,50,0.35)] sm:flex-row sm:gap-10 sm:p-8">
            <ScoreRing key={record.id} score={record.fitScore} />
            <div className="w-full flex-1">
              <div className="flex items-center gap-3">
                <Shield className="h-9 w-9 shrink-0" />
                <p className="text-xl font-semibold tracking-tight text-[#4A2F12] sm:text-2xl">
                  {record.unicornPotential}
                </p>
              </div>
              <div aria-hidden className="my-5 h-px w-full bg-[#EFE8DB]" />
              <p className="text-balance text-lg leading-snug text-charcoal/85 sm:text-2xl">{copy.headline}</p>
            </div>
          </div>

          <div className="flex flex-col rounded-[1.75rem] border border-[#EFE8DB] bg-white p-6 shadow-[0_18px_40px_-28px_rgba(120,90,50,0.35)] sm:p-8">
            <p className="text-base text-charcoal/55">What this means</p>
            <div className="mt-2 flex items-start gap-3">
              <TrendIcon className="mt-1 h-7 w-7 shrink-0 text-charcoal/80" />
              <p className="text-xl font-semibold leading-snug text-gold sm:text-2xl">{copy.meaningTitle}</p>
            </div>
            <p className="mt-3 text-base leading-relaxed text-charcoal/75 sm:text-lg">{copy.meaningBody}</p>

            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#EFE8DB] pt-5 lg:mt-auto">
              <Metric label="Market fit" value={copy.marketFit} />
              <div className="border-l border-[#EFE8DB] pl-4">
                <Metric label="Scalability" value={copy.scalability} />
              </div>
            </div>
          </div>
        </section>

        {/* 3-column bento */}
        <section className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          <InsightCard
            title="Saudi Market Strengths"
            icon={<BarsIcon className="h-6 w-6" />}
            titleClass="text-[#059669]"
            dotClass="bg-[#059669]"
            accentClass="bg-[#059669]"
            items={record.strengths}
          />
          <InsightCard
            title="Key Risks & Challenges"
            icon={<WarningIcon className="h-6 w-6" />}
            titleClass="text-[#B7791F]"
            dotClass="bg-[#D9922B]"
            accentClass="bg-[#D9922B]"
            items={record.risks}
          />
          <InsightCard
            title="Strategic Venture Advice"
            icon={<CompassIcon className="h-6 w-6" />}
            titleClass="text-gold"
            dotClass="bg-gold"
            accentClass="bg-gold"
            items={record.strategicAdvice}
          />
        </section>

        {/* Action bar */}
        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#EFE8DB] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onAnother}
            className="inline-flex items-center justify-center gap-2.5 rounded-full border border-[#D9CFBF] bg-white px-6 py-3.5 text-base font-semibold shadow-[0_6px_16px_-10px_rgba(120,90,50,0.4)] transition-colors hover:border-charcoal sm:text-lg"
          >
            <ArrowLeft />
            Validate Another Idea
          </button>
          <button type="button" onClick={onRadar} className="btn-primary justify-center text-base sm:text-lg">
            <RocketIcon />
            {origin === "radar" ? "Back to Executive Radar" : "View in Executive Radar (Sami & Fouad\u2019s View)"}
            <ArrowRight />
          </button>

        </div>
      </div>

      <p className="mt-6 flex items-center justify-center gap-2 text-center text-sm text-charcoal/55">
        <Camel className="h-5 w-auto text-gold" />
        Generated by CamelLab AI <span aria-hidden>&middot;</span> Saudi market intelligence
      </p>
      <SignatureFooter className="mt-2 pb-2" />
    </main>
  );
}

function ScoreRing({ score }: { score: number }) {
  const R = 88;
  const C = 2 * Math.PI * R;
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(score);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const duration = 1400;
    const tick = (t: number) => {
      const p = Math.min((t - start) / duration, 1);
      setShown(score * (1 - Math.pow(1 - p, 3))); // ease-out cubic
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const color = score >= 60 ? "#059669" : "#D9922B";

  return (
    <div
      className="relative h-52 w-52 shrink-0 sm:h-60 sm:w-60"
      role="img"
      aria-label={`CamelLab Fit Score: ${score} out of 100`}
    >
      <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="100" cy="100" r={R} fill="none" stroke="#EEE7DA" strokeWidth="12" />
        <circle
          cx="100"
          cy="100"
          r={R}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - shown / 100)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm text-charcoal/70 sm:text-base">CamelLab Fit Score</span>
        <span className="mt-1 text-5xl font-semibold tabular-nums tracking-tight sm:text-6xl">
          {Math.round(shown)}
          <span className="text-3xl text-charcoal/60 sm:text-4xl">/100</span>
        </span>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-charcoal/55">
        <span aria-hidden className="h-1 w-5 rounded-full bg-gold" />
        {label}
      </p>
      <p className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{value}</p>
    </div>
  );
}

function InsightCard({
  title,
  icon,
  titleClass,
  dotClass,
  accentClass,
  items,
}: {
  title: string;
  icon: ReactNode;
  titleClass: string;
  dotClass: string;
  accentClass: string;
  items: string[];
}) {
  return (
    <article className="relative overflow-hidden rounded-[1.75rem] border border-[#EFE8DB] bg-white p-6 shadow-[0_18px_40px_-28px_rgba(120,90,50,0.35)] sm:p-7">
      <span aria-hidden className={`absolute inset-x-6 top-0 h-0.5 rounded-b-full ${accentClass}`} />
      <h2 className={`flex items-center gap-3 text-lg font-semibold tracking-tight sm:text-xl ${titleClass}`}>
        {icon}
        {title}
      </h2>
      <ul className="mt-5 space-y-3.5">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-3 text-base leading-snug text-charcoal/90 sm:text-lg">
            <span aria-hidden className={`mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

/* ───────────────────────────── View 4: Sami's View · Founder Radar ───────────────────────────── */

const FILTERS = ["All", ...SECTORS];

/** Same grid on the header row and every data row (desktop). */
const ROW_GRID =
  "md:grid-cols-[3rem_minmax(0,2.2fr)_minmax(0,1.1fr)_minmax(0,0.9fr)_minmax(0,1.7fr)_9.5rem]";

function Radar({
  onHome,
  onValidator,
  onReview,
}: {
  onHome: () => void;
  onValidator: () => void;
  onReview: (record: PitchRecord) => void;
}) {
  const [filter, setFilter] = useState("All");
  // Radar only mounts after hydration (default view is Landing), so reading storage here is safe
  // and re-reads fresh data every time Sami's View is opened.
  const [saved] = useState<PitchRecord[]>(() => readPitches());

  const all = useMemo(() => {
    const ids = new Set(saved.map((r) => r.id));
    const merged = [...saved, ...SAMPLE_PITCHES.filter((s) => !ids.has(s.id))];
    return merged.sort((a, b) => b.fitScore - a.fitScore || b.createdAt.localeCompare(a.createdAt));
  }, [saved]);

  const visible = useMemo(
    () => (filter === "All" ? all : all.filter((r) => r.sector === filter)),
    [all, filter],
  );

  const total = all.length;
  const average = total ? Math.round(all.reduce((sum, r) => sum + r.fitScore, 0) / total) : 0;
  const unicorns = all.filter((r) => r.fitScore >= 85).length;
  const live = saved.length;

  return (
    <main className="bg-paper flex min-h-dvh flex-col">
      {/* Top bar */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-5 sm:px-8 sm:pt-7">
        <button type="button" onClick={onHome} aria-label="CamelLab home" className="flex items-center gap-2">
          <Image
            src="/camel_lab_logo.webp"
            alt="CamelLab"
            width={180}
            height={44}
            priority
            className="h-8 w-auto sm:h-10"
          />
          {!LOGO_HAS_WORDMARK && (
            <span className="text-xl font-semibold tracking-tight sm:text-2xl">CamelLab</span>
          )}
        </button>
        <button type="button" onClick={onValidator} className="btn-outline whitespace-nowrap">
          &larr; Back to Validator
        </button>
      </header>

      {/* Welcome */}
      <section className="mx-auto mt-8 w-full max-w-6xl px-4 sm:mt-12 sm:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <h1 className="text-balance text-3xl font-semibold leading-[1.1] tracking-[-0.03em] sm:text-5xl">
              Welcome Eng. Sami &amp; Fouad &mdash; CamelLab AI Venture Radar
            </h1>
            <p className="mt-3 text-base text-charcoal/65 sm:text-xl">
              Real-time executive screening dashboard for Saudi startup pitches.
            </p>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-2.5 rounded-full bg-[#F1E4CF]/70 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#8F6A3F]">
            <span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-gold" />
            Live screening feed
          </span>
        </div>
      </section>

      {/* KPI cards */}
      <section className="mx-auto mt-8 grid w-full max-w-6xl grid-cols-1 gap-4 px-4 sm:px-8 md:grid-cols-3 md:gap-5">
        <Kpi
          label="Total Pitches Analyzed"
          value={String(total)}
          caption={live > 0 ? `${live} live \u00B7 ${total - live} sample` : `${total} sample pitches`}
          icon={<DocIcon className="h-7 w-7" />}
          spark={<SparkBars />}
        />
        <Kpi
          label="Average Fit Score"
          value={`${average}%`}
          caption="Across all screened pitches"
          icon={<TargetIcon className="h-7 w-7" />}
          spark={<SparkLine />}
        />
        <Kpi
          label="Unicorn Candidates (85+)"
          value={String(unicorns)}
          caption="High-potential shortlist"
          icon={<DiamondIcon className="h-7 w-7" />}
          spark={<SparkLine />}
        />
      </section>

      {/* Ranked list */}
      <section className="mx-auto mt-6 w-full max-w-6xl px-4 sm:px-8">
        <div className="rounded-[1.75rem] border border-[#EFE8DB] bg-white p-5 shadow-[0_24px_50px_-34px_rgba(120,90,50,0.4)] sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Top Ranked Saudi Startup Ideas
              </h2>
              <p className="mt-1 text-base text-charcoal/60">
                Sorted by AI Fit Score &middot; Showing {visible.length} of {total}
              </p>
            </div>

            {/* Sector filter pills (scroll sideways on phones) */}
            <div
              role="group"
              aria-label="Filter by sector"
              className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-wrap lg:justify-end lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
            >
              {FILTERS.map((f) => {
                const active = filter === f;
                return (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(f)}
                    className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${active
                      ? "border-charcoal bg-charcoal text-white"
                      : "border-[#E0D6C5] bg-[#FBF8F2] text-charcoal/80 hover:border-gold"
                      }`}
                  >
                    {f}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Header row (desktop only) */}
          <div
            aria-hidden
            className={`mt-6 hidden items-center gap-x-4 border-y border-[#EFE8DB] py-3 text-base text-charcoal/55 md:grid ${ROW_GRID}`}
          >
            <span>#</span>
            <span>Startup Name</span>
            <span>Sector</span>
            <span>AI Fit Score</span>
            <span>Signal</span>
            <span className="text-right">Action</span>
          </div>

          {visible.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-[#FBF8F2] px-6 py-10 text-center">
              <p className="text-lg font-semibold">No {filter} pitches yet</p>
              <p className="mt-1 text-charcoal/65">
                Pitches submitted through the Validator will appear here instantly.
              </p>
              <button type="button" onClick={() => setFilter("All")} className="btn-outline mt-5">
                Show all sectors
              </button>
            </div>
          ) : (
            <ul className="mt-2 md:mt-0">
              {visible.map((r, i) => {
                const tone = scoreTone(r.fitScore);
                return (
                  <li
                    key={r.id}
                    className={`grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 border-b border-[#EFE8DB] py-4 last:border-b-0 md:gap-x-4 md:gap-y-0 md:py-5 ${ROW_GRID}`}
                  >
                    {/* Rank */}
                    <span className="text-base tabular-nums text-charcoal/55">{i + 1}</span>

                    {/* Name */}
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[linear-gradient(145deg,#e6c99a,#b48a5a)] text-base font-semibold text-white"
                      >
                        {r.startupName.trim().charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-base font-semibold tracking-tight sm:text-lg">
                            {r.startupName}
                          </p>
                          {r.sample && <SampleTag className="hidden md:inline-flex" />}
                        </div>
                        {/* Mobile-only sub-line */}
                        <div className="mt-1 flex items-center gap-2 md:hidden">
                          <SectorChip>{r.sector}</SectorChip>
                          {r.sample && <SampleTag />}
                        </div>
                      </div>
                    </div>

                    {/* Sector (desktop) */}
                    <div className="hidden md:block">
                      <SectorChip>{r.sector}</SectorChip>
                    </div>

                    {/* Score */}
                    <span
                      className={`grid h-9 min-w-[2.75rem] place-items-center rounded-lg px-2 text-base font-semibold tabular-nums md:justify-self-start ${tone.badge}`}
                      aria-label={`Fit score ${r.fitScore}`}
                    >
                      {r.fitScore}
                    </span>

                    {/* Signal */}
                    <p className="col-start-2 flex min-w-0 items-center gap-2.5 text-base text-charcoal/90 md:col-start-auto">
                      <span aria-hidden className={`h-2.5 w-2.5 shrink-0 rounded-full ${tone.dot}`} />
                      <span className="truncate">{r.unicornPotential}</span>
                    </p>

                    {/* Action */}
                    <button
                      type="button"
                      onClick={() => onReview(r)}
                      aria-label={`Review pitch: ${r.startupName}`}
                      className="col-start-3 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#DDD3C2] bg-white px-4 py-2.5 text-sm font-semibold transition-colors hover:border-charcoal md:col-start-auto md:justify-self-end"
                    >
                      Review Pitch
                      <ArrowRight small />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto mt-auto w-full max-w-6xl px-4 pb-6 pt-8 text-center sm:px-8">
        <p className="flex items-center justify-center gap-2 text-sm text-charcoal/55">
          Updated just now <span aria-hidden>&middot;</span> Powered by CamelLab AI
          <Camel className="h-5 w-auto text-gold" />
        </p>
        <SignatureFooter className="mt-3" />
      </footer>
    </main>
  );
}

function Kpi({
  label,
  value,
  caption,
  icon,
  spark,
}: {
  label: string;
  value: string;
  caption: string;
  icon: ReactNode;
  spark: ReactNode;
}) {
  return (
    <article className="relative overflow-hidden rounded-[1.5rem] border border-[#EFE8DB] bg-white p-5 pb-6 shadow-[0_18px_40px_-30px_rgba(120,90,50,0.4)] sm:p-6 sm:pb-7">
      <div className="flex items-start justify-between gap-3">
        <p className="text-base text-charcoal/70">{label}</p>
        <span aria-hidden className="text-gold">
          {icon}
        </span>
      </div>
      <div className="mt-2 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-4xl font-semibold tabular-nums tracking-tight sm:text-5xl">{value}</p>
          <p className="mt-1 text-sm text-charcoal/65">{caption}</p>
        </div>
        <div aria-hidden className="hidden shrink-0 lg:block">
          {spark}
        </div>
      </div>
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-1 bg-[linear-gradient(90deg,#e6c99a,#b48a5a,#e6c99a)] opacity-70"
      />
    </article>
  );
}

function SectorChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex w-fit items-center rounded-md border border-[#EADBC2] bg-[#F7EBD8] px-2.5 py-1 text-sm text-[#7A5A33]">
      {children}
    </span>
  );
}

function SampleTag({ className = "" }: { className?: string }) {
  return (
    <span
      className={`items-center rounded-full bg-[#F4F0E8] px-2 py-0.5 text-[0.65rem] font-medium text-charcoal/55 ${className || "inline-flex"}`}
    >
      Sample
    </span>
  );
}

/** Understated credit line shown at the bottom of every view. */
function SignatureFooter({ className = "" }: { className?: string }) {
  return (
    <p className={`text-center text-xs leading-relaxed text-charcoal/45 ${className}`}>
      &copy; 2026 CamelLab Venture Validator &mdash; Crafted in 24h with passion by Majd
    </p>
  );
}

/* ─────────────────────────────── Shared components ─────────────────────────────── */

function BentoCard({
  stat,
  title,
  text,
  art,
  className = "",
}: {
  stat?: string;
  title: string;
  text: string;
  art: ReactNode;
  className?: string;
}) {
  return (
    <article className={`glass-card min-h-[13.5rem] overflow-hidden p-6 sm:p-8 md:min-h-[17rem] ${className}`}>
      {stat && (
        <p className="text-4xl font-semibold leading-none tracking-tight text-charcoal sm:text-5xl">{stat}</p>
      )}
      <h3
        className={`font-semibold tracking-tight text-charcoal ${stat ? "mt-2 text-xl sm:text-2xl" : "max-w-[10ch] text-3xl leading-[1.1] sm:text-4xl"
          }`}
      >
        {title}
      </h3>
      <p className="mt-4 max-w-[15rem] text-sm leading-relaxed text-charcoal/70 sm:text-base">{text}</p>
      <div aria-hidden className="pointer-events-none absolute bottom-4 right-4 sm:bottom-6 sm:right-6">
        {art}
      </div>
    </article>
  );
}

function Dunes() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <linearGradient id="dune-main" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e6d3b5" />
          <stop offset="1" stopColor="#f4ebdc" />
        </linearGradient>
        <linearGradient id="dune-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3e9d8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#efe2cc" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="dune-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ecdcc3" stopOpacity="0.85" />
          <stop offset="1" stopColor="#e5d2b4" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="dune-c" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6d3b5" stopOpacity="0.8" />
          <stop offset="1" stopColor="#dcc5a2" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <path
        d="M1440 360 C1370 345 1300 385 1240 455 C1160 548 1060 612 930 655 C1100 700 1280 730 1440 745 Z"
        fill="url(#dune-main)"
      />
      <path
        d="M1440 392 C1385 385 1335 425 1300 480 C1262 540 1215 575 1150 600"
        fill="none"
        stroke="#b48a5a"
        strokeOpacity="0.4"
        strokeWidth="1.5"
        strokeDasharray="1.5 6"
        strokeLinecap="round"
      />
      <path
        d="M0 640 C180 598 360 700 560 760 C760 820 900 780 1100 800 C1250 815 1350 792 1440 772 L1440 900 L0 900 Z"
        fill="url(#dune-a)"
      />
      <path
        d="M0 735 C220 695 430 800 700 830 C960 860 1180 818 1440 850 L1440 900 L0 900 Z"
        fill="url(#dune-b)"
      />
      <path
        d="M0 820 C300 790 600 872 900 872 C1120 872 1300 852 1440 872 L1440 900 L0 900 Z"
        fill="url(#dune-c)"
      />
    </svg>
  );
}

/* ───────────────────────────────── Inline icons & art ───────────────────────────────── */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function ArrowRight({ small = false }: { small?: boolean }) {
  const s = small ? 16 : 18;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" {...stroke} strokeWidth={2} aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function ArrowLeft() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" {...stroke} strokeWidth={2} aria-hidden>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}

function Check() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" {...stroke} strokeWidth={2.5} aria-hidden>
      <path d="m5 12 5 5 9-10" />
    </svg>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function BarsIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M3 21h18" />
      <rect x="4" y="14" width="3.5" height="7" rx="0.6" />
      <rect x="10.2" y="9" width="3.5" height="12" rx="0.6" />
      <rect x="16.5" y="4" width="3.5" height="17" rx="0.6" />
    </svg>
  );
}

function WarningIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M10.3 4.2 2.6 17.6A2 2 0 0 0 4.3 20.6h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9.5v4.2M12 17h.01" />
    </svg>
  );
}

function CompassIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <circle cx="12" cy="12" r="9.5" />
      <path d="m15.8 8.2-2.1 5.5-5.5 2.1 2.1-5.5 5.5-2.1Z" />
    </svg>
  );
}

function TrendIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="m3 16 6-6 4 4 7-8" />
      <path d="M15 6h5v5" />
      <path d="M3 21h18" />
    </svg>
  );
}

function DocIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </svg>
  );
}

function TargetIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
    </svg>
  );
}

function DiamondIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M6 4h12l4 6-10 11L2 10l4-6Z" />
      <path d="M2 10h20M9 4l3 6 3-6M12 10v11" />
    </svg>
  );
}

function SparkBars() {
  return (
    <svg width="64" height="48" viewBox="0 0 64 48" fill="#B48A5A" aria-hidden>
      <rect x="2" y="32" width="7" height="14" rx="1.5" opacity="0.55" />
      <rect x="16" y="24" width="7" height="22" rx="1.5" opacity="0.7" />
      <rect x="30" y="16" width="7" height="30" rx="1.5" opacity="0.85" />
      <rect x="44" y="4" width="7" height="42" rx="1.5" />
    </svg>
  );
}

function SparkLine() {
  return (
    <svg width="110" height="54" viewBox="0 0 110 54" aria-hidden>
      <defs>
        <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B48A5A" stopOpacity="0.28" />
          <stop offset="1" stopColor="#B48A5A" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M2 44 L38 28 L66 36 L106 6 V52 H2 Z" fill="url(#spark-fill)" />
      <path d="M2 44 L38 28 L66 36 L106 6" fill="none" stroke="#B48A5A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="106" cy="6" r="3" fill="#B48A5A" />
    </svg>
  );
}

function RocketIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M14 4c3.5-.6 6-.4 6-.4s.2 2.5-.4 6c-.6 3.2-3.2 5.7-6 7l-3.6-3.6c1.3-2.8 3.8-5.4 4-9Z" />
      <circle cx="15.2" cy="8.8" r="1.4" />
      <path d="M7.5 12.5 4 13l-1 3.5 4-.5M11.5 16.5 11 20l-3.5 1 .5-4" />
    </svg>
  );
}

function Shield({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 36" aria-hidden>
      <defs>
        <linearGradient id="shield-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0d6aa" />
          <stop offset="0.55" stopColor="#c79a66" />
          <stop offset="1" stopColor="#8f6a3f" />
        </linearGradient>
      </defs>
      <path
        d="M16 2 4 6.5v9.6c0 8 5.2 14.2 12 17.9 6.8-3.7 12-9.9 12-17.9V6.5L16 2Z"
        fill="url(#shield-g)"
        stroke="#fff"
        strokeOpacity="0.55"
        strokeWidth="1"
      />
      <path d="m16 11 5 3.2-5 7.3-5-7.3L16 11Z" fill="#fff" fillOpacity="0.88" />
      <path d="M11 14.2h10" stroke="#c79a66" strokeWidth="0.8" />
    </svg>
  );
}

function Spheres() {
  return (
    <svg width="150" height="90" viewBox="0 0 150 90" aria-hidden>
      <defs>
        <radialGradient id="sph" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#f0d6aa" />
          <stop offset="0.5" stopColor="#b48a5a" />
          <stop offset="1" stopColor="#7a5632" />
        </radialGradient>
      </defs>
      <ellipse cx="85" cy="78" rx="62" ry="9" fill="#b48a5a" opacity="0.12" />
      <circle cx="132" cy="22" r="6" fill="url(#sph)" />
      <circle cx="98" cy="42" r="12" fill="url(#sph)" />
      <circle cx="46" cy="64" r="20" fill="url(#sph)" />
    </svg>
  );
}

function GrowthBars() {
  return (
    <svg width="170" height="120" viewBox="0 0 170 120" aria-hidden>
      <defs>
        <linearGradient id="bar" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dcbb8c" />
          <stop offset="1" stopColor="#9a7040" />
        </linearGradient>
      </defs>
      <rect x="8" y="88" width="28" height="26" rx="3" fill="url(#bar)" />
      <rect x="48" y="74" width="28" height="40" rx="3" fill="url(#bar)" />
      <rect x="88" y="54" width="28" height="60" rx="3" fill="url(#bar)" />
      <rect x="128" y="30" width="28" height="84" rx="3" fill="url(#bar)" />
      <path d="M4 68 C50 54 100 38 148 8" fill="none" stroke="#b48a5a" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M134 8 L150 6 L146 22" fill="none" stroke="#b48a5a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Network() {
  const nodes: [number, number][] = [
    [30, 30], [92, 10], [128, 42], [20, 86], [74, 108], [126, 98],
  ];
  const hub: [number, number] = [82, 62];
  return (
    <svg width="150" height="125" viewBox="0 0 150 125" aria-hidden>
      <defs>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.25" stopColor="#f3d9a8" />
          <stop offset="1" stopColor="#b48a5a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {nodes.map(([x, y], i) => (
        <line key={`l${i}`} x1={hub[0]} y1={hub[1]} x2={x} y2={y} stroke="#b48a5a" strokeOpacity="0.55" strokeWidth="1" />
      ))}
      {nodes.map(([x, y], i) => (
        <rect key={`n${i}`} x={x - 9} y={y - 9} width="18" height="18" rx="5" fill="#fff" fillOpacity="0.7" stroke="#e8d8bf" />
      ))}
      <circle cx={hub[0]} cy={hub[1]} r="28" fill="url(#glow)" />
    </svg>
  );
}

function Camel({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 60" fill="currentColor" aria-hidden>
      <path d="M12 30C12 25 18 22 22 24C23 16 30 15 32 23C34 16 41 16 43 24C50 24 54 28 54 32V36H12Z" />
      <rect x="14" y="34" width="3.6" height="17" rx="1.6" />
      <rect x="22" y="34" width="3.6" height="17" rx="1.6" />
      <rect x="43" y="34" width="3.6" height="17" rx="1.6" />
      <rect x="50" y="34" width="3.6" height="17" rx="1.6" />
      <path d="M49 30H56L64 12L59 10Z" />
      <path d="M58 11L72 12V16L62 17Z" />
      <path d="M12 30C8 31 7 36 8 40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}