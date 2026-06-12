import { z } from "zod";

export const emotionAnalysisSchema = z.object({
  text: z.string().min(1).max(2000),
  userId: z.string().uuid(),
  tenantId: z.string().uuid().optional(),
});
