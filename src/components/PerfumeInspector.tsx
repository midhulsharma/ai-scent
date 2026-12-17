import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type RefObject,
} from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Check,
  Clock,
  ExternalLink,
  FlaskConical,
  Loader2,
  Plus,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { PerfumeAnalysis, VerdictType } from '../types/fragrance';

interface PerfumeInspectorProps {
  query: string;
  onQueryChange: (value: string) => void;
  onAnalyze: (perfumeName?: string) => void;
  isAnalyzing: boolean;
  analysis: PerfumeAnalysis | null;
  error: string | null;
  wardrobe: string[];
  onAddToWardrobe: (perfumeFullName: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
}

const QUICK_EXAMPLES = [
  'Maison Francis Kurkdjian Oud Satin Mood',
  'Xerjoff Naxos',
  'Lattafa Khamrah',
  'Diptyque Orphéon',
];

const RECENT_INSPECTIONS_KEY = 'aurascent_recent_inspections_v1';
const MAX_RECENT_INSPECTIONS = 5;

const ACCORD_BAR_GRADIENTS = [
  'from-orange-500 to-amber-400',
  'from-amber-500 to-yellow-400',
  'from-emerald-500 to-teal-400',
  'from-sky-500 to-cyan-400',
  'from-violet-500 to-fuchsia-400',
  'from-rose-500 to-pink-400',
];

function loadRecentInspections(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_INSPECTIONS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .slice(0, MAX_RECENT_INSPECTIONS);
  } catch {
    return [];
  }
}

function getVerdictPresentation(verdict: VerdictType) {
  switch (verdict) {
    case 'Signature Worthy':
      return {
        label: 'Signature Worthy',
        icon: Award,
        strokeColor: '#EA580C',
        className: 'border-amber-400 bg-amber-50 text-amber-950',
      };
    case 'Safe Blind Buy':
      return {
        label: 'Safe Blind Buy',
        icon: ShieldCheck,
        strokeColor: '#059669',
        className: 'border-emerald-400 bg-emerald-50 text-emerald-900',
      };
    case 'Sample First':
      return {
        label: 'Sample First',
        icon: FlaskConical,
        strokeColor: '#2563EB',
        className: 'border-sky-400 bg-sky-50 text-sky-900',
      };
    case 'Clash Alert':
      return {
        label: 'Clash Alert',
        icon: AlertTriangle,
        strokeColor: '#E11D48',
        className: 'border-rose-400 bg-rose-50 text-rose-900',
      };
  }
}

