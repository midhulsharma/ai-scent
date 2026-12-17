import { useState, type KeyboardEvent } from 'react';
import { Check, Loader2, Plus, RotateCcw, ShieldCheck, X } from 'lucide-react';
import {
  BUDGET_OPTIONS,
  CLIMATE_OPTIONS,
  IRRITANT_TRIGGERS,
  OCCASION_OPTIONS,
  SCENT_FAMILIES,
  SILLAGE_OPTIONS,
  type ScentFamily,
  type ScentProfile,
} from '../types/fragrance';

interface ScentDnaPanelProps {
  profile: ScentProfile;
  onChangeProfile: (next: ScentProfile) => void;
  onResetProfile: () => void;
  onCurate: () => void;
  isCurating: boolean;
  deepThinking: boolean;
  onToggleDeepThinking: (enabled: boolean) => void;
}

const FAMILY_ACTIVE_STYLES: Record<ScentFamily, string> = {
  'Woody & Resinous':
    'border-amber-500 bg-amber-100/85 text-amber-950 shadow-[0_4px_14px_rgba(245,158,11,0.18)]',
  'Fresh & Citrus':
    'border-lime-500 bg-lime-100/85 text-lime-950 shadow-[0_4px_14px_rgba(132,204,22,0.18)]',
  'Amber & Spicy':
    'border-orange-500 bg-orange-100/85 text-orange-950 shadow-[0_4px_14px_rgba(249,115,22,0.18)]',
  'Gourmand & Vanilla':
    'border-yellow-500 bg-yellow-100/90 text-yellow-950 shadow-[0_4px_14px_rgba(234,179,8,0.18)]',
  'Aromatic & Fougère':
    'border-emerald-500 bg-emerald-100/85 text-emerald-950 shadow-[0_4px_14px_rgba(16,185,129,0.18)]',
  'Floral & Iris':
    'border-violet-500 bg-violet-100/85 text-violet-950 shadow-[0_4px_14px_rgba(139,92,246,0.18)]',
  'Leather & Smoky':
    'border-rose-500 bg-rose-100/85 text-rose-950 shadow-[0_4px_14px_rgba(244,63,94,0.16)]',
  'Aquatic & Marine':
    'border-sky-500 bg-sky-100/85 text-sky-950 shadow-[0_4px_14px_rgba(14,165,233,0.18)]',
};

const POPULAR_LOVED_NOTES = [
  'Bergamot',
  'Sandalwood',
  'Cardamom',
  'Frankincense',
  'Oud',
  'Iris',
  'Vetiver',
  'Vanilla',
];

const POPULAR_AVOIDED_NOTES = [
  'Calone',
  'Patchouli',
  'Cumin',
  'Heavy Rose',
  'Cotton Candy',
];

const POPULAR_WARDROBE_SUGGESTIONS = [
  "Terre d'Hermès",
  'Creed Aventus',
  'Baccarat Rouge 540',
  'Dior Sauvage EDP',
];

function appendNote(current: string, note: string): string {
  const existing = current
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (existing.some((item) => item.toLowerCase() === note.toLowerCase())) {
    return current;
  }
  return [...existing, note].join(', ');
}

