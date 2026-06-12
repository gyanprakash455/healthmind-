import { AsyncLocalStorage } from "node:async_hooks";

export interface TenantSession {
  tenantId: string;
  userId: string;
  role: string;
}

const tenantStorage = new AsyncLocalStorage<TenantSession>();

/**
 * TenantContext
 * Provides thread-safe access to the current request's tenant and user info.
 */
export class TenantContext {
  /**
   * Run a function within a tenant context.
   */
  static run<T>(session: TenantSession, fn: () => T): T {
    return tenantStorage.run(session, fn);
  }

  /**
   * Get the current tenant session.
   */
  static getSession(): TenantSession | undefined {
    return tenantStorage.getStore();
  }

  /**
   * Get the current tenantId, or throw if not in context.
   */
  static getTenantId(): string {
    const session = this.getSession();
    if (!session?.tenantId) {
      throw new Error("[TenantContext] No active tenant context found");
    }
    return session.tenantId;
  }

  /**
   * Get the current userId, or throw if not in context.
   */
  static getUserId(): string {
    const session = this.getSession();
    if (!session?.userId) {
      throw new Error("[TenantContext] No active user context found");
    }
    return session.userId;
  }

  /**
   * Universal Context Assertion
   * Mandatory check for repository and service layers to prevent cross-tenant leakage.
   */
  static assert(): void {
    const session = this.getSession();
    if (!session?.tenantId) {
      throw new Error("[TenantContext] FAULT: Execution attempted without verified tenant context");
    }
  }
}
