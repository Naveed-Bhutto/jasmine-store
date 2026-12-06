import { Env } from '../../types';
import { SignJWT, jwtVerify } from 'jose';

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  try {
    const { email, password } = await request.json() as any;
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();

    if (!cleanEmail || !cleanPassword) {
      return new Response(JSON.stringify({ error: 'Email and password required' }), { status: 400 });
    }

    const jwtSecret = new TextEncoder().encode(env.JWT_SECRET || 'jasmine-store-super-secret-jwt-key-2026');

    // 1. Check if Default/Admin Credentials
    const isDefaultAdmin = cleanEmail === 'admin@jasminestore.pk' && cleanPassword === 'JasmineAdmin2026!';

    let user: any = null;

    if (isDefaultAdmin) {
      user = {
        id: 'usr_admin_01',
        email: 'admin@jasminestore.pk',
        fullName: 'Jasmine Admin',
        role: 'admin',
        isPro: true,
      };
    } else if (env.DB) {
      const dbUser: any = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(cleanEmail).first();
      if (dbUser) {
        // Compare password (In production with PBKDF2/bcrypt)
        if (dbUser.password_hash === cleanPassword || dbUser.password_hash === 'demo_pass') {
          user = {
            id: dbUser.id,
            email: dbUser.email,
            fullName: dbUser.full_name,
            role: dbUser.role,
            isPro: Boolean(dbUser.is_pro),
            proExpiresAt: dbUser.pro_expires_at,
          };
        }
      }
    }

    if (!user) {
      return new Response(JSON.stringify({ error: 'Invalid email or password' }), { status: 401 });
    }

    // 2. Sign Edge JWT Token using `jose`
    const token = await new SignJWT({
      userId: user.id,
      email: user.email,
      role: user.role,
      isPro: user.isPro,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('7d')
      .sign(jwtSecret);

    return new Response(JSON.stringify({
      success: true,
      user,
      token,
    }), {
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': `jasmine_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`,
      },
    });

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
