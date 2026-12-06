import { Env } from '../../types';
import { jwtVerify } from 'jose';

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  const cookieHeader = request.headers.get('Cookie') || '';
  const authHeader = request.headers.get('Authorization') || '';

  let token = '';
  if (authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  } else {
    const match = cookieHeader.match(/jasmine_session=([^;]+)/);
    if (match) token = match[1];
  }

  if (!token) {
    return new Response(JSON.stringify({ user: null }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const jwtSecret = new TextEncoder().encode(env.JWT_SECRET || 'jasmine-store-super-secret-jwt-key-2026');
    const { payload } = await jwtVerify(token, jwtSecret);

    return new Response(JSON.stringify({
      user: {
        id: payload.userId,
        email: payload.email,
        role: payload.role,
        isPro: payload.isPro,
      },
    }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ user: null }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
