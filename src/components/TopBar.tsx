import { Loader2 } from 'lucide-react';

export type WorkspaceTab = 'general' | 'headache-free';

interface TopBarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onNavigateSection: (sectionId: string) => void;
  onCurate: () => void;
  isCurating: boolean;
}

export function TopBar({
  activeTab,
  onSelectTab,
  onNavigateSection,
  onCurate,
  isCurating,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#EADFD0] bg-white/88 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single-line serif wordmark */}
        <a
          href="#top"
          className="font-editorial text-2xl font-bold tracking-tight text-[#191620] transition-colors hover:text-[#D95D0E] whitespace-nowrap shrink-0"
        >
          AuraScent AI
        </a>

        {/* Zone 2: Concise single-line text navigation links */}
        <nav
          aria-label="Workspace sections"
          className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#5C5468]"
        >
          <button
            type="button"
            onClick={() => {
              onSelectTab('general');
              onNavigateSection('workspace-tabs');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#D95D0E] hover:underline underline-offset-8 decoration-amber-400 cursor-pointer ${
              activeTab === 'general' ? 'text-[#D95D0E] underline' : ''
            }`}
          >
            General Perfumes
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectTab('headache-free');
              onNavigateSection('workspace-tabs');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-emerald-700 hover:underline underline-offset-8 decoration-emerald-400 cursor-pointer ${
              activeTab === 'headache-free' ? 'text-emerald-700 underline' : ''
            }`}
          >
            Headache-Free
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectTab('general');
              onNavigateSection('inspector');
            }}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#D95D0E] hover:underline underline-offset-8 decoration-amber-400 cursor-pointer"
          >
            Perfume Inspector
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectTab('general');
              onNavigateSection('wardrobe');
            }}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#D95D0E] hover:underline underline-offset-8 decoration-amber-400 cursor-pointer"
          >
            Wardrobe
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onCurate}
            disabled={isCurating}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#D94E08] via-[#EA6A12] to-[#D97706] px-4 text-xs font-bold tracking-wide text-white shadow-[0_6px_20px_rgba(234,88,12,0.28)] transition-all duration-150 hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isCurating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Curating...</span>
              </>
            ) : (
              <span>Curate Matches</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
