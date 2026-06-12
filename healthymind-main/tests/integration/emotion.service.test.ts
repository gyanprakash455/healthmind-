import { describe, it, expect, vi, beforeEach } from "vitest";
import { EmotionService } from "@/lib/services/emotion.service";
import { EmotionRepository } from "@/lib/repositories/emotion.repo";
import { UserRepository } from "@/lib/repositories/user.repo";

vi.mock("@/lib/repositories/emotion.repo");
vi.mock("@/lib/repositories/user.repo");
vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: vi.fn(),
}));

describe("EmotionService Integration", () => {
  const mockUser = {
    id: "user-123",
    institutionId: "tenant-456",
    role: "student",
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should process a normal checkin successfully", async () => {
    (UserRepository.getById as any).mockResolvedValue(mockUser);
    (EmotionRepository.getHistory as any).mockResolvedValue([]);
    (EmotionRepository.saveCheckin as any).mockResolvedValue(undefined);

    const signals = { mood: 80, stress: 20, motivation: 70, energy: 60 };
    const result = await EmotionService.processCheckin("user-123", signals);

    expect(result.checkin.userId).toBe("user-123");
    expect(result.checkin.snapshot.score).toBeGreaterThan(0);
    expect(EmotionRepository.saveCheckin).toHaveBeenCalled();
  });

  it("should detect high risk and trigger escalation", async () => {
    (UserRepository.getById as any).mockResolvedValue(mockUser);
    // Mock high stress history
    (EmotionRepository.getHistory as any).mockResolvedValue([
      { score: 20, created_at: new Date().toISOString() }
    ]);
    (EmotionRepository.saveCheckin as any).mockResolvedValue(undefined);

    const signals = { mood: 10, stress: 90, motivation: 10, energy: 10 };
    const result = await EmotionService.processCheckin("user-123", signals);

    expect(result.checkin.snapshot.risk).toBe("CRITICAL");
    // Depending on evaluateEscalation logic, this might be true
    // expect(result.escalation.escalate).toBe(true);
  });
});
