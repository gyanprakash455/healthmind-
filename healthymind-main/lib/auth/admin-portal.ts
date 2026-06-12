/** Sole credentials for platform admin portal (/auth/admin-login → /admin). */
export const PLATFORM_ADMIN_EMAIL = "admin@0111gmai.com";
export const PLATFORM_ADMIN_PASSWORD = "12345678";

export function isPlatformAdminEmail(email: string | undefined | null): boolean {
  return (email ?? "").trim().toLowerCase() === PLATFORM_ADMIN_EMAIL;
}

export function isValidAdminPortalCredentials(email: string, password: string): boolean {
  return isPlatformAdminEmail(email) && password === PLATFORM_ADMIN_PASSWORD;
}
