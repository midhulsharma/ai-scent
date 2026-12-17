import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { GenerateContentResponse, Schema } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';

async function generateStructuredGrounded(
  ai: GoogleGenAI,
  params: {
    prompt: string;
    systemInstruction: string;
    responseSchema: Schema;
    deepThinking: boolean;
  }
): Promise<GenerateContentResponse> {
  const thinkingLevel = params.deepThinking ? ThinkingLevel.HIGH : ThinkingLevel.LOW;

  try {
    return await generateWithRetry(() =>
      ai.models.generateContent({
        model: PRIMARY_MODEL,
        contents: params.prompt,
        config: {
          systemInstruction: params.systemInstruction,
          tools: [{ googleSearch: {} }],
          thinkingConfig: { thinkingLevel },
          responseMimeType: 'application/json',
          responseSchema: params.responseSchema,
        },
      })
    );
  } catch (primaryError: unknown) {
    const errObj = primaryError as { status?: number; code?: number; message?: string };
    const status = errObj?.status ?? errObj?.code;
    const msg = errObj?.message || '';
    const shouldFallback =
      status === 429 ||
      status === 404 ||
      /RESOURCE_EXHAUSTED|quota|NOT_FOUND/i.test(msg);

    if (!shouldFallback) {
      throw primaryError;
    }

    console.warn(
      `[AuraScent AI] ${PRIMARY_MODEL} unavailable (${status ?? 'unknown'}), falling back to ${FALLBACK_MODEL}.`
    );

    return await generateWithRetry(() =>
      ai.models.generateContent({
        model: FALLBACK_MODEL,
        contents: params.prompt,
        config: {
          systemInstruction: params.systemInstruction,
          tools: [{ googleSearch: {} }],
          thinkingConfig: { thinkingLevel },
          responseMimeType: 'application/json',
          responseSchema: params.responseSchema,
        },
      })
    );
  }
}

interface IncomingProfile {
  families?: string[];
  lovedNotes?: string;
  avoidedNotes?: string;
  occasion?: string;
  climate?: string;
  sillage?: string;
  budget?: string;
  wardrobe?: string[];
  headacheSafeMode?: boolean;
  irritantTriggers?: string[];
}

interface GroundingSource {
  title: string;
  uri: string;
}

function createGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Please check your API key in Settings > Secrets.'
    ) as Error & { status?: number };
    err.status = 500;
    throw err;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeString(value: unknown, maxLen = 400): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeStringArray(value: unknown, maxItems = 40, maxLen = 120): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => sanitizeString(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function normalizeProfile(raw: IncomingProfile | undefined) {
  return {
    families: sanitizeStringArray(raw?.families, 8, 60),
    lovedNotes: sanitizeString(raw?.lovedNotes, 300),
    avoidedNotes: sanitizeString(raw?.avoidedNotes, 300),
    occasion: sanitizeString(raw?.occasion, 80) || 'Everyday Signature',
    climate: sanitizeString(raw?.climate, 80) || 'Four Seasons / Temperate',
    sillage: sanitizeString(raw?.sillage, 80) || 'Moderate & Refined',
    budget: sanitizeString(raw?.budget, 80) || 'Unrestricted Global',
    wardrobe: sanitizeStringArray(raw?.wardrobe, 40, 120),
    headacheSafeMode: Boolean(raw?.headacheSafeMode),
    irritantTriggers: sanitizeStringArray(raw?.irritantTriggers, 10, 80),
  };
}

function extractGroundingSources(response: GenerateContentResponse): GroundingSource[] {
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks)) return [];

  const seen = new Set<string>();
  const sources: GroundingSource[] = [];

  for (const chunk of chunks) {
    const uri = chunk?.web?.uri;
    const title = chunk?.web?.title;
    if (
      typeof uri === 'string' &&
      (uri.startsWith('https://') || uri.startsWith('http://')) &&
      !seen.has(uri)
    ) {
      seen.add(uri);
      sources.push({
        uri,
        title:
          typeof title === 'string' && title.trim()
            ? title.trim()
            : new URL(uri).hostname.replace(/^www\./, ''),
      });
    }
    if (sources.length >= 8) break;
  }

  return sources;
}

