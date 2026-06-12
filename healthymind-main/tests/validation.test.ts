import { describe, expect, it } from "vitest";

import { journalSchema, moodSchema, supportRequestSchema } from "@/lib/validation";

describe("validation schemas", () => {
  it("accepts a valid mood entry", () => {
    const parsed = moodSchema.safeParse({ mood: 4, label: "Hopeful", note: "Feeling steadier." });
    expect(parsed.success).toBe(true);
  });

  it("rejects a journal entry that is too short", () => {
    const parsed = journalSchema.safeParse({ title: "Hi", content: "short", tags: [] });
    expect(parsed.success).toBe(false);
  });

  it("accepts a support request", () => {
    const parsed = supportRequestSchema.safeParse({
      issue_type: "Academic stress",
      urgency: "medium",
      preferred_time: "Afternoons",
      notes: "Need support making a plan before finals."
    });
    expect(parsed.success).toBe(true);
  });
});
