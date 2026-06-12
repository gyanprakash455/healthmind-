import { createSupabaseServerClient } from "@/lib/supabase/server";
import { User } from "@/lib/domain/User";
import { TenantContext } from "@/lib/security/tenant-context";

type UserRole = ConstructorParameters<typeof User>[3];

type ProfileRow = {
  id: string;
  email: string | null;
  institution_id: string;
  role: string;
  metadata: Record<string, any> | null;
};

export class UserRepository {
  public static async getById(userId: string): Promise<User | null> {
    TenantContext.assert();
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new Error("Supabase client failed to initialize");
    
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error || !profile) return null;

    return new User(
      profile.id,
      profile.email || "",
      profile.institution_id,
      profile.role as any,
      profile.metadata || {}
    );
  }

  public static async updateProfile(userId: string, data: any): Promise<void> {
    TenantContext.assert();
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new Error("Supabase client failed to initialize");
    const { error } = await supabase
      .from("profiles")
      .update(data)
      .eq("id", userId);

    if (error) throw error;
  }

  public static async getByRoleAndTenant(role: string, tenantId: string): Promise<User[]> {
    TenantContext.assert();
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new Error("Supabase client failed to initialize");
    const { data: profiles, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("role", role)
      .eq("institution_id", tenantId);

    if (error) return [];

    const profileRows: ProfileRow[] = profiles ?? [];
    return profileRows.map((profile) => new User(
      profile.id,
      profile.email || "",
      profile.institution_id,
      profile.role as UserRole,
      profile.metadata || {}
    ));
  }
}
