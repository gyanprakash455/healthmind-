/**
 * JWT Secret Rotation Support
 * Verifies tokens against current and previous secrets for zero-downtime rotation.
 *
 * SECURITY NOTE: This implementation uses Node.js crypto for HMAC-SHA256 verification.
 * For edge-runtime or RSA/ECDSA support, migrate to the `jose` package:
 *   import { jwtVerify } from 'jose';
 *   const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
 */

import crypto from "crypto";
import { Logger } from "@/lib/logger";
import { env } from "@/lib/env";

interface JWTHeader {
  alg: string;
  typ: string;
}

interface JWTPayload {
  sub: string;
  exp: number;
  iat: number;
  role: string;
  tenantId: string;
  [key: string]: unknown;
}

/**
 * Get all valid signing keys (current + previous for rotation).
 */
export function getSigningKeys(): string[] {
  const keys: string[] = [];

  const current = env.JWT_SECRET;
  if (current) keys.push(current);

  const previous = env.JWT_SECRET_PREVIOUS;
  if (previous && previous !== current) keys.push(previous);

  if (keys.length === 0) {
    Logger.error("[Secrets] No JWT secrets configured!");
  }

  return keys;
}

/**
 * Verify a JWT token (HS256) against all valid keys.
 * Returns the decoded payload if any key verifies successfully.
 *
 * Security guarantees:
 *  1. HMAC-SHA256 signature is verified before payload is trusted.
 *  2. Expiry (exp claim) is checked.
 *  3. Timing-safe comparison prevents timing-oracle attacks.
 */
export async function verifyWithRotation(token: string): Promise<JWTPayload | null> {
  const parts = token.split(".");
  if (parts.length !== 3) {
    Logger.warn("[Secrets] Malformed JWT — expected 3 dot-separated parts");
    return null;
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const signingInput = `${headerB64}.${payloadB64}`;

  const keys = getSigningKeys();

  for (const key of keys) {
    try {
      // 1. Compute expected HMAC-SHA256 signature
      const expectedSig = crypto
        .createHmac("sha256", key)
        .update(signingInput)
        .digest("base64url");

      // 2. Timing-safe comparison to prevent oracle attacks
      const expectedBuf = Buffer.from(expectedSig);
      const actualBuf = Buffer.from(signatureB64);

      if (
        expectedBuf.length !== actualBuf.length ||
        !crypto.timingSafeEqual(expectedBuf, actualBuf)
      ) {
        // Signature mismatch — try next key (rotation)
        continue;
      }

      // 3. Signature valid — now decode and validate claims
      const payload = JSON.parse(
        Buffer.from(payloadB64, "base64url").toString("utf8")
      ) as JWTPayload;

      // 4. Check expiry
      if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
        Logger.warn("[Secrets] JWT is expired");
        return null;
      }

      return payload;
    } catch (err) {
      Logger.warn("[Secrets] JWT verification error", { error: err instanceof Error ? err.message : String(err) });
      continue;
    }
  }

  Logger.warn("[Secrets] JWT verification failed with all keys");
  return null;
}
