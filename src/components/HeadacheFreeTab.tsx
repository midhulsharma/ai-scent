import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  ExternalLink,
  Feather,
  Loader2,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  BUDGET_OPTIONS,
  CLIMATE_OPTIONS,
  IRRITANT_TRIGGERS,
  type RecommendationResponse,
  type ScentProfile,
} from '../types/fragrance';

interface HeadacheFreeTabProps {
  profile: ScentProfile;
  onChangeProfile: (next: ScentProfile) => void;
  data: RecommendationResponse | null;
  isLoading: boolean;
  error: string | null;
  onCurateGentle: (comfortFocus: string) => void;
  onAddToWardrobe: (perfumeFullName: string) => void;
  onInspectPerfume: (perfumeFullName: string) => void;
  onSwitchToGeneral: () => void;
}

const COMFORT_STYLES = [
  {
    id: 'skin-scents',
    label: 'Ultra-Gentle Skin Scents',
    detail: 'Second-skin white musks, cashmere woods, and soft ambrette',
    lovedNotes: 'White tea, ambrette, soft white musk, light cedarwood',
  },
  {
    id: 'alcohol-free',
    label: 'Alcohol-Free & Perfume Oils',
    detail: 'Water-based sprays and smooth oil roll-ons without sharp ethanol blast',
    lovedNotes: 'Soft sandalwood, lotus, neroli water, sheer vanilla bean',
  },
  {
    id: 'airy-tea',
    label: 'Airy Tea & Natural Citrus',
    detail: 'Crisp green tea, bergamot, and fig leaf with clean breezy drydown',
    lovedNotes: 'Green tea, bergamot, pear blossom, fig leaf, vetiver',
  },
  {
    id: 'gentle-woods',
    label: 'Soft Woods & Sheer Florals',
    detail: 'Creamy sandalwood, iris veil, and delicate peony without indolic heaviness',
    lovedNotes: 'Iris root, creamy sandalwood, peony, sheer chamomile',
  },
] as const;

const GENTLE_BENCHMARKS = [
  'Jo Malone Wood Sage & Sea Salt',
  'Byredo Blanche',
  'Clean Reserve Skin',
  'Glossier You',
];