function parseJsonPayload<T>(rawText: string | undefined): T {
  if (!rawText || !rawText.trim()) {
    throw new Error('The fragrance model returned an empty response. Please try again.');
  }

  let cleaned = rawText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as T;
    }
    throw new Error('Unable to parse structured fragrance intelligence. Please retry.');
  }
}

async function generateWithRetry(
  fn: () => Promise<GenerateContentResponse>,
  retries = 2
): Promise<GenerateContentResponse> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      lastError = error;
      const errObj = error as { status?: number; code?: number; message?: string };
      const status = errObj?.status ?? errObj?.code;
      const isTransient =
        status === 500 ||
        status === 502 ||
        status === 503 ||
        status === 504 ||
        (typeof errObj?.message === 'string' &&
          /UNAVAILABLE|DEADLINE_EXCEEDED|ECONNRESET|ETIMEDOUT/i.test(errObj.message));

      if (!isTransient || attempt === retries) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 700 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; code?: number; message?: string };
  const rawMessage = errObj?.message || 'Unexpected error contacting fragrance intelligence.';
  const status = errObj?.status ?? errObj?.code;

  if (
    status === 403 ||
    /PERMISSION_DENIED|API_KEY_INVALID|API key not valid/i.test(rawMessage)
  ) {
    return {
      status: 403,
      message:
        'Your Gemini API key could not be authorized. Please verify your key in the Settings > Secrets panel.',
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(rawMessage)) {
    return {
      status: 429,
      message:
        'API rate limit or quota reached. Please wait a moment and try again, or verify billing in Settings > Secrets.',
    };
  }
  if (status === 400) {
    return {
      status: 400,
      message: `Request could not be processed: ${rawMessage}`,
    };
  }
  return {
    status: typeof status === 'number' && status >= 400 && status < 600 ? status : 502,
    message: rawMessage,
  };
}

const pyramidSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    top: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Top / opening notes verified from real-world perfumery sources.',
    },
    heart: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Heart / middle notes verified from real-world perfumery sources.',
    },
    base: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Base / drydown notes verified from real-world perfumery sources.',
    },
  },
  required: ['top', 'heart', 'base'],
};

const recommendationResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    olfactoryDiagnosis: {
      type: Type.STRING,
      description:
        'A concise, insightful 2-3 sentence editorial analysis of the user Scent DNA, preferences, and current shelf balance.',
    },
    wardrobeGaps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2 to 4 concise wardrobe gap phrases detected from the user shelf and context.',
    },
    curationStrategy: {
      type: Type.STRING,
      description:
        'A crisp 1-2 sentence explanation of how the 4 selected fragrances complement the shelf without redundancy.',
    },
    recommendations: {
      type: Type.ARRAY,
      description: 'Exactly 4 tailored real-world global perfume recommendations.',
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: 'Official perfume name.' },
          brand: { type: Type.STRING, description: 'Perfume house / brand name.' },
          perfumer: {
            type: Type.STRING,
            description: 'Master perfumer / nose name, or "House Perfumer" if undisclosed.',
          },
          releaseYear: { type: Type.STRING, description: 'Four-digit release year.' },
          concentration: {
            type: Type.STRING,
            description: 'e.g. Eau de Parfum, Extrait de Parfum, Eau de Toilette, Attar.',
          },
          category: {
            type: Type.STRING,
            description: 'Primary olfactory classification, e.g. Woody Spicy, Amber Floral.',
          },
          originTier: {
            type: Type.STRING,
            description: 'House tier such as Niche, Designer, Middle Eastern, Indie, or Haute Parfumerie.',
          },
          matchScore: {
            type: Type.INTEGER,
            description: 'Compatibility percentage from 0 to 100 based on Scent DNA and constraints.',
          },
          priceTier: {
            type: Type.STRING,
            description:
              'Approximate market price range in Indian Rupees (INR), e.g. "₹11,500 – ₹14,500" or "₹22,000 – ₹27,000".',
          },
          longevity: {
            type: Type.STRING,
            description: 'Realistic skin longevity, e.g. "8–10 hours".',
          },
          sillage: {
            type: Type.STRING,
            description: 'Projection/sillage rating, e.g. "Moderate to Strong".',
          },
          idealSeason: {
            type: Type.STRING,
            description: 'Best seasons, e.g. "Autumn / Winter" or "All-Season".',
          },
          wardrobeRole: {
            type: Type.STRING,
            description: 'Concise 3-5 word role filled in the user wardrobe, e.g. "Elevated Evening Resin".',
          },
          whyItFits: {
            type: Type.STRING,
            description:
              'Personalized 2-3 sentence rationale referencing specific loved notes, climate, occasion, and how it avoids duplicating owned fragrances.',
          },
          comfortRating: {
            type: Type.STRING,
            description:
              'Concise comfort & tolerance label, e.g. "Ultra-Gentle · Skin-Close", "Low-Irritant · Airy", or "Balanced Diffusion".',
          },
          headacheSafetyNote: {
            type: Type.STRING,
            description:
              '1-2 concise sentences explaining why this blend is gentle, non-screechy, and low-irritation for sensitive noses (or noting wear tips if stronger).',
          },
          mainAccords: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Top 4-5 dominant accords in descending strength.',
          },
          pyramid: pyramidSchema,
        },
        required: [
          'name',
          'brand',
          'perfumer',
          'releaseYear',
          'concentration',
          'category',
          'originTier',
          'matchScore',
          'priceTier',
          'longevity',
          'sillage',
          'idealSeason',
          'wardrobeRole',
          'whyItFits',
          'comfortRating',
          'headacheSafetyNote',
          'mainAccords',
          'pyramid',
        ],
      },
    },
  },
  required: ['olfactoryDiagnosis', 'wardrobeGaps', 'curationStrategy', 'recommendations'],
};

const analyzePerfumeSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: 'Verified full fragrance name.' },
    brand: { type: Type.STRING, description: 'Verified fragrance house / brand.' },
    perfumer: {
      type: Type.STRING,
      description: 'Perfumer / nose name, or "House Perfumer" if undisclosed.',
    },
    releaseYear: { type: Type.STRING, description: 'Four-digit release year.' },
    concentration: {
      type: Type.STRING,
      description: 'Concentration (e.g., Eau de Parfum, Extrait de Parfum, Parfum, EDT).',
    },
    category: {
      type: Type.STRING,
      description: 'Olfactory family classification (e.g., Amber Woody, Citrus Aromatic).',
    },
    compatibilityScore: {
      type: Type.INTEGER,
      description: 'Score from 0 to 100 evaluating fit against the user Scent DNA, climate, and dislikes.',
    },
    verdict: {
      type: Type.STRING,
      enum: ['Signature Worthy', 'Safe Blind Buy', 'Sample First', 'Clash Alert'],
      description: 'Verdict badge strictly chosen from the four allowed values.',
    },
    verdictHeadline: {
      type: Type.STRING,
      description: 'One-sentence crisp summary of the verdict.',
    },
    mainAccords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Top 5-7 verified main accords ordered from strongest to subtlest.',
    },
    pyramid: pyramidSchema,
    performance: {
      type: Type.OBJECT,
      properties: {
        longevity: { type: Type.STRING, description: 'Estimated wear time, e.g. "9–11 hours".' },
        sillage: { type: Type.STRING, description: 'Projection / trail, e.g. "Strong arm-length".' },
        idealSeason: { type: Type.STRING, description: 'Best seasons and climates.' },
        priceTier: {
          type: Type.STRING,
          description: 'Typical retail range in Indian Rupees (INR), e.g. "₹18,000 – ₹24,000".',
        },
      },
      required: ['longevity', 'sillage', 'idealSeason', 'priceTier'],
    },
    tailoredVerdict: {
      type: Type.STRING,
      description:
        'Detailed 3-4 sentence personalized critique referencing the user Scent DNA, loved/avoided notes, climate, occasion, and projection preference.',
    },
    wardrobeOverlap: {
      type: Type.STRING,
      description:
        '1-2 sentence assessment of whether this fragrance overlaps with or complements the user current wardrobe shelf.',
    },
    matchedNotes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Specific notes or accords in this perfume that align with the user Scent DNA or loved notes.',
    },
    clashingNotes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Specific notes, accords, or traits (e.g. climate/sillage mismatch) that clash with user dislikes or constraints. Empty array if none.',
    },
    sensitivityAssessment: {
      type: Type.OBJECT,
      properties: {
        headacheRisk: {
          type: Type.STRING,
          enum: ['Low', 'Moderate', 'High'],
          description: 'Estimated likelihood of triggering headaches or sensory irritation for sensitive noses.',
        },
        summary: {
          type: Type.STRING,
          description:
            '1-2 sentences evaluating sharpness, synthetic aromachemical intensity, projection load, and overall nose comfort.',
        },
        potentialTriggers: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            'Specific notes or traits that could irritate sensitive wearers (e.g. "Heavy ambroxan", "Dense ethyl maltol sweetness"). Empty array if very gentle.',
        },
        gentlerAlternative: {
          type: Type.STRING,
          description:
            'A real, verified gentler / headache-safe perfume (Brand + Name) with a similar aesthetic if headacheRisk is Moderate or High, or empty string if already ultra-gentle.',
        },
      },
      required: ['headacheRisk', 'summary', 'potentialTriggers', 'gentlerAlternative'],
    },
  },
  required: [
    'name',
    'brand',
    'perfumer',
    'releaseYear',
    'concentration',
    'category',
    'compatibilityScore',
    'verdict',
    'verdictHeadline',
    'mainAccords',
    'pyramid',
    'performance',
    'tailoredVerdict',
    'wardrobeOverlap',
    'matchedNotes',
    'clashingNotes',
    'sensitivityAssessment',
  ],
};

function buildProfilePromptBlock(profile: ReturnType<typeof normalizeProfile>): string {
  return [
    `Preferred Scent Families: ${profile.families.length ? profile.families.join(', ') : 'Open to expert exploration'}`,
    `Loved Notes: ${profile.lovedNotes || 'None explicitly specified'}`,
    `Notes to Avoid (Hard Dislikes): ${profile.avoidedNotes || 'None specified'}`,
    `Primary Occasion: ${profile.occasion}`,
    `Climate & Environment: ${profile.climate}`,
    `Preferred Projection / Sillage: ${profile.sillage}`,
    `Budget Tier: ${profile.budget}`,
    `Headache-Free & Sensitivity-Safe Mode: ${
      profile.headacheSafeMode
        ? 'ENABLED — User finds typical perfumes irritating or headache-inducing; strictly prioritize ultra-gentle, low-irritant, airy, non-screechy, smooth formulations.'
        : 'Standard'
    }`,
    `Specific Headache / Irritation Triggers to Exclude: ${
      profile.irritantTriggers.length ? profile.irritantTriggers.join(', ') : 'None specified'
    }`,
    `Current Wardrobe / Owned Shelf (DO NOT duplicate these): ${
      profile.wardrobe.length ? profile.wardrobe.join('; ') : 'Currently empty shelf'
    }`,
  ].join('\n');
}

const app = express();
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'AuraScent AI' });
});

