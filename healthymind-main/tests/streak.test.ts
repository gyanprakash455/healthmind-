import { expect, test } from "vitest";

// A mock function reflecting the DB trigger logic for testing
function calculateNewStreak(
  currentStreak: number,
  lastCheckinDate: string | null,
  newCheckinDate: string
): number {
  if (!lastCheckinDate) return currentStreak + 1;
  const last = new Date(lastCheckinDate).getTime();
  const next = new Date(newCheckinDate).getTime();
  
  if (next > last) {
    return currentStreak + 1;
  }
  return currentStreak;
}

test("streak increments across daily boundaries", () => {
  expect(calculateNewStreak(3, "2026-04-25", "2026-04-26")).toBe(4);
});

test("streak does not increment on same day checkin", () => {
  expect(calculateNewStreak(3, "2026-04-26", "2026-04-26")).toBe(3);
});

test("streak starts at 1 on first checkin", () => {
  expect(calculateNewStreak(0, null, "2026-04-26")).toBe(1);
});
