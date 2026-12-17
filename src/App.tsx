import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Download, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { CuratedMatches } from './components/CuratedMatches';
import { HeadacheFreeTab } from './components/HeadacheFreeTab';
import { PerfumeInspector } from './components/PerfumeInspector';
import { ScentDnaPanel } from './components/ScentDnaPanel';
import { TopBar, type WorkspaceTab } from './components/TopBar';
import type {
  PerfumeAnalysis,
  RecommendationResponse,
  ScentProfile,
} from './types/fragrance';

const STORAGE_KEY = 'aurascent_profile_v1';
const HERO_FLACONS_IMAGE =
  '/src/assets/images/sunlit_perfume_atelier_1795846913999.jpg';
const BOTANICALS_IMAGE =
  '/src/assets/images/bright_botanical_notes_1795846915597.jpg';

const DEFAULT_PROFILE: ScentProfile = {
  families: ['Woody & Resinous', 'Amber & Spicy'],
  lovedNotes: 'Bergamot, Mysore sandalwood, cardamom, frankincense',
  avoidedNotes: 'Calone, overly sweet cotton candy, heavy cumin',
  occasion: 'Everyday Signature',
  climate: 'Four Seasons / Temperate',
  sillage: 'Moderate & Refined',
  budget: 'Niche Atelier (₹15,000 – ₹28,000)',
  wardrobe: ['Bleu de Chanel Eau de Parfum', 'Le Labo Santal 33'],
  headacheSafeMode: false,
  irritantTriggers: [],
};

const LEGACY_BUDGET_MAP: Record<string, string> = {
  'Accessible (Under $80)': 'Accessible (Under ₹6,500)',
  'Designer ($80 – $180)': 'Designer (₹6,500 – ₹15,000)',
  'Niche Atelier ($180 – $320)': 'Niche Atelier (₹15,000 – ₹28,000)',
  'Haute Parfumerie ($320+)': 'Haute Parfumerie (₹28,000+)',
};

interface PersonaPreset {
  id: string;
  label: string;
  activeClass: string;
  targetTab: WorkspaceTab;
  profile: ScentProfile;
}

