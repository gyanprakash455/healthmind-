"use server";

import dns from "dns";

/**
 * Verifies that an email domain has valid MX (Mail Exchange) records.
 * This confirms the domain can actually receive emails.
 * Must run server-side only (uses Node.js dns module).
 */
export async function verifyEmailDomain(email: string): Promise<{
  valid: boolean;
  reason?: string;
}> {
  try {
    const parts = email.trim().toLowerCase().split("@");
    if (parts.length !== 2 || !parts[1]) {
      return { valid: false, reason: "Invalid email format." };
    }

    const domain = parts[1];

    // Quick-reject obviously fake TLDs
    const fakeTLDs = [".test", ".example", ".invalid", ".localhost"];
    if (fakeTLDs.some((tld) => domain.endsWith(tld))) {
      return {
        valid: false,
        reason: "This email domain is not valid. Please use a real email address.",
      };
    }

    // Check MX records — the domain must be able to receive mail
    const mxRecords = await new Promise<dns.MxRecord[]>((resolve, reject) => {
      dns.resolveMx(domain, (err, addresses) => {
        if (err) reject(err);
        else resolve(addresses || []);
      });
    });

    if (mxRecords.length > 0) {
      return { valid: true };
    }

    // Fallback: some domains use A records instead of MX records for mail
    const aRecords = await new Promise<string[]>((resolve, reject) => {
      dns.resolve4(domain, (err, addresses) => {
        if (err) reject(err);
        else resolve(addresses || []);
      });
    });

    if (aRecords.length > 0) {
      return { valid: true };
    }

    return {
      valid: false,
      reason: "This email domain does not exist. Please use a real email address.",
    };
  } catch (err: any) {
    // DNS lookup failure means domain doesn't exist
    if (err.code === "ENOTFOUND" || err.code === "ENODATA" || err.code === "SERVFAIL") {
      return {
        valid: false,
        reason: "This email domain does not exist. Please use a real email address.",
      };
    }

    // For network errors, allow the request through (fail-open)
    console.warn("Email domain verification failed (network):", err.message);
    return { valid: true };
  }
}
