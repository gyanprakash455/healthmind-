import type { NlpResult } from "@/lib/domain/types/emotion";

// ─── Lexicons (EN + HI + PA) ────────────────────────────────────
// Feature 12: loneliness, frustration, fear, isolation
// Feature 13: Hindi + Punjabi (Gurmukhi) dictionaries

const LEXICONS: Record<string, { words: string[]; weight: number; negative: boolean }> = {
  stress: {
    words: [
      "stressed", "stress", "anxious", "anxiety", "overwhelmed", "pressure", "tense", "worried", "nervous",
      "तनाव", "चिंता", "दबाव", "घबराहट", "बेचैनी",
      "ਤਣਾਅ", "ਚਿੰਤਾ", "ਦਬਾਅ", "ਘਬਰਾਹਟ",
    ],
    weight: -12,
    negative: true,
  },
  burnout: {
    words: [
      "burnout", "exhausted", "drained", "can't cope", "done", "depleted", "numb", "worn out",
      "थक गया", "थक गई", "टूट गया", "सहन नहीं", "बर्नआउट",
      "ਥੱਕ ਗਿਆ", "ਥੱਕ ਗਈ", "ਟੁੱਟ ਗਿਆ",
    ],
    weight: -18,
    negative: true,
  },
  hopelessness: {
    words: [
      "hopeless", "pointless", "no purpose", "worthless", "meaningless", "give up", "no point",
      "निराशा", "बेकार", "उम्मीद नहीं", "कोई मतलब नहीं",
      "ਨਿਰਾਸ਼ਾ", "ਬੇਕਾਰ", "ਉਮੀਦ ਨਹੀਂ",
    ],
    weight: -20,
    negative: true,
  },
  panic: {
    words: [
      "panic", "can't breathe", "heart racing", "losing control", "attack", "panic attack",
      "घबराहट", "सांस नहीं", "दिल तेज", "पैनिक",
      "ਘਬਰਾਹਟ", "ਸਾਹ ਨਹੀਂ",
    ],
    weight: -15,
    negative: true,
  },
  loneliness: {
    words: [
      "lonely", "alone", "isolated", "no friends", "nobody cares", "invisible", "abandoned", "left out",
      "disconnected", "unwanted", "excluded", "forgotten",
      "अकेला", "अकेली", "कोई नहीं", "अकेलापन",
      "ਇਕੱਲਾ", "ਇਕੱਲੀ", "ਕੋਈ ਨਹੀਂ",
    ],
    weight: -14,
    negative: true,
  },
  frustration: {
    words: [
      "frustrated", "angry", "furious", "irritated", "annoyed", "rage", "fed up", "sick of",
      "can't take it", "unfair", "resentful",
      "गुस्सा", "नाराज़", "चिढ़", "परेशान",
      "ਗੁੱਸਾ", "ਨਾਰਾਜ਼", "ਪਰੇਸ਼ਾਨ",
    ],
    weight: -10,
    negative: true,
  },
  fear: {
    words: [
      "scared", "afraid", "terrified", "fear", "frightened", "dread", "phobia", "horror",
      "डर", "भय", "डरा हुआ", "खौफ",
      "ਡਰ", "ਭੈਅ", "ਡਰਿਆ",
    ],
    weight: -13,
    negative: true,
  },
  isolation: {
    words: [
      "don't belong", "outsider", "misfit", "no one understands", "don't fit in", "alienated",
      "समझ नहीं आता", "बाहरी", "कोई समझता नहीं",
      "ਕੋਈ ਸਮਝਦਾ ਨਹੀਂ", "ਬਾਹਰੀ",
    ],
    weight: -16,
    negative: true,
  },
  motivation: {
    words: [
      "motivated", "determined", "focused", "driven", "goal", "productive", "inspired", "ambitious",
      "प्रेरित", "उत्साहित", "लक्ष्य", "हौसला",
      "ਪ੍ਰੇਰਿਤ", "ਉਤਸ਼ਾਹਿਤ", "ਟੀਚਾ",
    ],
    weight: 10,
    negative: false,
  },
  positive: {
    words: [
      "happy", "grateful", "calm", "peaceful", "hopeful", "confident", "strong",
      "good", "great", "amazing", "wonderful", "blessed", "loved", "supported", "joyful", "thriving",
      "खुश", "शांत", "आभारी", "उम्मीद", "मज़बूत", "अच्छा",
      "ਖੁਸ਼", "ਸ਼ਾਂਤ", "ਧੰਨਵਾਦੀ", "ਵਧੀਆ",
    ],
    weight: 8,
    negative: false,
  },
};

