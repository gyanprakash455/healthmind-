import { z } from "zod";

export const chatMessageSchema = z.object({
  message: z.string().min(1, "Message cannot be empty").max(4000, "Message too long"),
  userId: z.string().uuid("Invalid user ID"),
  tenantId: z.string().uuid("Invalid tenant ID").optional(),
  sessionId: z.string().optional(),
});

export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
