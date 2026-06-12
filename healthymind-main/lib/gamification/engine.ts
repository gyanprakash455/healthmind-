/**
 * Gamification Layer
 * 
 * Handles XP, streaks, and badges.
 */

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function awardXP(userId: string, amount: number, reason: string) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return;

  const { data: current } = await supabase
    .from("user_gamification")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (!current) {
    await supabase.from("user_gamification").insert({
      user_id: userId,
      xp: amount,
      level: 1,
      streak_days: 1
    });
    return;
  }

  const newXP = (current.xp || 0) + amount;
  const newLevel = Math.floor(Math.sqrt(newXP / 100)) + 1;

  await supabase
    .from("user_gamification")
    .update({
      xp: newXP,
      level: newLevel,
      last_activity_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
    .eq("user_id", userId);

  // Trigger notification for level up
  if (newLevel > current.level) {
    await supabase.from("notifications").insert({
      user_id: userId,
      title: "Level Up! 🎉",
      message: `Congratulations! You've reached Level ${newLevel}. Keep up the great wellness journey.`,
      type: "goal",
      priority: "medium"
    });
  }
}

export async function checkStreaks(userId: string) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return;

  const { data: current } = await supabase
    .from("user_gamification")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (!current) return;

  const lastActivity = new Date(current.last_activity_at);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - lastActivity.getTime()) / (1000 * 3600 * 24));

  if (diffDays === 1) {
    // Increment streak
    const newStreak = current.streak_days + 1;
    await supabase
      .from("user_gamification")
      .update({ streak_days: newStreak })
      .eq("user_id", userId);

    if (newStreak % 5 === 0) {
      await awardXP(userId, 100, "5-Day Streak Bonus");
    }
  } else if (diffDays > 1) {
    // Reset streak
    await supabase
      .from("user_gamification")
      .update({ streak_days: 1 })
      .eq("user_id", userId);
  }
}
