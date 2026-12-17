export type ScentFamily =
  | 'Woody & Resinous'
  | 'Fresh & Citrus'
  | 'Amber & Spicy'
  | 'Gourmand & Vanilla'
  | 'Aromatic & Fougère'
  | 'Floral & Iris'
  | 'Leather & Smoky'
  | 'Aquatic & Marine';

export const SCENT_FAMILIES: ScentFamily[] = [
  'Woody & Resinous',
  'Fresh & Citrus',
  'Amber & Spicy',
  'Gourmand & Vanilla',
  'Aromatic & Fougère',
  'Floral & Iris',
  'Leather & Smoky',
  'Aquatic & Marine',
];

export const OCCASION_OPTIONS = [
  'Everyday Signature',
  'Evening & Black Tie',
  'Office & Close Quarters',
  'Intimate Date Night',
  'Weekend & Casual',
  'Creative & Statement',
] as const;

export const CLIMATE_OPTIONS = [
  'Four Seasons / Temperate',
  'Hot & Humid',
  'Dry Heat / Arid',
  'Cool Autumn & Winter',
  'Coastal & Breezy',
] as const;

export const SILLAGE_OPTIONS = [
  'Intimate Skin Scent',
  'Moderate & Refined',
  'Confident Trail',
  'Commanding Projection',
] as const;

export const BUDGET_OPTIONS = [
  'Accessible (Under ₹6,500)',
  'Designer (₹6,500 – ₹15,000)',
  'Niche Atelier (₹15,000 – ₹28,000)',
  'Haute Parfumerie (₹28,000+)',
  'Unrestricted Global',
] as const;

export const IRRITANT_TRIGGERS = [
  'Sharp Ambroxan / Iso E Super',
  'Heavy White Florals',
  'Cloying Sweet Gourmands',
  'Sharp Aldehydes',
  'Dense Smoke / Synthetic Oud',
  'Loud Projection Bombs',
] as const;

export interface ScentProfile {
  families: ScentFamily[];
  lovedNotes: string;
  avoidedNotes: string;
  occasion: string;
  climate: string;
  sillage: string;
  budget: string;
  wardrobe: string[];
  headacheSafeMode: boolean;
  irritantTriggers: string[];
}

export interface OlfactoryPyramid {
  top: string[];
  heart: string[];
  base: string[];
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export type VerdictType =
  | 'Signature Worthy'
  | 'Safe Blind Buy'
  | 'Sample First'
  | 'Clash Alert';

export type HeadacheRiskLevel = 'Low' | 'Moderate' | 'High';

export interface SensitivityAssessment {
  headacheRisk: HeadacheRiskLevel;
  summary: string;
  potentialTriggers: string[];
  gentlerAlternative?: string;
}

export interface PerfumeAnalysis {
  name: string;
  brand: string;
  perfumer: string;
  releaseYear: string;
  concentration: string;
  category: string;
  compatibilityScore: number;
  verdict: VerdictType;
  verdictHeadline: string;
  mainAccords: string[];
  pyramid: OlfactoryPyramid;
  performance: {
    longevity: string;
    sillage: string;
    idealSeason: string;
    priceTier: string;
  };
  tailoredVerdict: string;
  wardrobeOverlap: string;
  matchedNotes: string[];
  clashingNotes: string[];
  sensitivityAssessment: SensitivityAssessment;
  groundingSources: GroundingSource[];
}

export interface PerfumeRecommendation {
  name: string;
  brand: string;
  perfumer: string;
  releaseYear: string;
  concentration: string;
  category: string;
  originTier: string;
  matchScore: number;
  priceTier: string;
  longevity: string;
  sillage: string;
  idealSeason: string;
  wardrobeRole: string;
  whyItFits: string;
  comfortRating: string;
  headacheSafetyNote: string;
  mainAccords: string[];
  pyramid: OlfactoryPyramid;
}

export interface RecommendationResponse {
  olfactoryDiagnosis: string;
  wardrobeGaps: string[];
  curationStrategy: string;
  recommendations: PerfumeRecommendation[];
  groundingSources: GroundingSource[];
}
