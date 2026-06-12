import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { env } from "@/lib/env";

const CSRF_TOKEN_HEADER = 'x-csrf-token';
const CSRF_COOKIE_NAME = '__Host-csrf-token';

export function generateCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function setCsrfCookie(response: NextResponse, token: string) {
  response.cookies.set({
    name: CSRF_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
  });
}

export function validateCsrfToken(request: Request): boolean {
  // Read token from cookie
  const cookieStr = request.headers.get('cookie') || '';
  const match = cookieStr.match(new RegExp(`(^| )${CSRF_COOKIE_NAME}=([^;]+)`));
  const cookieToken = match ? match[2] : null;

  // Read token from header
  const headerToken = request.headers.get(CSRF_TOKEN_HEADER);

  if (!cookieToken || !headerToken) {
    return false;
  }

  // Use timingSafeEqual to prevent timing attacks
  try {
    const cookieBuffer = Buffer.from(cookieToken);
    const headerBuffer = Buffer.from(headerToken);
    if (cookieBuffer.length !== headerBuffer.length) {
      return false;
    }
    return crypto.timingSafeEqual(cookieBuffer, headerBuffer);
  } catch (e) {
    return false;
  }
}