const PERSONA_PRESETS: PersonaPreset[] = [
  {
    id: 'headache-free-gentle',
    label: 'Headache-Free & Gentle',
    activeClass: 'border-emerald-500 bg-emerald-100 text-emerald-950',
    targetTab: 'headache-free',
    profile: {
      families: ['Fresh & Citrus', 'Aromatic & Fougère', 'Woody & Resinous'],
      lovedNotes: 'White tea, pear, soft white musk, neroli, light cedarwood',
      avoidedNotes: 'Screechy ambroxan, sharp aldehydes, cloying caramel, heavy smoke',
      occasion: 'Everyday Signature',
      climate: 'Four Seasons / Temperate',
      sillage: 'Intimate Skin Scent',
      budget: 'Designer (₹6,500 – ₹15,000)',
      wardrobe: [],
      headacheSafeMode: true,
      irritantTriggers: [
        'Sharp Ambroxan / Iso E Super',
        'Cloying Sweet Gourmands',
        'Sharp Aldehydes',
        'Loud Projection Bombs',
      ],
    },
  },
  {
    id: 'smoky-niche',
    label: 'Smoky Niche Collector',
    activeClass: 'border-amber-500 bg-amber-100 text-amber-950',
    targetTab: 'general',
    profile: {
      families: ['Woody & Resinous', 'Leather & Smoky', 'Amber & Spicy'],
      lovedNotes: 'Frankincense, birch tar, Mysore sandalwood, saffron, dry cedar',
      avoidedNotes: 'Calone, sugary cotton candy, bubble-gum tuberose',
      occasion: 'Evening & Black Tie',
      climate: 'Cool Autumn & Winter',
      sillage: 'Confident Trail',
      budget: 'Niche Atelier (₹15,000 – ₹28,000)',
      wardrobe: ['Le Labo Santal 33', 'Tom Ford Oud Wood'],
      headacheSafeMode: false,
      irritantTriggers: [],
    },
  },
  {
    id: 'office-minimalist',
    label: 'Fresh Office Minimalist',
    activeClass: 'border-teal-500 bg-teal-100 text-teal-950',
    targetTab: 'general',
    profile: {
      families: ['Fresh & Citrus', 'Aromatic & Fougère', 'Floral & Iris'],
      lovedNotes: 'Calabrian bergamot, iris butter, white musk, vetiver, neroli',
      avoidedNotes: 'Heavy oud, syrupy vanilla, animalic leather',
      occasion: 'Office & Close Quarters',
      climate: 'Four Seasons / Temperate',
      sillage: 'Moderate & Refined',
      budget: 'Designer (₹6,500 – ₹15,000)',
      wardrobe: ['Bleu de Chanel Eau de Parfum', 'Prada L’Homme'],
      headacheSafeMode: false,
      irritantTriggers: [],
    },
  },
  {
    id: 'amber-evening',
    label: 'Warm Amber Evening',
    activeClass: 'border-orange-500 bg-orange-100 text-orange-950',
    targetTab: 'general',
    profile: {
      families: ['Amber & Spicy', 'Gourmand & Vanilla'],
      lovedNotes: 'Cardamom, Madagascar vanilla, labdanum, tonka bean, cognac',
      avoidedNotes: 'Sharp aquatic notes, green galbanum, metallic aldehydes',
      occasion: 'Intimate Date Night',
      climate: 'Cool Autumn & Winter',
      sillage: 'Confident Trail',
      budget: 'Unrestricted Global',
      wardrobe: ['YSL La Nuit de L’Homme', 'Maison Margiela Jazz Club'],
      headacheSafeMode: false,
      irritantTriggers: [],
    },
  },
  {
    id: 'coastal-citrus',
    label: 'Coastal Citrus',
    activeClass: 'border-sky-500 bg-sky-100 text-sky-950',
    targetTab: 'general',
    profile: {
      families: ['Fresh & Citrus', 'Aquatic & Marine', 'Woody & Resinous'],
      lovedNotes: 'Sicilian lemon, sea salt, fig leaf, driftwood, petitgrain',
      avoidedNotes: 'Heavy cumin, cloying caramel, dense smoke',
      occasion: 'Weekend & Casual',
      climate: 'Hot & Humid',
      sillage: 'Moderate & Refined',
      budget: 'Designer (₹6,500 – ₹15,000)',
      wardrobe: ['Acqua di Giò Parfum'],
      headacheSafeMode: false,
      irritantTriggers: [],
    },
  },
];

