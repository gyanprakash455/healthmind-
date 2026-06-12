import { describe, expect, it } from "vitest";

import { detectCrisisRisk } from "@/lib/ai/safety";

describe("crisis detection", () => {
  it("flags explicit self-harm language", () => {
    expect(detectCrisisRisk("I want to kill myself")).toBe(true);
  });

  it("does not flag ordinary stress language", () => {
    expect(detectCrisisRisk("I am stressed about exams")).toBe(false);
  });
});
