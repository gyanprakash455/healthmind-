export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly institutionId: string,
    public readonly role: "student" | "counselor" | "admin",
    public readonly metadata: Record<string, any> = {}
  ) {}

  public isAdmin(): boolean {
    return this.role === "admin";
  }

  public isCounselor(): boolean {
    return this.role === "counselor";
  }

  public hasAccessToTenant(tenantId: string): boolean {
    return this.institutionId === tenantId || this.isAdmin();
  }
}