function loadInitialProfile(): ScentProfile {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<ScentProfile>;
    return {
      families: Array.isArray(parsed.families)
        ? parsed.families
        : DEFAULT_PROFILE.families,
      lovedNotes:
        typeof parsed.lovedNotes === 'string'
          ? parsed.lovedNotes
          : DEFAULT_PROFILE.lovedNotes,
      avoidedNotes:
        typeof parsed.avoidedNotes === 'string'
          ? parsed.avoidedNotes
          : DEFAULT_PROFILE.avoidedNotes,
      occasion:
        typeof parsed.occasion === 'string'
          ? parsed.occasion
          : DEFAULT_PROFILE.occasion,
      climate:
        typeof parsed.climate === 'string'
          ? parsed.climate
          : DEFAULT_PROFILE.climate,
      sillage:
        typeof parsed.sillage === 'string'
          ? parsed.sillage
          : DEFAULT_PROFILE.sillage,
      budget:
        typeof parsed.budget === 'string'
          ? LEGACY_BUDGET_MAP[parsed.budget] ?? parsed.budget
          : DEFAULT_PROFILE.budget,
      wardrobe: Array.isArray(parsed.wardrobe)
        ? parsed.wardrobe
        : DEFAULT_PROFILE.wardrobe,
      headacheSafeMode:
        typeof parsed.headacheSafeMode === 'boolean'
          ? parsed.headacheSafeMode
          : DEFAULT_PROFILE.headacheSafeMode,
      irritantTriggers: Array.isArray(parsed.irritantTriggers)
        ? parsed.irritantTriggers
        : DEFAULT_PROFILE.irritantTriggers,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('general');
  const [profile, setProfile] = useState<ScentProfile>(loadInitialProfile);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [deepThinking, setDeepThinking] = useState(true);

  const [inspectorQuery, setInspectorQuery] = useState('');
  const [analysis, setAnalysis] = useState<PerfumeAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const [recommendations, setRecommendations] =
    useState<RecommendationResponse | null>(null);
  const [isCurating, setIsCurating] = useState(false);
  const [recommendError, setRecommendError] = useState<string | null>(null);

  const [gentleRecommendations, setGentleRecommendations] =
    useState<RecommendationResponse | null>(null);
  const [isCuratingGentle, setIsCuratingGentle] = useState(false);
  const [gentleError, setGentleError] = useState<string | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [botanicalsImgFailed, setBotanicalsImgFailed] = useState(false);

  const inspectorInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [profile]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/') return;
      const target = event.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isEditable) return;
      event.preventDefault();
      setActiveTab('general');
      window.setTimeout(() => {
        inspectorInputRef.current?.focus();
      }, 60);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNavigateSection = useCallback((sectionId: string) => {
    window.setTimeout(() => {
      const el = document.getElementById(sectionId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, []);

  const handleProfileChange = useCallback((next: ScentProfile) => {
    setActivePresetId(null);
    setProfile(next);
  }, []);

  const handleApplyPreset = useCallback(
    (preset: PersonaPreset) => {
      setProfile(preset.profile);
      setActivePresetId(preset.id);
      setActiveTab(preset.targetTab);
      showToast(`Loaded "${preset.label}" Scent DNA preset`);
    },
    [showToast]
  );

  const handleAddToWardrobe = useCallback(
    (perfumeFullName: string) => {
      const cleaned = perfumeFullName.trim();
      if (!cleaned) return;
      setProfile((prev) => {
        if (
          prev.wardrobe.some(
            (item) => item.toLowerCase() === cleaned.toLowerCase()
          )
        ) {
          return prev;
        }
        return { ...prev, wardrobe: [...prev.wardrobe, cleaned] };
      });
      showToast(`Added "${cleaned}" to your wardrobe shelf`);
    },
    [showToast]
  );

  const [isDownloadingJson, setIsDownloadingJson] = useState(false);

  const handleDownloadProjectJson = useCallback(async () => {
    if (isDownloadingJson) return;
    setIsDownloadingJson(true);
    try {
      const response = await fetch('/api/export-project-json');
      if (!response.ok) {
        throw new Error('Could not generate project JSON download.');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'aurascent-ai-project.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast('Downloaded aurascent-ai-project.json');
    } catch {
      showToast('Unable to download project JSON right now');
    } finally {
      setIsDownloadingJson(false);
    }
  }, [isDownloadingJson, showToast]);

  const handleResetProfile = useCallback(() => {
    setActivePresetId(null);
    setProfile(DEFAULT_PROFILE);
    showToast('Scent DNA reset to default atelier profile');
  }, [showToast]);

  const handleFocusInspector = useCallback(() => {
    setActiveTab('general');
    window.setTimeout(() => {
      const inspectorEl = document.getElementById('inspector');
      inspectorEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => {
        inspectorInputRef.current?.focus();
      }, 220);
    }, 50);
  }, []);

  const handleCurateGeneral = useCallback(async () => {
    if (isCurating) return;
    setIsCurating(true);
    setRecommendError(null);

    try {
      const response = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, deepThinking }),
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          payload?.error ||
            `Recommendation request failed with status ${response.status}.`
        );
      }

      setRecommendations(payload as RecommendationResponse);
      const section = document.getElementById('recommendations');
      section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to reach the fragrance curation service.';
      setRecommendError(msg);
    } finally {
      setIsCurating(false);
    }
  }, [deepThinking, isCurating, profile]);

  const handleCurateGentle = useCallback(
    async (comfortFocus?: string) => {
      if (isCuratingGentle) return;
      setIsCuratingGentle(true);
      setGentleError(null);

      const gentleProfile: ScentProfile = {
        ...profile,
        headacheSafeMode: true,
        sillage:
          profile.sillage === 'Commanding Projection' ||
          profile.sillage === 'Confident Trail'
            ? 'Intimate Skin Scent'
            : profile.sillage,
        lovedNotes: comfortFocus
          ? `${profile.lovedNotes ? `${profile.lovedNotes}, ` : ''}${comfortFocus} style`
          : profile.lovedNotes,
        irritantTriggers:
          profile.irritantTriggers.length > 0
            ? profile.irritantTriggers
            : [
                'Sharp Ambroxan / Iso E Super',
                'Sharp Aldehydes',
                'Loud Projection Bombs',
              ],
      };

      try {
        const response = await fetch('/api/recommend', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profile: gentleProfile, deepThinking }),
        });

        const payload = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(
            payload?.error ||
              `Headache-free curation failed with status ${response.status}.`
          );
        }

        setGentleRecommendations(payload as RecommendationResponse);
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to reach the headache-free curation service.';
        setGentleError(msg);
      } finally {
        setIsCuratingGentle(false);
      }
    },
    [deepThinking, isCuratingGentle, profile]
  );

  const handlePrimaryCurate = useCallback(() => {
    if (activeTab === 'headache-free') {
      void handleCurateGentle();
    } else {
      void handleCurateGeneral();
    }
  }, [activeTab, handleCurateGeneral, handleCurateGentle]);

  const handleAnalyzePerfume = useCallback(
    async (overrideName?: string) => {
      const targetQuery = (overrideName ?? inspectorQuery).trim();
      if (!targetQuery || isAnalyzing) return;

      setIsAnalyzing(true);
      setAnalysisError(null);

      try {
        const response = await fetch('/api/analyze-perfume', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            perfumeQuery: targetQuery,
            profile,
            deepThinking,
          }),
        });

        const payload = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(
            payload?.error ||
              `Perfume analysis failed with status ${response.status}.`
          );
        }

        setAnalysis(payload as PerfumeAnalysis);
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to analyze this fragrance right now.';
        setAnalysisError(msg);
      } finally {
        setIsAnalyzing(false);
      }
    },
    [deepThinking, inspectorQuery, isAnalyzing, profile]
  );

  const handleInspectRecommendation = useCallback(
    (perfumeFullName: string) => {
      setActiveTab('general');
      setInspectorQuery(perfumeFullName);
      window.setTimeout(() => {
        const inspectorEl = document.getElementById('inspector');
        inspectorEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      void handleAnalyzePerfume(perfumeFullName);
    },
    [handleAnalyzePerfume]
  );

  return (
    <div id="top" className="apothecary-backdrop min-h-screen text-[#191620]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onNavigateSection={handleNavigateSection}
        onCurate={handlePrimaryCurate}
        isCurating={activeTab === 'headache-free' ? isCuratingGentle : isCurating}
      />

      <main className="mx-auto max-w-[1400px] px-5 pt-7 pb-20 sm:px-8 lg:pt-10">
        {/* Commanding Sunlit Split Editorial Hero */}
        <section
          aria-label="AuraScent AI overview"
          className="mb-9 grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-stretch"
        >
          <div className="flex flex-col justify-between lg:col-span-7 py-1">
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-bold text-[#D95D0E]">
                <span>Global Olfactory Atelier</span>
                <span aria-hidden="true" className="text-amber-400">
                  ·
                </span>
                <span className="font-semibold text-[#5C5468]">
                  Niche, Designer, Middle Eastern &amp; Headache-Free Formulations
                </span>
              </div>

              <h1 className="mt-3 font-editorial text-4xl font-bold tracking-tight text-[#191620] sm:text-5xl lg:text-[3.55rem] lg:leading-[1.06]">
                Your Signature Scent,{' '}
                <span className="italic font-semibold text-[#D95D0E]">
                  Decoded Globally
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#524B5C] sm:text-base">
                Analyze any perfume ever composed using live search grounding, or switch seamlessly between General Perfumes and Headache-Free &amp; Gentle recommendations priced in Indian Rupees.
              </p>

              {/* Primary & Secondary Actions */}
              <div className="mt-6 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={handlePrimaryCurate}
                  disabled={isCurating || isCuratingGentle}
                  className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#D94E08] via-[#EA6A12] to-[#D97706] px-6 text-sm font-bold tracking-wide text-white shadow-[0_12px_30px_rgba(234,88,12,0.3)] transition-all duration-150 hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap cursor-pointer"
                >
                  <span>Curate My Global Matches</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleFocusInspector}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-sky-300 bg-white px-5 text-sm font-bold text-[#1D4ED8] shadow-sm transition-colors hover:border-sky-400 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 whitespace-nowrap cursor-pointer"
                >
                  <Search className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                  <span>Inspect Any Perfume</span>
                </button>
              </div>
            </div>

            {/* One-Click Starter Persona Presets */}
            <div className="mt-7 border-t border-[#EADFD0] pt-5">
              <div className="text-xs font-semibold text-[#5C5468]">
                Quick-Start Taste Profiles — click to calibrate your Scent DNA instantly:
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {PERSONA_PRESETS.map((preset) => {
                  const isActive = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleApplyPreset(preset)}
                      className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer ${
                        isActive
                          ? preset.activeClass
                          : 'border-[#E6DDD0] bg-white text-[#3F384A] hover:border-amber-400 hover:bg-amber-50 hover:text-amber-950'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Framed Sunlit Haute Parfumerie Plate */}
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[260px] overflow-hidden rounded-2xl border border-amber-300/70 bg-amber-50 shadow-[0_22px_50px_rgba(217,119,6,0.14)]">
              {!heroImgFailed ? (
                <img
                  src={HERO_FLACONS_IMAGE}
                  alt="Sunlit crystal and golden amber perfume flacons on white travertine stone with fresh bergamot citrus and orange blossoms"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover object-center lg:h-full"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-100 via-orange-50 to-sky-100">
                  <span className="font-editorial text-3xl font-bold text-amber-900">
                    AuraScent Atelier
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#191620]/75 via-[#191620]/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-white/95">
                  <span className="font-bold text-amber-300">Live Web Grounding</span>
                  <span aria-hidden="true" className="text-white/50">
                    ·
                  </span>
                  <span>Verified Note Pyramids</span>
                  <span aria-hidden="true" className="text-white/50">
                    ·
                  </span>
                  <span>Headache-Safe Filtering</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Dedicated Workspace Tab Switcher: General Perfumes vs Headache-Free & Gentle */}
        <div
          id="workspace-tabs"
          className="mb-7 scroll-mt-24 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EADFD0] pb-4"
        >
          <div
            role="tablist"
            aria-label="Perfume discovery mode"
            className="inline-flex w-full sm:w-auto rounded-xl border border-[#E5DAC9] bg-white/90 p-1.5 shadow-sm"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'general'}
              onClick={() => setActiveTab('general')}
              className={`inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold transition-all duration-150 whitespace-nowrap cursor-pointer ${
                activeTab === 'general'
                  ? 'bg-gradient-to-r from-[#D94E08] to-[#EA6A12] text-white shadow-[0_6px_18px_rgba(234,88,12,0.24)]'
                  : 'text-[#5C5468] hover:bg-amber-50 hover:text-[#191620]'
              }`}
            >
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>General Perfumes</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'headache-free'}
              onClick={() => setActiveTab('headache-free')}
              className={`inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold transition-all duration-150 whitespace-nowrap cursor-pointer ${
                activeTab === 'headache-free'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-[0_6px_18px_rgba(5,150,105,0.24)]'
                  : 'text-[#5C5468] hover:bg-emerald-50 hover:text-emerald-950'
              }`}
            >
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Headache-Free &amp; Gentle</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs font-medium text-[#5C5468]">
              {activeTab === 'general'
                ? 'Full global catalog — niche, designer, Middle Eastern & indie extraits'
                : 'Sensitivity-first curation — smooth, low-irritant & migraine-safe blends'}
            </p>
            <button
              type="button"
              onClick={handleDownloadProjectJson}
              disabled={isDownloadingJson}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3.5 text-xs font-bold text-[#191620] shadow-xs transition-colors hover:border-amber-400 hover:bg-amber-50 hover:text-[#D95D0E] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#D95D0E]" aria-hidden="true" />
              <span>
                {isDownloadingJson ? 'Preparing JSON...' : 'Download Project JSON'}
              </span>
            </button>
          </div>
        </div>

        {/* Active Tab Panel */}
        {activeTab === 'general' ? (
          <div
            role="tabpanel"
            aria-label="General Perfumes Workspace"
            className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start"
          >
            {/* Left Column: User Scent DNA Builder */}
            <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
              <ScentDnaPanel
                profile={profile}
                onChangeProfile={handleProfileChange}
                onResetProfile={handleResetProfile}
                onCurate={handleCurateGeneral}
                isCurating={isCurating}
                deepThinking={deepThinking}
                onToggleDeepThinking={setDeepThinking}
              />
            </div>

            {/* Right Column: Intelligence & Results */}
            <div className="space-y-7 lg:col-span-7 xl:col-span-8">
              <PerfumeInspector
                query={inspectorQuery}
                onQueryChange={setInspectorQuery}
                onAnalyze={handleAnalyzePerfume}
                isAnalyzing={isAnalyzing}
                analysis={analysis}
                error={analysisError}
                wardrobe={profile.wardrobe}
                onAddToWardrobe={handleAddToWardrobe}
                inputRef={inspectorInputRef}
              />

              <CuratedMatches
                data={recommendations}
                isLoading={isCurating}
                error={recommendError}
                wardrobe={profile.wardrobe}
                headacheSafeMode={profile.headacheSafeMode}
                onAddToWardrobe={handleAddToWardrobe}
                onInspectRecommendation={handleInspectRecommendation}
                onCurate={handleCurateGeneral}
              />
            </div>
          </div>
        ) : (
          <div role="tabpanel" aria-label="Headache-Free and Gentle Perfumes Workspace">
            <HeadacheFreeTab
              profile={profile}
              onChangeProfile={handleProfileChange}
              data={gentleRecommendations}
              isLoading={isCuratingGentle}
              error={gentleError}
              onCurateGentle={handleCurateGentle}
              onAddToWardrobe={handleAddToWardrobe}
              onInspectPerfume={handleInspectRecommendation}
              onSwitchToGeneral={() => setActiveTab('general')}
            />
          </div>
        )}

        {/* Quiet Editorial Atelier Craft Note */}
        <section
          aria-label="Olfactory methodology"
          className="mt-16 border-t border-[#EADFD0] pt-12"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#EADFD0] bg-white shadow-[0_14px_34px_rgba(154,108,42,0.08)] aspect-[4/3]">
                {!botanicalsImgFailed ? (
                  <img
                    src={BOTANICALS_IMAGE}
                    alt="Sunlit luxury perfumery raw botanicals including Sicilian bergamot peel, fresh rosemary, golden amber resin, and purple iris on white marble"
                    referrerPolicy="no-referrer"
                    onError={() => setBotanicalsImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-50 to-emerald-50">
                    <span className="font-editorial text-xl font-bold text-amber-900">
                      Raw Olfactory Materials
                    </span>
                  </div>
                )}
              </div>
            </div>
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#191620]">
                Beyond Static Catalogs
              </h2>
              <p className="text-sm leading-relaxed text-[#524B5C] sm:text-base">
                Traditional perfume finders recycle a fixed list of bestselling releases. AuraScent AI queries live olfactory records on every inspection and curation—evaluating master perfumers, exact top-heart-base architecture, headache &amp; irritation sensitivity, and overlap with your existing shelf.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 border-t border-[#EADFD0] pt-5">
                <div>
                  <div className="font-editorial text-xl font-bold text-[#D95D0E]">
                    01. Live Grounding
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C5468]">
                    Verifies note pyramids, release years, and noses from real-world fragrance archives.
                  </p>
                </div>
                <div>
                  <div className="font-editorial text-xl font-bold text-[#059669]">
                    02. Sensitivity Care
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C5468]">
                    Flags sharp synthetics and loud projection so headache-prone noses find smooth matches.
                  </p>
                </div>
                <div>
                  <div className="font-editorial text-xl font-bold text-[#2563EB]">
                    03. Climate Calibration
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C5468]">
                    Weighs projection, resin density, and heat volatility against where you actually wear scent.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#EADFD0] bg-white/75 py-7">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-5 text-xs text-[#6E657A] sm:px-8">
          <span className="font-editorial text-base font-bold text-[#191620]">
            AuraScent AI
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <span>Sunlit Apothecary &amp; Global Fragrance Intelligence</span>
            <button
              type="button"
              onClick={handleDownloadProjectJson}
              disabled={isDownloadingJson}
              className="inline-flex items-center gap-1 font-semibold text-[#D95D0E] hover:underline underline-offset-4 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Project JSON</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Non-intrusive Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-amber-300 bg-[#191620] px-4 py-3 text-xs font-semibold text-amber-200 shadow-2xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
