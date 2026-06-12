import { describe, it, expect } from "vitest";
import { emotionAnalysisSchema } from "@/lib/validation/emotion";
import { chatMessageSchema } from "@/lib/validation/chat";
import { adminActionSchema } from "@/lib/validation/admin";

describe("Validation Schemas", () => {
  describe("emotionAnalysisSchema", () => {
    it("should accept valid input", () => {
      const result = emotionAnalysisSchema.safeParse({
        text: "I am feeling great today",
        userId: "550e8400-e29b-41d4-a716-446655440000",
      });
      expect(result.success).toBe(true);
    });

    it("should reject empty text", () => {
      const result = emotionAnalysisSchema.safeParse({
        text: "",
        userId: "550e8400-e29b-41d4-a716-446655440000",
      });
      expect(result.success).toBe(false);
    });

    it("should reject text exceeding 2000 chars", () => {
      const result = emotionAnalysisSchema.safeParse({
        text: "a".repeat(2001),
        userId: "550e8400-e29b-41d4-a716-446655440000",
      });
      expect(result.success).toBe(false);
    });

    it("should reject invalid UUID", () => {
      const result = emotionAnalysisSchema.safeParse({
        text: "hello",
        userId: "not-a-uuid",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("chatMessageSchema", () => {
    it("should accept valid chat message", () => {
      const result = chatMessageSchema.safeParse({
        message: "Hello, how can you help?",
        userId: "550e8400-e29b-41d4-a716-446655440000",
      });
      expect(result.success).toBe(true);
    });

    it("should reject message exceeding 4000 chars", () => {
      const result = chatMessageSchema.safeParse({
        message: "x".repeat(4001),
        userId: "550e8400-e29b-41d4-a716-446655440000",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("adminActionSchema", () => {
    it("should accept valid admin action", () => {
      const result = adminActionSchema.safeParse({
        action: "suspend_user",
        targetUserId: "550e8400-e29b-41d4-a716-446655440000",
      });
      expect(result.success).toBe(true);
    });

    it("should reject unknown action", () => {
      const result = adminActionSchema.safeParse({
        action: "destroy_everything",
      });
      expect(result.success).toBe(false);
    });
  });
});