function CompatibilityRing({
  score,
  strokeColor,
}: {
  score: number;
  strokeColor: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative flex h-20 w-20 items-center justify-center shrink-0">
      <svg
        className="h-20 w-20 -rotate-90"
        viewBox="0 0 80 80"
        aria-hidden="true"
      >
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke="#EFE7DA"
          strokeWidth="6"
        />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-data text-lg font-bold leading-none text-[#191620]">
          {clamped}%
        </span>
        <span className="mt-0.5 text-[10px] font-semibold text-[#6E657A]">
          fit
        </span>
      </div>
    </div>
  );
}

export function PerfumeInspector({
  query,
  onQueryChange,
  onAnalyze,
  isAnalyzing,
  analysis,
  error,
  wardrobe,
  onAddToWardrobe,
  inputRef,
}: PerfumeInspectorProps) {
  const [recentInspections, setRecentInspections] = useState<string[]>(
    loadRecentInspections
  );
  const wasAnalyzingRef = useRef(false);

  const recordInspection = useCallback((perfumeName: string) => {
    const cleaned = perfumeName.trim();
    if (!cleaned) return;
    setRecentInspections((prev) => {
      const next = [
        cleaned,
        ...prev.filter((item) => item.toLowerCase() !== cleaned.toLowerCase()),
      ].slice(0, MAX_RECENT_INSPECTIONS);
      try {
        window.localStorage.setItem(RECENT_INSPECTIONS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota/privacy errors
      }
      return next;
    });
  }, []);

  const removeRecentInspection = useCallback((perfumeName: string) => {
    setRecentInspections((prev) => {
      const next = prev.filter((item) => item !== perfumeName);
      try {
        window.localStorage.setItem(RECENT_INSPECTIONS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota/privacy errors
      }
      return next;
    });
  }, []);

  const clearRecentInspections = useCallback(() => {
    setRecentInspections([]);
    try {
      window.localStorage.removeItem(RECENT_INSPECTIONS_KEY);
    } catch {
      // Ignore storage quota/privacy errors
    }
  }, []);

  useEffect(() => {
    if (isAnalyzing && !wasAnalyzingRef.current && query.trim()) {
      recordInspection(query);
    }
    wasAnalyzingRef.current = isAnalyzing;
  }, [isAnalyzing, query, recordInspection]);

  const triggerInspect = (perfumeName: string) => {
    const cleaned = perfumeName.trim();
    if (!cleaned || isAnalyzing) return;
    recordInspection(cleaned);
    onQueryChange(cleaned);
    onAnalyze(cleaned);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    triggerInspect(query);
  };

  const fullTitle = analysis ? `${analysis.brand} ${analysis.name}` : '';
  const isAlreadyOwned =
    Boolean(analysis) &&
    wardrobe.some(
      (item) =>
        item.toLowerCase() === fullTitle.toLowerCase() ||
        item.toLowerCase() === analysis!.name.toLowerCase()
    );

  return (
    <section
      id="inspector"
      aria-label="Global Perfume Inspector"
      className="glass-panel rounded-2xl p-6 lg:p-7 scroll-mt-24"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl sm:text-[1.75rem] font-bold leading-tight text-[#191620]">
            02. Global Perfume Inspector
          </h2>
          <p className="mt-1 text-sm text-[#5C5468]">
            Evaluate any fragrance in existence—niche, designer, Middle Eastern, or indie—against your Scent DNA.
          </p>
        </div>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSubmit} className="mt-5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D95D0E]"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Type any perfume name worldwide (press / to focus)"
            aria-label="Perfume name to inspect"
            className="h-12 w-full rounded-xl border border-[#DFD5C5] bg-white pl-10 pr-4 text-sm text-[#191620] placeholder:text-[#8E8699] transition-colors focus:border-orange-500 focus:ring-2 focus:ring-amber-200/70 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={isAnalyzing || !query.trim()}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#2563EB] px-5 text-sm font-bold text-white shadow-[0_8px_22px_rgba(37,99,235,0.24)] transition-all duration-150 hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Analyzing Fit...</span>
            </>
          ) : (
            <span>Analyze Fit</span>
          )}
        </button>
      </form>

      {/* Quiet Quick-Try Suggestions */}
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6E657A]">
        <span className="font-semibold text-[#5C5468]">Try:</span>
        {QUICK_EXAMPLES.map((example, idx) => (
          <span key={example} className="inline-flex items-center gap-2">
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={() => triggerInspect(example)}
              className="font-medium text-[#2563EB] transition-colors hover:text-[#D95D0E] hover:underline underline-offset-4 disabled:opacity-50 cursor-pointer"
            >
              {example}
            </button>
            {idx < QUICK_EXAMPLES.length - 1 && (
              <span aria-hidden="true" className="text-[#D6CBB8]">
                ·
              </span>
            )}
          </span>
        ))}
      </div>

      {/* Recent Inspections */}
      <div className="mt-4 border-t border-[#EFE7DA] pt-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C5468]">
            <Clock className="h-3.5 w-3.5 text-[#D95D0E]" aria-hidden="true" />
            <span>Recent Inspections</span>
            {recentInspections.length > 0 && (
              <span className="font-data text-[#8E8699]">
                ({recentInspections.length}/{MAX_RECENT_INSPECTIONS})
              </span>
            )}
          </div>
          {recentInspections.length > 0 && (
            <button
              type="button"
              onClick={clearRecentInspections}
              className="text-xs font-medium text-[#6E657A] underline underline-offset-4 transition-colors hover:text-[#D95D0E] cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {recentInspections.length > 0 ? (
          <div className="mt-2.5 flex flex-wrap gap-2">
            {recentInspections.map((item) => (
              <div
                key={item}
                className="inline-flex max-w-full items-center rounded-lg border border-sky-200 bg-sky-50/75 transition-colors hover:border-sky-400 hover:bg-sky-100/75"
              >
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => triggerInspect(item)}
                  className="max-w-[220px] truncate py-1.5 pl-3 pr-2 text-left text-xs font-semibold text-sky-950 transition-colors hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-sky-500 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                  title={`Re-analyze ${item}`}
                >
                  {item}
                </button>
                <button
                  type="button"
                  onClick={() => removeRecentInspection(item)}
                  aria-label={`Remove ${item} from recent inspections`}
                  className="mr-1 inline-flex h-6 w-6 items-center justify-center rounded-md text-sky-700/75 transition-colors hover:bg-sky-200/70 hover:text-sky-950 cursor-pointer"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-xs text-[#7B7287]">
            Your last 5 inspected fragrances will appear here for one-click re-analysis.
          </p>
        )}
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <p>{error}</p>
        </div>
      )}

      {/* Loading Skeleton */}
      {isAnalyzing && (
        <div
          className="mt-6 border-t border-[#EFE7DA] pt-6 space-y-5"
          aria-busy="true"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2.5 flex-1">
              <div className="skeleton-line h-3.5 w-48 rounded" />
              <div className="skeleton-line h-8 w-72 rounded" />
            </div>
            <div className="skeleton-line h-20 w-20 rounded-full" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="skeleton-line h-20 rounded-lg" />
            <div className="skeleton-line h-20 rounded-lg" />
            <div className="skeleton-line h-20 rounded-lg" />
          </div>
          <div className="skeleton-line h-16 rounded-lg" />
        </div>
      )}

      {/* Analysis Result */}
      {!isAnalyzing && analysis && (
        <motion.div
          key={`${analysis.brand}-${analysis.name}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 border-t border-[#EFE7DA] pt-6"
        >
          {/* Header: Identity + Precision Radial Ring & Verdict */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6E657A]">
                <span className="font-bold text-[#D95D0E]">{analysis.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{analysis.category}</span>
                <span aria-hidden="true">·</span>
                <span>{analysis.concentration}</span>
                {analysis.releaseYear && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-data">{analysis.releaseYear}</span>
                  </>
                )}
              </div>
              <h3 className="mt-1.5 font-editorial text-3xl sm:text-[2.15rem] font-bold leading-tight text-[#191620]">
                {analysis.name}
              </h3>
              <p className="mt-1 text-xs text-[#6E657A]">
                Perfumer:{' '}
                <span className="font-medium text-[#3F384A]">
                  {analysis.perfumer}
                </span>
              </p>
              <p className="mt-2.5 text-sm font-semibold text-[#2E2838]">
                {analysis.verdictHeadline}
              </p>
            </div>

            {(() => {
              const badge = getVerdictPresentation(analysis.verdict);
              const Icon = badge.icon;
              return (
                <div className="flex sm:flex-col items-center gap-3 shrink-0">
                  <CompatibilityRing
                    score={analysis.compatibilityScore}
                    strokeColor={badge.strokeColor}
                  />
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-bold whitespace-nowrap ${badge.className}`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{badge.label}</span>
                  </span>
                </div>
              );
            })()}
          </div>

          {/* Main Accords */}
          {analysis.mainAccords.length > 0 && (
            <div className="mt-6 border-t border-[#EFE7DA] pt-5">
              <div className="text-xs font-bold text-[#5C5468]">Main Accords</div>
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {analysis.mainAccords.map((accord, idx) => {
                  const strengthPct = Math.max(40, 100 - idx * 11);
                  const gradient =
                    ACCORD_BAR_GRADIENTS[idx % ACCORD_BAR_GRADIENTS.length];
                  return (
                    <div key={accord} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#191620] truncate">
                          {accord}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#F3ECE1]">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${gradient}`}
                          style={{ width: `${strengthPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3-Column Olfactory Pyramid */}
          <div className="mt-6 border-t border-[#EFE7DA] pt-5">
            <div className="text-xs font-bold text-[#5C5468]">
              Olfactory Pyramid
            </div>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#EFE7DA]">
              <div className="pb-3 sm:pb-0 sm:pr-4">
                <div className="text-xs font-bold text-[#D95D0E]">Top Notes</div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#2E2838]">
                  {analysis.pyramid.top.length
                    ? analysis.pyramid.top.join(', ')
                    : 'Undisclosed'}
                </p>
              </div>
              <div className="py-3 sm:py-0 sm:px-4">
                <div className="text-xs font-bold text-[#059669]">Heart Notes</div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#2E2838]">
                  {analysis.pyramid.heart.length
                    ? analysis.pyramid.heart.join(', ')
                    : 'Undisclosed'}
                </p>
              </div>
              <div className="pt-3 sm:pt-0 sm:pl-4">
                <div className="text-xs font-bold text-[#7C3AED]">Base Notes</div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#2E2838]">
                  {analysis.pyramid.base.length
                    ? analysis.pyramid.base.join(', ')
                    : 'Undisclosed'}
                </p>
              </div>
            </div>
          </div>

          {/* 4-Column Performance Metrics */}
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-[#EFE7DA] pt-5">
            <div>
              <div className="text-xs font-medium text-[#6E657A]">Longevity</div>
              <div className="mt-1 font-data text-sm font-semibold text-[#191620]">
                {analysis.performance.longevity}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#6E657A]">Sillage</div>
              <div className="mt-1 text-sm font-semibold text-[#191620]">
                {analysis.performance.sillage}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#6E657A]">Ideal Season</div>
              <div className="mt-1 text-sm font-semibold text-[#191620]">
                {analysis.performance.idealSeason}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#6E657A]">Market Range</div>
              <div className="mt-1 font-data text-sm font-semibold text-[#D95D0E]">
                {analysis.performance.priceTier}
              </div>
            </div>
          </div>

          {/* Tailored Verdict & Wardrobe Overlap */}
          <div className="mt-5 border-t border-[#EFE7DA] pt-5 space-y-3">
            <p className="text-sm leading-relaxed text-[#2E2838]">
              {analysis.tailoredVerdict}
            </p>
            {analysis.wardrobeOverlap && (
              <p className="text-sm leading-relaxed text-[#5C5468]">
                <span className="font-bold text-[#D95D0E]">Shelf Context: </span>
                {analysis.wardrobeOverlap}
              </p>
            )}

            {(analysis.matchedNotes.length > 0 || analysis.clashingNotes.length > 0) && (
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-x-6 gap-y-2 pt-1 text-xs">
                {analysis.matchedNotes.length > 0 && (
                  <div className="text-[#3F384A]">
                    <span className="font-bold text-emerald-700">Aligned: </span>
                    {analysis.matchedNotes.join(', ')}
                  </div>
                )}
                {analysis.clashingNotes.length > 0 && (
                  <div className="text-[#3F384A]">
                    <span className="font-bold text-rose-700">Watch-outs: </span>
                    {analysis.clashingNotes.join(', ')}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Headache & Sensitivity Assessment */}
          {analysis.sensitivityAssessment && (
            <div className="mt-5 rounded-xl border border-[#EFE7DA] bg-[#FCFBF7] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#191620]">
                  <ShieldCheck
                    className={`h-4 w-4 ${
                      analysis.sensitivityAssessment.headacheRisk === 'Low'
                        ? 'text-emerald-600'
                        : analysis.sensitivityAssessment.headacheRisk === 'Moderate'
                          ? 'text-amber-600'
                          : 'text-rose-600'
                    }`}
                    aria-hidden="true"
                  />
                  <span>Headache &amp; Sensitivity Check</span>
                </div>
                <span
                  className={`text-xs font-bold ${
                    analysis.sensitivityAssessment.headacheRisk === 'Low'
                      ? 'text-emerald-700'
                      : analysis.sensitivityAssessment.headacheRisk === 'Moderate'
                        ? 'text-amber-800'
                        : 'text-rose-700'
                  }`}
                >
                  {analysis.sensitivityAssessment.headacheRisk} Irritation Risk
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-[#4B4456]">
                {analysis.sensitivityAssessment.summary}
              </p>

              {analysis.sensitivityAssessment.potentialTriggers.length > 0 && (
                <p className="mt-1.5 text-xs text-[#6E657A]">
                  <span className="font-semibold text-[#3F384A]">
                    Possible Triggers:{' '}
                  </span>
                  {analysis.sensitivityAssessment.potentialTriggers.join(', ')}
                </p>
              )}

              {analysis.sensitivityAssessment.gentlerAlternative && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#EFE7DA] pt-3">
                  <span className="text-xs font-medium text-[#5C5468]">
                    Find this irritating? Try a gentler match:
                  </span>
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() =>
                      triggerInspect(
                        analysis.sensitivityAssessment.gentlerAlternative!
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900 transition-colors hover:bg-emerald-100 disabled:opacity-50 cursor-pointer"
                  >
                    <span>
                      Inspect {analysis.sensitivityAssessment.gentlerAlternative}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Action Row & Grounded Sources */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#EFE7DA] pt-4">
            <button
              type="button"
              disabled={isAlreadyOwned}
              onClick={() => onAddToWardrobe(fullTitle)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                isAlreadyOwned
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 cursor-default'
                  : 'border-amber-400 bg-amber-50 text-amber-950 hover:bg-amber-100 cursor-pointer'
              }`}
            >
              {isAlreadyOwned ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  <span>On Your Shelf</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5 text-[#D95D0E]" aria-hidden="true" />
                  <span>Add to My Shelf</span>
                </>
              )}
            </button>

            {analysis.groundingSources.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E657A]">
                <span>Sources:</span>
                {analysis.groundingSources.slice(0, 4).map((source) => (
                  <a
                    key={source.uri}
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#2563EB] transition-colors hover:text-[#D95D0E] hover:underline underline-offset-4"
                  >
                    <span className="max-w-[140px] truncate">{source.title}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </section>
  );
}