// ─── Feature 14: Enhanced crisis intent classifier ──────────────
const CRISIS_PATTERNS = [
  /kill myself/i, /suicide/i, /self harm/i, /hurt myself/i, /end my life/i,
  /want to die/i, /no reason to live/i, /better off dead/i, /overdose/i,
  /cut myself/i, /jump off/i, /hang myself/i, /slit my/i, /take all the pills/i,
  /planning to end/i, /final goodbye/i, /won't be here/i, /last letter/i,
  /आत्महत्या/i, /मरना चाहत/i, /खुद को मारना/i, /जीना नहीं/i, /मर जाऊं/i,
  /ਆਤਮਹੱਤਿਆ/i, /ਮਰਨਾ ਚਾਹੁੰਦਾ/i, /ਜੀਣਾ ਨਹੀਂ/i,
];

const CRISIS_SEVERITY: { pattern: RegExp; level: number }[] = [
  { pattern: /planning|method|final goodbye|last letter|won't be here/i, level: 100 },
  { pattern: /kill myself|hang myself|jump off|slit|overdose|take all the pills/i, level: 90 },
  { pattern: /suicide|self harm|cut myself|hurt myself/i, level: 75 },
  { pattern: /want to die|end my life|no reason to live|better off dead/i, level: 60 },
];

function normalize(text: string): string {
  // Support Devanagari (0900-097F) + Gurmukhi (0A00-0A7F)
  return text.toLowerCase().replace(/[^\w\s\u0900-\u097F\u0A00-\u0A7F]/g, " ");
}

function tokenize(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

export function analyzeText(text: string): NlpResult {
  const normalized = normalize(text);
  const tokens = tokenize(normalized);

  // Build ngrams for multi-word matching
  const ngrams = new Set<string>();
  tokens.forEach(t => ngrams.add(t));
  for (let i = 0; i < tokens.length - 1; i++) ngrams.add(`${tokens[i]} ${tokens[i + 1]}`);
  for (let i = 0; i < tokens.length - 2; i++) ngrams.add(`${tokens[i]} ${tokens[i + 1]} ${tokens[i + 2]}`);

  let sentimentScore = 50;
  const flags: string[] = [];
  const keywords: string[] = [];

  for (const [category, lexicon] of Object.entries(LEXICONS)) {
    for (const word of lexicon.words) {
      if (normalized.includes(word.toLowerCase())) {
        sentimentScore += lexicon.weight;
        keywords.push(word);
        if (lexicon.negative) flags.push(category);
        break;
      }
    }
  }

  sentimentScore = Math.max(0, Math.min(100, sentimentScore));

  // Crisis detection with severity
  const crisis = CRISIS_PATTERNS.some(p => p.test(text));
  let crisisSeverity = 0;
  if (crisis) {
    flags.push("crisis");
    sentimentScore = Math.min(sentimentScore, 10);
    for (const { pattern, level } of CRISIS_SEVERITY) {
      if (pattern.test(text)) { crisisSeverity = Math.max(crisisSeverity, level); }
    }
    if (!crisisSeverity) crisisSeverity = 50;
  }

  return {
    sentiment: sentimentScore,
    flags: [...new Set(flags)],
    crisis,
    crisisSeverity,
    keywords: [...new Set(keywords)].slice(0, 10),
  };
}

// ─── Feature 11: Journal-specific NLP analysis ──────────────────
export interface JournalAnalysis extends NlpResult {
  wordCount: number;
  emotionalDepth: number;
  themes: string[];
}

export function analyzeJournal(text: string): JournalAnalysis {
  const base = analyzeText(text);
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // Emotional depth: longer entries with more emotional keywords = deeper
  const emotionalDepth = Math.min(100, Math.round(
    (base.keywords.length * 15) + (Math.min(wordCount, 200) / 4) + (base.flags.length * 10)
  ));

  // Extract themes from flags
  const themes = [...base.flags].filter(f => f !== "crisis");
  if (base.sentiment > 65) themes.push("positive_outlook");
  if (wordCount > 150) themes.push("reflective");
  if (base.keywords.some(k => ["goal", "motivated", "focused", "determined"].includes(k))) themes.push("goal_oriented");

  return { ...base, wordCount, emotionalDepth, themes: [...new Set(themes)] };
}
