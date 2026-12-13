import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  createSessionTokenValue,
  getExpectedAdminPassword,
  isAdminAuthenticated,
} from '@/lib/auth';

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: string };
    const password = body.password || '';

    if (password !== getExpectedAdminPassword()) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    }

    const isHttps =
      request.headers.get('x-forwarded-proto') === 'https' ||
      new URL(request.url).protocol === 'https:';

    const token = createSessionTokenValue();
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
      secure: isHttps,
    });
    return response;
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.delete(ADMIN_COOKIE_NAME);
  return response;
}
