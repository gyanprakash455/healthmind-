import { z } from "zod";

export const adminActionSchema = z.object({
  action: z.enum(["suspend_user", "activate_user", "update_plan", "delete_tenant", "assign_role"]),
  targetUserId: z.string().uuid().optional(),
  targetTenantId: z.string().uuid().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const tenantUpdateSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  plan: z.enum(["free", "starter", "professional", "enterprise"]).optional(),
  maxSeats: z.number().int().positive().optional(),
  settings: z.record(z.unknown()).optional(),
});

export type AdminActionInput = z.infer<typeof adminActionSchema>;
export type TenantUpdateInput = z.infer<typeof tenantUpdateSchema>;