app.get('/api/export-project-json', (_req, res) => {
  try {
    const ignoreDirs = new Set(['node_modules', 'dist', '.git', '.aistudio']);
    const ignoreFiles = new Set([
      'package-lock.json',
      'bun.lock',
      'yarn.lock',
      'pnpm-lock.yaml',
      'project-files.json',
      'server.js',
    ]);
    const files: Record<
      string,
      { path: string; extension: string; content: string }
    > = {};

    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (ignoreDirs.has(entry.name)) continue;
        const fullPath = path.join(dir, entry.name);
        const relPath = path.relative(__dirname, fullPath);
        if (entry.isDirectory()) {
          walk(fullPath);
        } else {
          if (ignoreFiles.has(entry.name)) continue;
          if (entry.name.startsWith('.env') && entry.name !== '.env.example') {
            continue;
          }
          if (/\.(jpg|jpeg|png|gif|webp|ico|woff2?|ttf|eot|pdf|zip)$/i.test(entry.name)) {
            continue;
          }
          const ext = path.extname(entry.name);
          files[relPath] = {
            path: `/${relPath}`,
            extension: ext || entry.name,
            content: fs.readFileSync(fullPath, 'utf8'),
          };
        }
      }
    };

    walk(__dirname);

    const payload = {
      project: 'AuraScent AI',
      exportedAt: new Date().toISOString(),
      fileCount: Object.keys(files).length,
      files,
    };

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="aurascent-ai-project.json"'
    );
    res.send(JSON.stringify(payload, null, 2));
  } catch (error) {
    console.error('[/api/export-project-json] error:', error);
    res.status(500).json({ error: 'Failed to export project files as JSON.' });
  }
});