export function ScentDnaPanel({
  profile,
  onChangeProfile,
  onResetProfile,
  onCurate,
  isCurating,
  deepThinking,
  onToggleDeepThinking,
}: ScentDnaPanelProps) {
  const [shelfInput, setShelfInput] = useState('');

  const toggleFamily = (family: ScentFamily) => {
    const exists = profile.families.includes(family);
    const nextFamilies = exists
      ? profile.families.filter((f) => f !== family)
      : [...profile.families, family];
    onChangeProfile({ ...profile, families: nextFamilies });
  };

  const toggleHeadacheSafeMode = () => {
    const nextEnabled = !profile.headacheSafeMode;
    onChangeProfile({
      ...profile,
      headacheSafeMode: nextEnabled,
      sillage:
        nextEnabled && profile.sillage === 'Commanding Projection'
          ? 'Intimate Skin Scent'
          : profile.sillage,
    });
  };

  const toggleIrritantTrigger = (trigger: string) => {
    const exists = profile.irritantTriggers.includes(trigger);
    const nextTriggers = exists
      ? profile.irritantTriggers.filter((t) => t !== trigger)
      : [...profile.irritantTriggers, trigger];
    onChangeProfile({ ...profile, irritantTriggers: nextTriggers });
  };

  const addWardrobeItem = (customName?: string) => {
    const cleaned = (customName ?? shelfInput).trim();
    if (!cleaned) return;
    const duplicate = profile.wardrobe.some(
      (item) => item.toLowerCase() === cleaned.toLowerCase()
    );
    if (duplicate) {
      if (!customName) setShelfInput('');
      return;
    }
    onChangeProfile({
      ...profile,
      wardrobe: [...profile.wardrobe, cleaned],
    });
    if (!customName) setShelfInput('');
  };

  const handleShelfKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addWardrobeItem();
    }
  };

  const removeWardrobeItem = (itemToRemove: string) => {
    onChangeProfile({
      ...profile,
      wardrobe: profile.wardrobe.filter((item) => item !== itemToRemove),
    });
  };

  const clearWardrobe = () => {
    onChangeProfile({ ...profile, wardrobe: [] });
  };

  const availableShelfSuggestions = POPULAR_WARDROBE_SUGGESTIONS.filter(
    (suggestion) =>
      !profile.wardrobe.some(
        (owned) => owned.toLowerCase() === suggestion.toLowerCase()
      )
  );

  return (
    <aside
      id="scent-dna"
      aria-label="Scent DNA Builder"
      className="glass-panel rounded-2xl p-6 lg:p-7 scroll-mt-24"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl sm:text-[1.75rem] font-bold leading-tight text-[#191620]">
            01. Calibrate Your Scent DNA
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#5C5468]">
            Tailor your olfactory families, favorite materials, climate, and owned bottles.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetProfile}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-[#6E657A] transition-colors hover:bg-amber-50 hover:text-[#D95D0E] focus-visible:outline-2 focus-visible:outline-orange-500 whitespace-nowrap shrink-0 cursor-pointer"
          title="Reset Scent DNA to defaults"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Scent Families */}
      <div className="mt-6 border-t border-[#EFE7DA] pt-6">
        <div className="flex items-baseline justify-between gap-2">
          <label className="text-sm font-bold text-[#191620]">
            Scent Families
          </label>
          <span className="font-data text-xs font-semibold text-[#D95D0E]">
            {profile.families.length} selected
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {SCENT_FAMILIES.map((family) => {
            const selected = profile.families.includes(family);
            return (
              <button
                key={family}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleFamily(family)}
                className={`group flex min-h-[42px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 cursor-pointer ${
                  selected
                    ? FAMILY_ACTIVE_STYLES[family]
                    : 'border-[#E6DDD0] bg-[#FCFBF8] text-[#3F384A] hover:border-amber-400 hover:bg-amber-50/60 hover:text-[#191620]'
                }`}
              >
                <span className="truncate">{family}</span>
                {selected && (
                  <Check
                    className="h-3.5 w-3.5 shrink-0 opacity-90"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Loved & Avoided Notes with One-Tap Quick Adders */}
      <div className="mt-6 border-t border-[#EFE7DA] pt-6 space-y-5">
        <div>
          <label
            htmlFor="loved-notes"
            className="block text-sm font-bold text-[#191620]"
          >
            Loved Notes
          </label>
          <input
            id="loved-notes"
            type="text"
            value={profile.lovedNotes}
            onChange={(e) =>
              onChangeProfile({ ...profile, lovedNotes: e.target.value })
            }
            placeholder="e.g., Bergamot, Mysore sandalwood, cardamom"
            className="mt-2 h-11 w-full rounded-xl border border-[#DFD5C5] bg-white px-3.5 text-sm text-[#191620] placeholder:text-[#8E8699] transition-colors focus:border-orange-500 focus:ring-2 focus:ring-amber-200/70 focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {POPULAR_LOVED_NOTES.map((note) => {
              const active = profile.lovedNotes
                .toLowerCase()
                .includes(note.toLowerCase());
              return (
                <button
                  key={note}
                  type="button"
                  onClick={() =>
                    onChangeProfile({
                      ...profile,
                      lovedNotes: appendNote(profile.lovedNotes, note),
                    })
                  }
                  disabled={active}
                  className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 cursor-default'
                      : 'border-[#E6DDD0] bg-[#FCFBF8] text-[#5C5468] hover:border-amber-400 hover:bg-amber-50 hover:text-[#B45309]'
                  }`}
                >
                  + {note}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="avoided-notes"
            className="block text-sm font-bold text-[#191620]"
          >
            Notes to Avoid
          </label>
          <input
            id="avoided-notes"
            type="text"
            value={profile.avoidedNotes}
            onChange={(e) =>
              onChangeProfile({ ...profile, avoidedNotes: e.target.value })
            }
            placeholder="e.g., Calone, sugary cotton candy, heavy cumin"
            className="mt-2 h-11 w-full rounded-xl border border-[#DFD5C5] bg-white px-3.5 text-sm text-[#191620] placeholder:text-[#8E8699] transition-colors focus:border-orange-500 focus:ring-2 focus:ring-amber-200/70 focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {POPULAR_AVOIDED_NOTES.map((note) => {
              const active = profile.avoidedNotes
                .toLowerCase()
                .includes(note.toLowerCase());
              return (
                <button
                  key={note}
                  type="button"
                  onClick={() =>
                    onChangeProfile({
                      ...profile,
                      avoidedNotes: appendNote(profile.avoidedNotes, note),
                    })
                  }
                  disabled={active}
                  className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-rose-300 bg-rose-50 text-rose-800 cursor-default'
                      : 'border-[#E6DDD0] bg-[#FCFBF8] text-[#5C5468] hover:border-rose-400 hover:bg-rose-50 hover:text-rose-800'
                  }`}
                >
                  + {note}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Context Selectors */}
      <div className="mt-6 border-t border-[#EFE7DA] pt-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="occasion-select"
              className="block text-xs font-semibold text-[#5C5468]"
            >
              Occasion
            </label>
            <select
              id="occasion-select"
              value={profile.occasion}
              onChange={(e) =>
                onChangeProfile({ ...profile, occasion: e.target.value })
              }
              className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD5C5] bg-white px-3 text-sm font-medium text-[#191620] transition-colors focus:border-orange-500 focus:ring-2 focus:ring-amber-200/70 focus:outline-none cursor-pointer"
            >
              {OCCASION_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="climate-select"
              className="block text-xs font-semibold text-[#5C5468]"
            >
              Climate
            </label>
            <select
              id="climate-select"
              value={profile.climate}
              onChange={(e) =>
                onChangeProfile({ ...profile, climate: e.target.value })
              }
              className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD5C5] bg-white px-3 text-sm font-medium text-[#191620] transition-colors focus:border-orange-500 focus:ring-2 focus:ring-amber-200/70 focus:outline-none cursor-pointer"
            >
              {CLIMATE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sillage-select"
              className="block text-xs font-semibold text-[#5C5468]"
            >
              Projection / Sillage
            </label>
            <select
              id="sillage-select"
              value={profile.sillage}
              onChange={(e) =>
                onChangeProfile({ ...profile, sillage: e.target.value })
              }
              className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD5C5] bg-white px-3 text-sm font-medium text-[#191620] transition-colors focus:border-orange-500 focus:ring-2 focus:ring-amber-200/70 focus:outline-none cursor-pointer"
            >
              {SILLAGE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="budget-select"
              className="block text-xs font-semibold text-[#5C5468]"
            >
              Budget Tier
            </label>
            <select
              id="budget-select"
              value={profile.budget}
              onChange={(e) =>
                onChangeProfile({ ...profile, budget: e.target.value })
              }
              className="mt-1.5 h-11 w-full rounded-xl border border-[#DFD5C5] bg-white px-3 text-sm font-medium text-[#191620] transition-colors focus:border-orange-500 focus:ring-2 focus:ring-amber-200/70 focus:outline-none cursor-pointer"
            >
              {BUDGET_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Headache-Free & Sensitivity Care */}
      <div className="mt-6 border-t border-[#EFE7DA] pt-6">
        <button
          type="button"
          role="switch"
          aria-checked={profile.headacheSafeMode}
          onClick={toggleHeadacheSafeMode}
          className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-emerald-500 cursor-pointer ${
            profile.headacheSafeMode
              ? 'border-emerald-400 bg-emerald-50/90'
              : 'border-[#E6DDD0] bg-[#FCFBF8] hover:border-emerald-300 hover:bg-emerald-50/40'
          }`}
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-sm font-bold text-[#191620]">
              <ShieldCheck
                className={`h-4 w-4 shrink-0 ${
                  profile.headacheSafeMode ? 'text-emerald-600' : 'text-[#6E657A]'
                }`}
                aria-hidden="true"
              />
              <span>Headache-Free &amp; Gentle Mode</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#5C5468]">
              Prioritizes smooth, airy, low-irritant perfumes for noses that find typical fragrances overwhelming or headache-inducing.
            </p>
          </div>
          <span
            aria-hidden="true"
            className={`mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
              profile.headacheSafeMode ? 'bg-emerald-500' : 'bg-[#D7CFC2]'
            }`}
          >
            <span
              className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                profile.headacheSafeMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </span>
        </button>

        {profile.headacheSafeMode && (
          <div className="mt-3.5">
            <div className="text-xs font-semibold text-emerald-900">
              Filter out known headache triggers:
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {IRRITANT_TRIGGERS.map((trigger) => {
                const active = profile.irritantTriggers.includes(trigger);
                return (
                  <button
                    key={trigger}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleIrritantTrigger(trigger)}
                    className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-emerald-500 bg-emerald-100 text-emerald-950'
                        : 'border-[#E6DDD0] bg-white text-[#5C5468] hover:border-emerald-400 hover:text-emerald-900'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {trigger}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Wardrobe / Shelf Manager */}
      <div id="wardrobe" className="mt-6 border-t border-[#EFE7DA] pt-6 scroll-mt-24">
        <div className="flex items-baseline justify-between gap-2">
          <label
            htmlFor="wardrobe-input"
            className="text-sm font-bold text-[#191620]"
          >
            Current Wardrobe Shelf
          </label>
          <div className="flex items-center gap-3 text-xs text-[#5C5468]">
            <span className="font-data font-semibold text-[#D95D0E]">
              {profile.wardrobe.length}{' '}
              {profile.wardrobe.length === 1 ? 'bottle' : 'bottles'}
            </span>
            {profile.wardrobe.length > 0 && (
              <button
                type="button"
                onClick={clearWardrobe}
                className="font-medium text-[#6E657A] underline underline-offset-4 transition-colors hover:text-[#D95D0E] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>
        <p className="mt-1 text-xs text-[#6E657A]">
          Owned bottles are excluded from recommendations and checked for overlap.
        </p>

        <div className="mt-3 flex gap-2">
          <input
            id="wardrobe-input"
            type="text"
            value={shelfInput}
            onChange={(e) => setShelfInput(e.target.value)}
            onKeyDown={handleShelfKeyDown}
            placeholder="Add a fragrance you own..."
            className="h-11 min-w-0 flex-1 rounded-xl border border-[#DFD5C5] bg-white px-3.5 text-sm text-[#191620] placeholder:text-[#8E8699] transition-colors focus:border-orange-500 focus:ring-2 focus:ring-amber-200/70 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => addWardrobeItem()}
            disabled={!shelfInput.trim()}
            className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-amber-400 bg-amber-50 px-4 text-sm font-bold text-amber-950 transition-colors hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-orange-500 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#D95D0E]" aria-hidden="true" />
            <span>Add</span>
          </button>
        </div>

        {availableShelfSuggestions.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-[#6E657A]">
            <span>Quick add:</span>
            {availableShelfSuggestions.slice(0, 3).map((bottle) => (
              <button
                key={bottle}
                type="button"
                onClick={() => addWardrobeItem(bottle)}
                className="rounded-md border border-[#E6DDD0] bg-[#FCFBF8] px-2 py-0.5 font-medium text-[#5C5468] transition-colors hover:border-amber-400 hover:bg-amber-50 hover:text-amber-950 cursor-pointer"
              >
                + {bottle}
              </button>
            ))}
          </div>
        )}

        {profile.wardrobe.length > 0 ? (
          <div className="mt-3.5 flex flex-wrap gap-2">
            {profile.wardrobe.map((item) => (
              <span
                key={item}
                className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-amber-400 bg-amber-50 py-1.5 pl-3.5 pr-2 text-xs font-semibold text-amber-950"
              >
                <span className="truncate max-w-[210px]">{item}</span>
                <button
                  type="button"
                  onClick={() => removeWardrobeItem(item)}
                  aria-label={`Remove ${item} from shelf`}
                  className="inline-flex h-5 w-5 items-center justify-center rounded-full text-amber-700 transition-colors hover:bg-amber-200/80 hover:text-amber-950 cursor-pointer"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-xs italic text-[#7B7287]">
            No bottles on your shelf yet — add owned perfumes to detect wardrobe gaps.
          </p>
        )}
      </div>

      {/* Reasoning Depth Toggle & Primary CTA */}
      <div className="mt-6 border-t border-[#EFE7DA] pt-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-[#5C5468]">
            Reasoning Depth
          </span>
          <div
            role="group"
            aria-label="Reasoning depth"
            className="inline-flex rounded-lg border border-[#E6DDD0] bg-[#F7F3EC] p-0.5"
          >
            <button
              type="button"
              onClick={() => onToggleDeepThinking(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                deepThinking
                  ? 'bg-white text-[#D95D0E] shadow-sm'
                  : 'text-[#6E657A] hover:text-[#191620]'
              }`}
            >
              Deep Analysis
            </button>
            <button
              type="button"
              onClick={() => onToggleDeepThinking(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !deepThinking
                  ? 'bg-white text-[#D95D0E] shadow-sm'
                  : 'text-[#6E657A] hover:text-[#191620]'
              }`}
            >
              Quick Lookup
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onCurate}
          disabled={isCurating}
          className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#D94E08] via-[#EA6A12] to-[#D97706] px-5 text-sm font-bold tracking-wide text-white shadow-[0_10px_28px_rgba(234,88,12,0.3)] transition-all duration-150 hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap cursor-pointer"
        >
          {isCurating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Consulting Global Olfactory Index...</span>
            </>
          ) : (
            <span>Curate My Global Matches</span>
          )}
        </button>
      </div>
    </aside>
  );
}
