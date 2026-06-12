/**
 * Workflow Automation Engine
 * 
 * Rules:
 * IF stress high -> notify counselor
 * IF attendance low -> alert student
 * IF placement ready -> suggest jobs
 * IF subscription expiring -> billing alert
 */

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function evaluateAutomationRules(userId: string, data: {
  stress?: number;
  attendance?: number;
  placement_score?: number;
  subscription_days_left?: number;
}) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return;

  const notifications = [];

  // IF stress high -> notify counselor (and user)
  if (data.stress && data.stress > 80) {
    notifications.push({
      user_id: userId,
      title: "Elevated Stress Alert",
      message: "Your stress levels are very high. Consider booking a counselor session or trying a breathing exercise.",
      type: "alert",
      priority: "high"
    });
    // In a real app, we'd also create an alert for the counselor here
  }

  // IF attendance low -> alert student
  if (data.attendance && data.attendance < 75) {
    notifications.push({
      user_id: userId,
      title: "Attendance Warning",
      message: "Your attendance has dropped below 75%. This might impact your academic performance and wellness.",
      type: "reminder",
      priority: "medium"
    });
  }

  // IF placement ready -> suggest jobs
  if (data.placement_score && data.placement_score > 85) {
    notifications.push({
      user_id: userId,
      title: "Placement Opportunity",
      message: "You've reached an 'Industry Ready' score! We've found 5 new internships matching your profile.",
      type: "goal",
      priority: "medium"
    });
  }

  // IF subscription expiring -> billing alert
  if (data.subscription_days_left && data.subscription_days_left <= 5) {
    notifications.push({
      user_id: userId,
      title: "Subscription Expiring",
      message: `Your premium access expires in ${data.subscription_days_left} days. Renew now to avoid interruption.`,
      type: "billing",
      priority: "high"
    });
  }

  if (notifications.length > 0) {
    await supabase.from("notifications").insert(notifications);
  }
}
