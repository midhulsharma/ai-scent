import { useState, type RefObject } from 'react';
import { ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { PerfumeInspector } from './PerfumeInspector';
import type { PerfumeAnalysis, ScentProfile } from '../types/fragrance';

interface InspectorLabViewProps {
  query: string;
  onQueryChange: (value: string) => void;
  onAnalyze: (perfumeName?: string) => void;
  isAnalyzing: boolean;
  analysis: PerfumeAnalysis | null;
  error: string | null;
  profile: ScentProfile;
  onAddToWardrobe: (perfumeFullName: string) => void;
  onEditDna: () => void;
  inputRef: RefObject<HTMLInputElement | null>;
}

const LAB_ORGAN_IMAGE =
  '/src/assets/images/perfumer_organ_lab_1795845764135.jpg';

const GLOBAL_DISCOVERY_GROUPS = [
  {
    tradition: 'Parisian Haute Niche',
    fragrances: [
      'Maison Francis Kurkdjian Grand Soir',
      'Diptyque Tam Dao Eau de Parfum',
      'BDK Parfums Gris Charnel',
    ],
  },
  {
    tradition: 'Middle Eastern Oud & Amber',
    fragrances: [
      'Amouage Interlude Black Iris',
      'Lattafa Khamrah Qahwa',
      'Initio Oud for Greatness',
    ],
  },
  {
    tradition: 'Italian Citrus & Resin',
    fragrances: [
      'Xerjoff Torino21',
      'Acqua di Parma Colonia Essenza',
      'Nishane Ani Extrait',
    ],
  },
  {
    tradition: 'Minimalist & Contemporary',
    fragrances: [
      'Byredo Bal d’Afrique',
      'Escentric Molecules Molecule 01',
      'Le Labo Another 13',
    ],
  },
];

export function InspectorLabView({
  query,
  onQueryChange,
  onAnalyze,
  isAnalyzing,
  analysis,
  error,
  profile,
  onAddToWardrobe,
  onEditDna,
  inputRef,
}: InspectorLabViewProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="space-y-7">
      {/* Editorial Perfumer's Organ Hero Strip */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="relative h-52 sm:h-60 w-full overflow-hidden bg-[#10121A]">
          {!imgFailed ? (
            <img
              src={LAB_ORGAN_IMAGE}
              alt="Modern Parisian perfumer organ workbench with tiered amber glass essence bottles and scent blotter strips"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1B1812] to-[#0D0F16]">
              <span className="font-editorial text-2xl text-[#D4AF37]/60">
                Olfactory Forensics Lab
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#090A0F]/92 via-[#090A0F]/72 to-[#090A0F]/35" />
          <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-8">
            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.08] font-semibold text-[#F4F1EA]">
              Forensic Perfume Inspector Lab
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#D8D3C8]">
              Search any fragrance on earth to pull live top-heart-base architecture, accord balance, longevity telemetry, and a candid fit verdict calibrated to your Scent DNA.
            </p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Lab Layout */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-8">
          <PerfumeInspector
            query={query}
            onQueryChange={onQueryChange}
            onAnalyze={onAnalyze}
            isAnalyzing={isAnalyzing}
            analysis={analysis}
            error={error}
            wardrobe={profile.wardrobe}
            onAddToWardrobe={onAddToWardrobe}
            inputRef={inputRef}
          />
        </div>

        <aside className="space-y-6 lg:col-span-4">
          {/* Active Scent DNA Calibration Readout */}
          <div className="glass-panel rounded-2xl p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
                Active Calibration
              </h2>
              <button
                type="button"
                onClick={onEditDna}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--hairline-strong)] px-3 text-xs font-medium text-[var(--ink-2)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent-soft)] whitespace-nowrap cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit DNA</span>
              </button>
            </div>

            <dl className="mt-4 space-y-3 border-t border-[var(--hairline)] pt-4 text-xs">
              <div>
                <dt className="text-[var(--ink-muted)]">Scent Families</dt>
                <dd className="mt-0.5 text-sm text-[var(--ink)]">
                  {profile.families.length > 0
                    ? profile.families.join(' · ')
                    : 'Open Exploration'}
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-[var(--hairline)] pt-3">
                <div>
                  <dt className="text-[var(--ink-muted)]">Climate</dt>
                  <dd className="mt-0.5 text-[var(--ink)]">{profile.climate}</dd>
                </div>
                <div>
                  <dt className="text-[var(--ink-muted)]">Projection</dt>
                  <dd className="mt-0.5 text-[var(--ink)]">{profile.sillage}</dd>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-[var(--hairline)] pt-3">
                <div>
                  <dt className="text-[var(--ink-muted)]">Budget Tier</dt>
                  <dd className="mt-0.5 text-[var(--ink)]">{profile.budget}</dd>
                </div>
                <div>
                  <dt className="text-[var(--ink-muted)]">Owned Shelf</dt>
                  <dd className="mt-0.5 font-metric text-[var(--accent-soft)]">
                    {profile.wardrobe.length}{' '}
                    {profile.wardrobe.length === 1 ? 'bottle' : 'bottles'}
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Global House Discovery Directory */}
          <div className="glass-panel rounded-2xl p-6">
            <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
              Global Discovery Index
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-2)]">
              Select any benchmark composition below to run an immediate live inspection.
            </p>

            <div className="mt-5 space-y-5">
              {GLOBAL_DISCOVERY_GROUPS.map((group) => (
                <div
                  key={group.tradition}
                  className="border-t border-[var(--hairline)] pt-4 first:border-t-0 first:pt-0"
                >
                  <div className="text-xs font-semibold text-[var(--accent)]">
                    {group.tradition}
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {group.fragrances.map((name) => (
                      <button
                        key={name}
                        type="button"
                        disabled={isAnalyzing}
                        onClick={() => {
                          onQueryChange(name);
                          onAnalyze(name);
                        }}
                        className="group flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--accent-soft)] disabled:opacity-50 cursor-pointer"
                      >
                        <span className="truncate">{name}</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
