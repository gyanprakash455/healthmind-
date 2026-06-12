import type { AppUser, JournalEntry, MoodEntry, SupportRequest } from "@/types";

export const demoUser: AppUser = {
  id: "user-demo-1",
  name: "Maya Patel",
  email: "maya@northfield.edu",
  role: "student",
  institution: "Northfield University",
  profileCompleted: false
};

export const demoMoodEntries: MoodEntry[] = [
  { id: "m1", mood: 3, label: "Overwhelmed", note: "Midterm week is stacking up.", created_at: "2026-04-12" },
  { id: "m2", mood: 4, label: "Steady", note: "Morning walk helped.", created_at: "2026-04-13" },
  { id: "m3", mood: 2, label: "Anxious", note: "Presentation tomorrow. Can't sleep.", created_at: "2026-04-15" },
  { id: "m4", mood: 1, label: "Crisis", note: "I don't think I can do this anymore. Everything is too much.", created_at: "2026-04-16" }
];

export const demoJournalEntries: JournalEntry[] = [
  {
    id: "j1",
    title: "Trying to slow the spiral",
    content: "I kept thinking I was already behind, but once I listed what is actually due, it felt more manageable.",
    prompt: "What feels heavy today, and what would make it 10% lighter?",
    tags: ["stress", "exam pressure"],
    created_at: "2026-04-15"
  },
  {
    id: "j2",
    title: "Small win after class",
    content: "I finally asked for help instead of pretending I was fine. That took more courage than I expected.",
    prompt: "Write about a moment you showed up for yourself.",
    tags: ["confidence", "support"],
    created_at: "2026-04-16"
  }
];

export const demoSupportRequests: SupportRequest[] = [
  {
    id: "s1",
    issue_type: "Academic stress",
    urgency: "medium",
    status: "triaged",
    preferred_time: "Afternoons",
    notes: "Looking for coping tools before finals.",
    created_at: "2026-04-15"
  }
];
