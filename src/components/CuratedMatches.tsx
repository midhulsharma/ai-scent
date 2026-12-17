import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  ExternalLink,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { RecommendationResponse } from '../types/fragrance';

interface CuratedMatchesProps {
  data: RecommendationResponse | null;
  isLoading: boolean;
  error: string | null;
  wardrobe: string[];
  headacheSafeMode: boolean;
  onAddToWardrobe: (perfumeFullName: string) => void;
  onInspectRecommendation: (perfumeFullName: string) => void;
  onCurate: () => void;
}

const CARD_TOP_ACCENTS = [
  'from-orange-500 via-amber-400 to-yellow-400',
  'from-emerald-500 via-teal-400 to-cyan-400',
  'from-sky-500 via-blue-500 to-indigo-400',
  'from-rose-500 via-pink-500 to-amber-400',
];

export function CuratedMatches({
  data,
  isLoading,
  error,
  wardrobe,
  headacheSafeMode,
  onAddToWardrobe,
  onInspectRecommendation,
  onCurate,
}: CuratedMatchesProps) {
  return (
    <section
      id="recommendations"
      aria-label="Curated Global Recommendations"
      className="scroll-mt-24"
    >
      {/* Error Banner */}
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-5 text-sm text-rose-900"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-bold">Unable to curate recommendations</p>
            <p className="text-rose-800">{error}</p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="space-y-5" aria-busy="true">
          <div className="glass-panel rounded-2xl p-6 space-y-3">
            <div className="skeleton-line h-4 w-44 rounded" />
            <div className="skeleton-line h-4 w-full rounded" />
            <div className="skeleton-line h-4 w-4/5 rounded" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="glass-panel rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="skeleton-line h-3.5 w-32 rounded" />
                  <div className="skeleton-line h-6 w-14 rounded" />
                </div>
                <div className="skeleton-line h-7 w-48 rounded" />
                <div className="skeleton-line h-16 w-full rounded" />
                <div className="skeleton-line h-20 w-full rounded" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Editorial Readiness State */}
      {!isLoading && !data && (
        <div className="glass-panel-gold rounded-2xl p-6 lg:p-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="font-editorial text-2xl sm:text-[1.9rem] font-bold leading-tight text-[#191620]">
                03. Curated Global Matches
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5C5468]">
                Ready when you are. Run a live global curation to receive an olfactory wardrobe diagnosis and four non-duplicate recommendations calibrated to your exact profile.
              </p>
            </div>
            <button
              type="button"
              onClick={onCurate}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D94E08] via-[#EA6A12] to-[#D97706] px-5 text-sm font-bold text-white shadow-[0_8px_24px_rgba(234,88,12,0.28)] transition-all duration-150 hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Curate My Global Matches</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-amber-200/80 pt-6">
            <div>
              <div className="font-editorial text-xl font-bold text-[#D95D0E]">
                Wardrobe Diagnosis
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5C5468]">
                Pinpoints missing seasonal, projection, and accord roles across your existing shelf.
              </p>
            </div>
            <div>
              <div className="font-editorial text-xl font-bold text-[#059669]">
                Zero-Duplicate Filter
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5C5468]">
                Automatically excludes owned bottles and redundant flankers while honoring hard dislikes.
              </p>
            </div>
            <div>
              <div className="font-editorial text-xl font-bold text-[#2563EB]">
                Verified Note Pyramids
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5C5468]">
                Every top, heart, and base breakdown is grounded via live web search with citations.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Populated Diagnosis + 2x2 Recommendations Grid */}
      {!isLoading && data && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-5"
        >
          {/* Olfactory Diagnosis Banner */}
          <div className="glass-panel-gold rounded-2xl p-6 lg:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-editorial text-2xl sm:text-[1.9rem] font-bold text-[#191620]">
                03. Olfactory Diagnosis
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {headacheSafeMode && (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Headache-Free Mode Active</span>
                  </span>
                )}
                {headacheSafeMode && (
                  <span aria-hidden="true" className="text-amber-400">
                    ·
                  </span>
                )}
                <span className="font-data font-semibold text-[#D95D0E]">
                  {data.recommendations.length} global matches curated
                </span>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#2E2838] sm:text-[15px]">
              {data.olfactoryDiagnosis}
            </p>

            {data.wardrobeGaps.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-amber-200/80 pt-3.5 text-xs">
                <span className="font-bold text-[#D95D0E]">
                  Detected Wardrobe Gaps:
                </span>
                {data.wardrobeGaps.map((gap, index) => (
                  <span
                    key={gap}
                    className="inline-flex items-center gap-2.5 font-medium text-[#3F384A]"
                  >
                    <span>{gap}</span>
                    {index < data.wardrobeGaps.length - 1 && (
                      <span aria-hidden="true" className="text-amber-400">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
            )}

            {data.curationStrategy && (
              <p className="mt-2.5 text-xs leading-relaxed text-[#5C5468]">
                {data.curationStrategy}
              </p>
            )}
          </div>

          {/* 2x2 Recommendation Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {data.recommendations.map((rec, index) => {
              const fullTitle = `${rec.brand} ${rec.name}`;
              const owned = wardrobe.some(
                (item) =>
                  item.toLowerCase() === fullTitle.toLowerCase() ||
                  item.toLowerCase() === rec.name.toLowerCase()
              );
              const topStrip = CARD_TOP_ACCENTS[index % CARD_TOP_ACCENTS.length];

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
                  className="glass-panel group relative flex flex-col justify-between overflow-hidden rounded-2xl transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400"
                >
                  <div className={`h-1 w-full bg-gradient-to-r ${topStrip}`} />
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      {/* Quiet Unboxed Header Metadata + Match Score */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 text-xs text-[#6E657A]">
                          <span className="font-bold text-[#D95D0E]">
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
                          <span className="font-data text-xl font-bold text-[#059669]">
                            {Math.max(0, Math.min(100, Math.round(rec.matchScore)))}%
                          </span>
                          <span className="ml-1 text-[11px] font-medium text-[#6E657A]">
                            match
                          </span>
                        </div>
                      </div>

                      {/* Title & Classification */}
                      <h3 className="mt-2 font-editorial text-2xl font-bold leading-snug text-[#191620]">
                        {rec.name}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6E657A]">
                        <span>{rec.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{rec.concentration}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#3F384A]">
                          {rec.wardrobeRole}
                        </span>
                      </div>

                      {/* Personalized Explanation */}
                      <p className="mt-4 text-sm leading-relaxed text-[#3F384A]">
                        {rec.whyItFits}
                      </p>

                      {/* Note Pyramid */}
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

                      {/* Comfort & Headache-Safety Guidance */}
                      {(rec.comfortRating || rec.headacheSafetyNote) && (
                        <div className="mt-4 rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3 text-xs">
                          <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                            <ShieldCheck
                              className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                              aria-hidden="true"
                            />
                            <span>
                              {rec.comfortRating || 'Gentle Formulation'}
                            </span>
                          </div>
                          {rec.headacheSafetyNote && (
                            <p className="mt-1 leading-relaxed text-emerald-950/80">
                              {rec.headacheSafetyNote}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Performance Summary & Card Actions */}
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
                          onClick={() => onInspectRecommendation(fullTitle)}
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

          {/* Grounded Sources Row */}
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
    </section>
  );
}
