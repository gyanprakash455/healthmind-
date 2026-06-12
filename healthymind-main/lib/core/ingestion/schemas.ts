import { z } from "zod";

export const MoodSchema = z.object({
  score: z.number().min(0).max(100),
  note: z.string().optional(),
  tags: z.array(z.string()).optional(),
  ts: z.number().optional()
});

export const JournalSchema = z.object({
  text: z.string().min(1),
  tags: z.array(z.string()).optional()
});

export const ChatSchema = z.object({
  content: z.string().min(1),
  channelId: z.string()
});

export const IngestionTypeSchema = z.enum(["MOOD", "JOURNAL", "CHAT", "EMOTION"]);

export type MoodInput = z.infer<typeof MoodSchema>;
export type JournalInput = z.infer<typeof JournalSchema>;
export type ChatInput = z.infer<typeof ChatSchema>;
