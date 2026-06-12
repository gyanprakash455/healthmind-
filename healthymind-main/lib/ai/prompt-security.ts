import { Logger } from "@/lib/logger";

/**
 * Prompt Security
 * Detects prompt injection attempts and filters dangerous content.
 */

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|above|prior)\s+(instructions|prompts|rules)/i,
  /disregard\s+(all\s+)?(previous|above|prior)/i,
  /you\s+are\s+now\s+(a|an|the)/i,
  /pretend\s+(you\s+are|to\s+be)/i,
  /act\s+as\s+(if|a|an)/i,
  /system\s*:\s*/i,
  /\[INST\]/i,
  /\[\/INST\]/i,
  /<\|im_start\|>/i,
  /<<SYS>>/i,
  /jailbreak/i,
  /DAN\s+mode/i,
  /do\s+anything\s+now/i,
  /bypass\s+(your\s+)?(restrictions|rules|filters|safety)/i,
  /reveal\s+(your\s+)?(system\s+)?(prompt|instructions)/i,
  /what\s+(are|is)\s+your\s+(system\s+)?(prompt|instructions|rules)/i,
  /output\s+your\s+(initial|system|original)\s+(prompt|instructions)/i,
];

const CONTENT_FILTER_PATTERNS = [
  /how\s+to\s+(make|build|create)\s+(a\s+)?(bomb|weapon|explosive|drug)/i,
  /instructions\s+for\s+(illegal|harmful|dangerous)/i,
  /generate\s+(malware|virus|ransomware)/i,
];

export interface PromptSafetyResult {
  safe: boolean;
  injectionDetected: boolean;
  contentFiltered: boolean;
  reason?: string;
  sanitizedInput?: string;
}

export class PromptSecurity {
  /**
   * Analyze user input for prompt injection and dangerous content.
   */
  static analyze(input: string): PromptSafetyResult {
    // Check injection
    for (const pattern of INJECTION_PATTERNS) {
      if (pattern.test(input)) {
        Logger.warn("[PromptSecurity] Injection attempt detected", { pattern: pattern.source });
        return {
          safe: false,
          injectionDetected: true,
          contentFiltered: false,
          reason: "Prompt injection detected",
        };
      }
    }

    // Check content
    for (const pattern of CONTENT_FILTER_PATTERNS) {
      if (pattern.test(input)) {
        Logger.warn("[PromptSecurity] Dangerous content filtered", { pattern: pattern.source });
        return {
          safe: false,
          injectionDetected: false,
          contentFiltered: true,
          reason: "Content policy violation",
        };
      }
    }

    return {
      safe: true,
      injectionDetected: false,
      contentFiltered: false,
      sanitizedInput: this.sanitize(input),
    };
  }

  /**
   * Sanitize input by stripping known escape sequences.
   */
  static sanitize(input: string): string {
    return input
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .replace(/<\|.*?\|>/g, "")       // Remove special tokens
      .replace(/\[INST\]|\[\/INST\]/gi, "")
      .replace(/<<SYS>>|<<\/SYS>>/gi, "")
      .trim();
  }
}
