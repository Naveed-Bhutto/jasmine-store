import { Env } from '../../types';
import { jwtVerify } from 'jose';

async function verifyAdmin(request: Request, env: Env): Promise<boolean> {
  const cookieHeader = request.headers.get('Cookie') || '';
  const authHeader = request.headers.get('Authorization') || '';

  let token = '';
  if (authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  } else {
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

// GET /api/admin/receipts (List all or filter by status)
export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  if (!await verifyAdmin(request, env)) {
    return new Response(JSON.stringify({ error: 'Unauthorized: Admin access required' }), { status: 403 });
  }

  const url = new URL(request.url);
  const status = url.searchParams.get('status') || 'all';

  if (!env.DB) {
    return new Response(JSON.stringify({ receipts: [] }), { headers: { 'Content-Type': 'application/json' } });
  }

  let sql = 'SELECT * FROM payment_receipts';
  const params: any[] = [];
  if (status !== 'all') {
    sql += ' WHERE status = ?';
    params.push(status);
  }
  sql += ' ORDER BY submitted_at DESC';

  const results = await env.DB.prepare(sql).bind(...params).all();
  return new Response(JSON.stringify({ receipts: results.results || [] }), {
    headers: { 'Content-Type': 'application/json' },
  });
};

// POST /api/admin/receipts (Approve or Reject receipt)
export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  if (!await verifyAdmin(request, env)) {
    return new Response(JSON.stringify({ error: 'Unauthorized: Admin access required' }), { status: 403 });
  }

  try {
    const { receiptId, action, adminNotes } = await request.json() as any;

    if (!receiptId || !['approve', 'reject'].includes(action)) {
      return new Response(JSON.stringify({ error: 'Invalid parameters' }), { status: 400 });
    }

    if (!env.DB) {
      return new Response(JSON.stringify({ success: true, message: 'Simulated action: ' + action }));
    }

    const receipt: any = await env.DB.prepare('SELECT * FROM payment_receipts WHERE id = ?').bind(receiptId).first();
    if (!receipt) {
      return new Response(JSON.stringify({ error: 'Receipt not found' }), { status: 404 });
    }

    const now = new Date().toISOString();

    if (action === 'approve') {
      // 1. Update receipt status
      await env.DB.prepare(`
        UPDATE payment_receipts
        SET status = 'approved', verified_at = ?, verified_by = 'admin@jasminestore.pk', admin_notes = ?
        WHERE id = ?
      `).bind(now, adminNotes || 'Payment verified by Admin', receiptId).run();

      // 2. Determine expiration based on plan
      let expiresAt: string | null = null;
      if (receipt.plan_id === 'pro_monthly') {
        const d = new Date();
        d.setMonth(d.getMonth() + 1);
        expiresAt = d.toISOString();
      } else if (receipt.plan_id === 'pro_annual') {
        const d = new Date();
        d.setFullYear(d.getFullYear() + 1);
        expiresAt = d.toISOString();
      } else {
        expiresAt = null; // Lifetime
      }

      // 3. Update User status to Pro in D1
      await env.DB.prepare(`
        UPDATE users
        SET is_pro = 1, pro_plan = ?, pro_expires_at = ?, updated_at = ?
        WHERE email = ?
      `).bind(receipt.plan_id, expiresAt, now, receipt.user_email).run();

      // 4. Record active subscription
      const subId = `sub_${Date.now()}`;
      await env.DB.prepare(`
        INSERT INTO saas_subscriptions (
          id, user_id, user_email, plan_id, amount_pkr, status, starts_at, expires_at, payment_receipt_id
        ) VALUES (?, ?, ?, ?, ?, 'active', ?, ?, ?)
      `).bind(
        subId,
        receipt.user_id || receipt.user_email,
        receipt.user_email,
        receipt.plan_id,
        receipt.amount_pkr,
        now,
        expiresAt,
        receiptId
      ).run();

      return new Response(JSON.stringify({
        success: true,
        message: `Receipt ${receiptId} approved! Pro subscription activated for ${receipt.user_email}.`,
      }), { headers: { 'Content-Type': 'application/json' } });

    } else {
      // Reject
      await env.DB.prepare(`
        UPDATE payment_receipts
        SET status = 'rejected', verified_at = ?, verified_by = 'admin@jasminestore.pk', admin_notes = ?
        WHERE id = ?
      `).bind(now, adminNotes || 'Receipt rejected - invalid TID or payment not matched', receiptId).run();

      return new Response(JSON.stringify({
        success: true,
        message: `Receipt ${receiptId} rejected.`,
      }), { headers: { 'Content-Type': 'application/json' } });
    }

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
