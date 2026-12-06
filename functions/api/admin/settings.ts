import { Env } from '../../types';
import { jwtVerify } from 'jose';

async function verifyAdmin(request: Request, env: Env): Promise<boolean> {
  const cookieHeader = request.headers.get('Cookie') || '';
  const authHeader = request.headers.get('Authorization') || '';
  let token = '';
  if (authHeader.startsWith('Bearer ')) token = authHeader.substring(7);
  else {
    const match = cookieHeader.match(/jasmine_session=([^;]+)/);
    if (match) token = match[1];
  }
  if (!token) return false;
  try {
    const jwtSecret = new TextEncoder().encode(env.JWT_SECRET || 'jasmine-store-super-secret-jwt-key-2026');
    const { payload } = await jwtVerify(token, jwtSecret);
    return payload.role === 'admin';
  } catch {
    return false;
  }
}

// GET /api/admin/settings
export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  if (!await verifyAdmin(request, env)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 403 });
  }

  if (!env.DB) {
    return new Response(JSON.stringify({ settings: {} }), { headers: { 'Content-Type': 'application/json' } });
  }

  const res = await env.DB.prepare('SELECT key, value FROM site_settings').all();
  const settings: Record<string, string> = {};
  if (res.results) {
    for (const row of res.results as any[]) {
      settings[row.key] = row.value;
    }
  }

  return new Response(JSON.stringify({ settings }), {
    headers: { 'Content-Type': 'application/json' },
  });
};

// PUT /api/admin/settings
export const onRequestPut: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  if (!await verifyAdmin(request, env)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 403 });
  }

  try {
    const updatedSettings = await request.json() as Record<string, string>;

    if (env.DB) {
      for (const [key, value] of Object.entries(updatedSettings)) {
        await env.DB.prepare(`
          INSERT INTO site_settings (key, value, updated_at)
          VALUES (?, ?, CURRENT_TIMESTAMP)
          ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
        `).bind(key, String(value)).run();
      }
    }

    return new Response(JSON.stringify({ success: true, message: 'Settings saved successfully' }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