app.post('/api/recommend', async (req, res) => {
  try {
    const profile = normalizeProfile(req.body?.profile);
    const deepThinking = req.body?.deepThinking !== false;
    const ai = createGenAIClient();

    const prompt = `You are a master fragrance sommelier and global olfactory archivist. Use Google Search to verify real-world perfume details (perfumer, release year, official note pyramid, main accords, longevity, sillage, and retail pricing) before responding.

USER SCENT DNA & CONTEXT:
${buildProfilePromptBlock(profile)}

CURATION RULES:
1. Search globally across designer, niche, Middle Eastern, artisanal, and indie houses—never restrict yourself to only over-cited mainstream clichés unless truly optimal.
2. NEVER recommend any fragrance already listed in the user's Current Wardrobe / Owned Shelf, nor an obvious clone or redundant flanker of what they already own.
3. Respect the user's Budget Tier, Climate, Occasion, Sillage preference, and strictly avoid their "Notes to Avoid".
4. Identify genuine olfactory wardrobe gaps and return EXACTLY 4 distinct, real-world perfumes that exist on the market today, each serving a clear complementary role.
5. Every note pyramid, release year, perfumer, and accord list must be factually grounded via Google Search.
6. Ensure matchScore (0-100) is honestly calibrated and realistic, differentiating top fits (e.g. 94%) from bold exploratory fits (e.g. 84%).
7. Express ALL retail prices and priceTier fields exclusively in Indian Rupees using the ₹ symbol (e.g. "₹12,000 – ₹15,500"), never in US dollars ($).
8. HEADACHE & SENSITIVITY CARE: ${
      profile.headacheSafeMode
        ? 'Headache-Free Mode is ON. Strictly recommend gentle, well-rounded, low-irritant, migraine-friendly perfumes (such as clean skin scents, airy tea/citrus blends, alcohol-free perfume oils, water-based/hypoallergenic-friendly formulations, or soft natural woods/musks). Strictly AVOID screechy ambroxan/Iso E Super bombs, sharp aldehydes, cloying ethyl maltol gourmands, nuclear projection monsters, and every listed Irritant Trigger. Explain clearly in headacheSafetyNote why each pick will not overwhelm or trigger headaches.'
        : 'For every recommendation, include an honest comfortRating and concise headacheSafetyNote describing its smoothness and wearability for sensitive noses.'
    }`;

    const response = await generateStructuredGrounded(ai, {
      prompt,
      systemInstruction:
        'You are AuraScent AI, an authoritative global fragrance curator. Always verify real perfume data via Google Search grounding and return strictly valid JSON conforming to the provided schema.',
      responseSchema: recommendationResponseSchema,
      deepThinking,
    });

    const parsed = parseJsonPayload<Record<string, unknown>>(response.text);
    const groundingSources = extractGroundingSources(response);

    res.json({
      ...parsed,
      groundingSources,
    });
  } catch (error) {
    console.error('[/api/recommend] error:', error);
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/analyze-perfume', async (req, res) => {
  try {
    const perfumeQuery = sanitizeString(req.body?.perfumeQuery, 180);
    if (!perfumeQuery || perfumeQuery.length < 2) {
      res.status(400).json({ error: 'Please enter a fragrance name to analyze.' });
      return;
    }

    const profile = normalizeProfile(req.body?.profile);
    const deepThinking = req.body?.deepThinking !== false;
    const ai = createGenAIClient();

    const prompt = `You are a master perfumer and forensic fragrance analyst. Use Google Search to look up real-time, factual olfactory data for the following fragrance anywhere in the world (niche, designer, Middle Eastern, indie, vintage, or newly released):

FRAGRANCE TO INSPECT: "${perfumeQuery}"

EVALUATE FIT AGAINST THIS USER SCENT DNA:
${buildProfilePromptBlock(profile)}

ANALYSIS REQUIREMENTS:
1. Use Google Search to confirm the exact fragrance identity (house, full name, perfumer/nose, release year, concentration, main accords, and verified Top / Heart / Base notes, plus realistic community-reported longevity, sillage, ideal seasons, and retail price tier).
2. Score compatibilityScore (0-100) rigorously against the user's Scent Families, Loved Notes, Notes to Avoid (penalize heavily if an avoided note is prominent!), Climate suitability, Occasion, Sillage preference, Budget Tier, and redundancy with their Current Wardrobe.
3. Choose verdict strictly from:
   - "Signature Worthy" (typically 88–100, strong alignment across notes, climate, and occasion)
   - "Safe Blind Buy" (typically 76–87, harmonious and wearable with low clash risk)
   - "Sample First" (typically 55–75, intriguing or polarizing elements, budget/climate caveats, or partial shelf overlap)
   - "Clash Alert" (typically 0–54, contains avoided notes, clashes with climate/sillage, or duplicates an owned bottle)
4. In tailoredVerdict and wardrobeOverlap, speak directly and concretely to the user's specific profile and owned bottles.
5. Express ALL retail prices and priceTier fields exclusively in Indian Rupees using the ₹ symbol (e.g. "₹18,500 – ₹24,000"), never in US dollars ($).
6. Evaluate sensitivityAssessment carefully: check real community feedback for headache/migraine complaints, sharp synthetic aromachemicals, screechy ambroxan, heavy indolic florals, or overpowering projection. If headacheRisk is "Moderate" or "High" (or if Headache-Free Mode is enabled and this perfume could irritate), ALWAYS suggest a real, verified gentlerAlternative perfume (Brand + Name) that delivers a similar mood without causing headaches.`;

    const response = await generateStructuredGrounded(ai, {
      prompt,
      systemInstruction:
        'You are AuraScent AI, a precision global perfume inspector. Always ground olfactory note pyramids and metadata via Google Search and return strictly valid JSON matching the schema.',
      responseSchema: analyzePerfumeSchema,
      deepThinking,
    });

    const parsed = parseJsonPayload<Record<string, unknown>>(response.text);
    const groundingSources = extractGroundingSources(response);

    res.json({
      ...parsed,
      groundingSources,
    });
  } catch (error) {
    console.error('[/api/analyze-perfume] error:', error);
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

async function startServer() {
  const isCompiledEntry = path.basename(__filename) === 'server.js';
  const isProd = process.env.NODE_ENV === 'production' || isCompiledEntry;

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(
        express.static(distDir, {
          index: false,
          maxAge: '1d',
        })
      );
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    } else {
      console.warn(
        '[AuraScent AI] dist/ directory not found. Run "npm run build" before starting in production.'
      );
    }
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`AuraScent AI server listening on http://0.0.0.0:${PORT}`);
  });

  const shutdown = (signal: string) => {
    console.log(`[AuraScent AI] Received ${signal}, shutting down gracefully...`);
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 5000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('Failed to start AuraScent AI server:', err);
  process.exit(1);
});
