import { NextResponse } from 'next/server';
import {
  PRIVATE_AUTH_COOKIE,
  createPrivateToken,
  verifyPrivatePassword,
} from '@/lib/private-auth';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      slug?: string;
      password?: string;
    };
    const slug = (body.slug || '').trim();
    const password = body.password || '';

    if (!slug || !password) {
      return NextResponse.json(
        { ok: false, error: 'Informe a senha para acessar este conteúdo.' },
        { status: 400 }
      );
    }

    if (!verifyPrivatePassword(password)) {
      return NextResponse.json(
        { ok: false, error: 'Senha incorreta. Tente novamente.' },
        { status: 401 }
      );
    }

    const token = createPrivateToken(slug);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(PRIVATE_AUTH_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Requisição inválida.' },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(PRIVATE_AUTH_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return res;
}
