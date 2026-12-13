import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'herald_admin_session';

function getAuthSecret(): string {
  return process.env.AUTH_SECRET || 'local-dev-herald-secret-change-in-production';
}

export function getExpectedAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || 'admin123';
}

export function signSessionToken(payload: string): string {
  const hmac = crypto.createHmac('sha256', getAuthSecret()).update(payload).digest('hex');
  return `${payload}.${hmac}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;
  if (!payload || !signature) return false;

  const expectedSig = crypto.createHmac('sha256', getAuthSecret()).update(payload).digest('hex');
  const sigBuf = Buffer.from(signature, 'utf-8');
  const expBuf = Buffer.from(expectedSig, 'utf-8');
  if (sigBuf.length !== expBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;

  const issuedAt = Number(payload.split(':')[1]);
  if (Number.isNaN(issuedAt)) return false;
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  return Date.now() - issuedAt < sevenDaysMs;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function createSessionTokenValue(): string {
  return signSessionToken(`admin:${Date.now()}`);
}