export function HeadacheFreeTab({
  profile,
  onChangeProfile,
  data,
  isLoading,
  error,
  onCurateGentle,
  onAddToWardrobe,
  onInspectPerfume,
  onSwitchToGeneral,
}: HeadacheFreeTabProps) {
  const [selectedStyleId, setSelectedStyleId] = useState<string>('skin-scents');

  const activeStyle =
    COMFORT_STYLES.find((s) => s.id === selectedStyleId) ?? COMFORT_STYLES[0];

  const toggleTrigger = (trigger: string) => {
    const exists = profile.irritantTriggers.includes(trigger);
    const nextTriggers = exists
      ? profile.irritantTriggers.filter((t) => t !== trigger)
      : [...profile.irritantTriggers, trigger];
    onChangeProfile({
      ...profile,
      headacheSafeMode: true,
      irritantTriggers: nextTriggers,
    });
  };

  const handleSelectStyle = (style: (typeof COMFORT_STYLES)[number]) => {
    setSelectedStyleId(style.id);
    onChangeProfile({
      ...profile,
      headacheSafeMode: true,
      sillage: 'Intimate Skin Scent',
      lovedNotes: style.lovedNotes,
    });
  };

  return (
    <div className="space-y-7">
      {/* Spotlight Header & Configuration */}
      <section
        aria-label="Headache-Free and Gentle Perfume Studio"
        className="rounded-2xl border border-emerald-300/80 bg-gradient-to-br from-emerald-50/95 via-white to-teal-50/85 p-6 lg:p-8 shadow-[0_18px_44px_rgba(5,150,105,0.09)]"
      >
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Sensitivity-First Olfactory Curation</span>
              <span aria-hidden="true" className="text-emerald-300">
                ·
              </span>
              <span className="font-semibold text-[#5C5468]">
                Migraine &amp; Irritation Safe
              </span>
            </div>

            <h2 className="mt-2.5 font-editorial text-3xl sm:text-4xl font-bold leading-tight text-[#191620]">
              Headache-Free &amp; Gentle Fragrances
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4B4456] sm:text-[15px]">
              Built for wearers who find standard perfumes sharp, cloying, or headache-inducing. Every match in this tab is grounded live to avoid screechy synthetic aromachemicals, sharp aldehydes, and overwhelming projection bombs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onCurateGentle(activeStyle.label)}
              disabled={isLoading}
              className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 px-6 text-sm font-bold text-white shadow-[0_10px_28px_rgba(5,150,105,0.28)] transition-all duration-150 hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Curating Gentle Matches...</span>
                </>
              ) : (
                <>
                  <span>Curate Headache-Free Matches</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Step 1: Choose Gentle Comfort Style */}
        <div className="mt-7 border-t border-emerald-200/80 pt-6">
          <div className="text-sm font-bold text-[#191620]">
            01. Choose Your Comfort Style
          </div>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {COMFORT_STYLES.map((style) => {
              const active = selectedStyleId === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectStyle(style)}
                  className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-emerald-600 cursor-pointer ${
                    active
                      ? 'border-emerald-500 bg-emerald-100/75 text-emerald-950 shadow-[0_6px_18px_rgba(16,185,129,0.14)]'
                      : 'border-[#E5DDD0] bg-white/90 text-[#191620] hover:border-emerald-400 hover:bg-emerald-50/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold leading-snug">
                      {style.label}
                    </span>
                    {active && (
                      <Check
                        className="h-4 w-4 shrink-0 text-emerald-700"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#5C5468]">
                    {style.detail}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Filter Irritant Triggers + Budget / Climate */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 border-t border-emerald-200/80 pt-6">
          <div className="lg:col-span-7">
            <div className="text-sm font-bold text-[#191620]">
              02. Exclude Your Headache Triggers
            </div>
            <p className="mt-1 text-xs text-[#5C5468]">
              Select any notes or perfume traits that typically bother your nose.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {IRRITANT_TRIGGERS.map((trigger) => {
                const active = profile.irritantTriggers.includes(trigger);
                return (
                  <button
                    key={trigger}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleTrigger(trigger)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-emerald-500 bg-emerald-100 text-emerald-950'
                        : 'border-[#E5DDD0] bg-white text-[#524B5C] hover:border-emerald-400 hover:text-emerald-900'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {trigger}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 self-end">
            <div>
              <label
                htmlFor="gentle-budget"
                className="block text-xs font-semibold text-[#5C5468]"
              >
                Budget Tier (INR)
              </label>
              <select
                id="gentle-budget"
                value={profile.budget}
                onChange={(e) =>
                  onChangeProfile({ ...profile, budget: e.target.value })
                }
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD5C5] bg-white px-3 text-sm font-medium text-[#191620] focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200/70 focus:outline-none cursor-pointer"
              >
                {BUDGET_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="gentle-climate"
                className="block text-xs font-semibold text-[#5C5468]"
              >
                Climate
              </label>
              <select
                id="gentle-climate"
                value={profile.climate}
                onChange={(e) =>
                  onChangeProfile({ ...profile, climate: e.target.value })
                }
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD5C5] bg-white px-3 text-sm font-medium text-[#191620] focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200/70 focus:outline-none cursor-pointer"
              >
                {CLIMATE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Quick-Inspect Gentle Classics */}
        <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-emerald-200/70 pt-4 text-xs text-[#5C5468]">
          <span className="font-semibold text-emerald-900">
            Quick-inspect gentle benchmarks:
          </span>
          {GENTLE_BENCHMARKS.map((name, idx) => (
            <span key={name} className="inline-flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onInspectPerfume(name)}
                className="font-semibold text-emerald-700 transition-colors hover:text-[#D95D0E] hover:underline underline-offset-4 cursor-pointer"
              >
                {name}
              </button>
              {idx < GENTLE_BENCHMARKS.length - 1 && (
                <span aria-hidden="true" className="text-emerald-300">
                  ·
                </span>
              )}
            </span>
          ))}
        </div>
      </section>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-5 text-sm text-rose-900"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-bold">Unable to curate headache-free matches</p>
            <p className="text-rose-800">{error}</p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="space-y-5" aria-busy="true">
          <div className="glass-panel rounded-2xl p-6 space-y-3">
            <div className="skeleton-line h-4 w-56 rounded" />
            <div className="skeleton-line h-4 w-full rounded" />
            <div className="skeleton-line h-4 w-3/4 rounded" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="glass-panel rounded-2xl p-6 space-y-4">
                <div className="flex justify-between">
                  <div className="skeleton-line h-3.5 w-32 rounded" />
                  <div className="skeleton-line h-6 w-16 rounded" />
                </div>
                <div className="skeleton-line h-7 w-48 rounded" />
                <div className="skeleton-line h-16 w-full rounded" />
                <div className="skeleton-line h-20 w-full rounded" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Populated Headache-Free Recommendations */}
      {!isLoading && data && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-5"
        >
          <div className="rounded-2xl border border-emerald-300 bg-white/95 p-6 shadow-[0_14px_34px_rgba(5,150,105,0.08)]">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-editorial text-2xl sm:text-[1.85rem] font-bold text-[#191620]">
                Sensitivity &amp; Comfort Diagnosis
              </h3>
              <span className="font-data text-xs font-semibold text-emerald-700">
                {data.recommendations.length} headache-safe picks curated
              </span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#2E2838]">
              {data.olfactoryDiagnosis}
            </p>
            {data.curationStrategy && (
              <p className="mt-2 text-xs leading-relaxed text-[#5C5468]">
                {data.curationStrategy}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {data.recommendations.map((rec, index) => {
              const fullTitle = `${rec.brand} ${rec.name}`;
              const owned = profile.wardrobe.some(
                (item) =>
                  item.toLowerCase() === fullTitle.toLowerCase() ||
                  item.toLowerCase() === rec.name.toLowerCase()
              );

              return (
                <motion.article
                  key={`${rec.brand}-${rec.name}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.22,
                    delay: index * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="glass-panel flex flex-col justify-between overflow-hidden rounded-2xl transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400"
                >
                  <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-400" />
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 text-xs text-[#6E657A]">
                          <span className="font-bold text-emerald-700">
                            {rec.brand}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span>{rec.originTier}</span>
                          {rec.releaseYear && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span className="font-data">{rec.releaseYear}</span>
                            </>
                          )}
                        </div>
                        <div className="shrink-0 text-right">
                          <span className="font-data text-xl font-bold text-emerald-700">
                            {Math.max(0, Math.min(100, Math.round(rec.matchScore)))}%
                          </span>
                          <span className="ml-1 text-[11px] font-medium text-[#6E657A]">
                            match
                          </span>
                        </div>
                      </div>

                      <h4 className="mt-2 font-editorial text-2xl font-bold leading-snug text-[#191620]">
                        {rec.name}
                      </h4>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6E657A]">
                        <span>{rec.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{rec.concentration}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-emerald-800">
                          {rec.comfortRating || 'Low-Irritant Blend'}
                        </span>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[#3F384A]">
                        {rec.whyItFits}
                      </p>

                      {rec.headacheSafetyNote && (
                        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/75 p-3.5 text-xs">
                          <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                            <Feather
                              className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                              aria-hidden="true"
                            />
                            <span>Why It Won&apos;t Trigger Headaches</span>
                          </div>
                          <p className="mt-1 leading-relaxed text-emerald-950/85">
                            {rec.headacheSafetyNote}
                          </p>
                        </div>
                      )}

                      <div className="mt-5 space-y-2 border-t border-[#EFE7DA] pt-4 text-xs">
                        <div className="flex gap-2.5">
                          <span className="w-11 shrink-0 font-bold text-[#D95D0E]">
                            Top
                          </span>
                          <span className="text-[#2E2838]">
                            {rec.pyramid.top.join(', ') || 'Undisclosed'}
                          </span>
                        </div>
                        <div className="flex gap-2.5">
                          <span className="w-11 shrink-0 font-bold text-[#059669]">
                            Heart
                          </span>
                          <span className="text-[#2E2838]">
                            {rec.pyramid.heart.join(', ') || 'Undisclosed'}
                          </span>
                        </div>
                        <div className="flex gap-2.5">
                          <span className="w-11 shrink-0 font-bold text-[#7C3AED]">
                            Base
                          </span>
                          <span className="text-[#2E2838]">
                            {rec.pyramid.base.join(', ') || 'Undisclosed'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 border-t border-[#EFE7DA] pt-4">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6E657A]">
                        <span className="font-data font-medium text-[#3F384A]">
                          {rec.longevity}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{rec.sillage}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-data font-semibold text-[#D95D0E]">
                          {rec.priceTier}
                        </span>
                      </div>

                      <div className="mt-3.5 flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onInspectPerfume(fullTitle)}
                          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 text-xs font-bold text-sky-900 transition-colors hover:bg-sky-100 whitespace-nowrap cursor-pointer"
                        >
                          <Search className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Inspect Fit</span>
                        </button>
                        <button
                          type="button"
                          disabled={owned}
                          onClick={() => onAddToWardrobe(fullTitle)}
                          className={`inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                            owned
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 cursor-default'
                              : 'border-amber-400 bg-amber-50 text-amber-950 hover:bg-amber-100 cursor-pointer'
                          }`}
                        >
                          {owned ? (
                            <>
                              <Check
                                className="h-3.5 w-3.5 text-emerald-700"
                                aria-hidden="true"
                              />
                              <span>On Shelf</span>
                            </>
                          ) : (
                            <>
                              <Plus
                                className="h-3.5 w-3.5 text-[#D95D0E]"
                                aria-hidden="true"
                              />
                              <span>Add to Shelf</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {data.groundingSources.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-1 text-xs text-[#6E657A]">
              <span>Verified olfactory references:</span>
              {data.groundingSources.map((source) => (
                <a
                  key={source.uri}
                  href={source.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#2563EB] transition-colors hover:text-[#D95D0E] hover:underline underline-offset-4"
                >
                  <span className="max-w-[160px] truncate">{source.title}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* Side-by-Side Guide: Headache-Free vs General Perfumes */}
      <section
        aria-label="Comparison between Headache-Free and General perfumes"
        className="glass-panel rounded-2xl p-6 lg:p-7"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h3 className="font-editorial text-2xl font-bold text-[#191620]">
              Headache-Free vs. General Perfumes
            </h3>
            <p className="mt-1 text-xs text-[#5C5468]">
              Choose the tab that matches your nose sensitivity and projection goals.
            </p>
          </div>
          <button
            type="button"
            onClick={onSwitchToGeneral}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D95D0E] hover:underline underline-offset-4 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Explore General Perfumes Tab</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-[#EFE7DA] pt-5">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/55 p-5">
            <div className="font-editorial text-xl font-bold text-emerald-950">
              Headache-Free &amp; Gentle
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#3F384A]">
              <li>
                <span className="font-bold text-emerald-800">Diffusion: </span>
                Skin-close to soft arm&apos;s length — never crowds rooms or fatigues the nose.
              </li>
              <li>
                <span className="font-bold text-emerald-800">Formulation: </span>
                Low-irritant blends, airy botanicals, soft musks, tea accords, and alcohol-free oils.
              </li>
              <li>
                <span className="font-bold text-emerald-800">Filtered Out: </span>
                Screechy ambroxan overdoses, sharp aldehydes, dense smoke, and cloying sugar bombs.
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/55 p-5">
            <div className="font-editorial text-xl font-bold text-amber-950">
              General Perfumes
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#3F384A]">
              <li>
                <span className="font-bold text-[#D95D0E]">Diffusion: </span>
                Full spectrum from intimate office scents to bold, commanding evening trails.
              </li>
              <li>
                <span className="font-bold text-[#D95D0E]">Formulation: </span>
                Unrestricted global catalog across niche, designer, Middle Eastern oud, and indie extraits.
              </li>
              <li>
                <span className="font-bold text-[#D95D0E]">Best For: </span>
                Collectors seeking maximum longevity, rich resinous depth, and statement signatures.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
