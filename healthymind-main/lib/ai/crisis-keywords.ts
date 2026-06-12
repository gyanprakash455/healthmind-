/**
 * Crisis keyword detection — EN + HI
 * Feature 29: Expanded with Hindi Devanagari terms
 */

const EN_CRISIS_KEYWORDS = [
  // Suicidal ideation
  "kill myself", "end my life", "want to die", "don't want to live",
  "suicide", "suicidal", "hang myself", "overdose", "self harm",
  "hurt myself", "cut myself", "no reason to live", "better off dead",
  "end it all", "take my life", "give up on life", "can't go on",
  "not worth living", "ending it", "goodbye forever",
  // Crisis
  "crisis", "emergency", "help me now", "in danger", "unsafe",
  "panic attack", "can't breathe", "about to pass out", "losing control",
  "please help", "nobody cares", "completely alone", "no way out",
];

const HI_CRISIS_KEYWORDS = [
  // Hindi: suicidal ideation
  "खुद को मारना", "जिंदगी खत्म करना", "मरना चाहता", "मरना चाहती",
  "आत्महत्या", "जीना नहीं चाहता", "जीना नहीं चाहती",
  "जिंदगी से थक गया", "जिंदगी से थक गई", "सब छोड़ दूंगा",
  "खत्म कर लूंगा", "खत्म कर लूंगी", "नहीं जीना",
  "दर्द सहन नहीं होता", "अब नहीं रहना", "मुझे बचाओ",
  "कोई नहीं है", "अकेला हूं", "अकेली हूं",
  // Crisis/panic
  "मदद करो", "बचाओ", "डर लग रहा है", "सांस नहीं आ रही",
  "कुछ भी अच्छा नहीं लगता", "उम्मीद नहीं है",
];

const ALL_KEYWORDS = [...EN_CRISIS_KEYWORDS, ...HI_CRISIS_KEYWORDS];

/**
 * Returns true if text contains any crisis keyword (case-insensitive for EN,
 * direct match for HI Devanagari).
 */
export function detectCrisis(text: string): boolean {
  const lower = text.toLowerCase();
  return ALL_KEYWORDS.some(kw => lower.includes(kw.toLowerCase()));
}

/** Check if text appears to be Hindi (contains Devanagari characters) */
export function isHindi(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}
