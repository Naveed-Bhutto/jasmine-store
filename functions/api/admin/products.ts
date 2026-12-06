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

// POST /api/admin/products (Add or update catalog item)
export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  if (!await verifyAdmin(request, env)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 403 });
  }

  try {
    const item = await request.json() as any;
    const id = item.id || `prod_${Date.now()}`;
    const exchangeRate = 278.50;
    const pricePkr = Math.round((item.price_usd || 19.99) * exchangeRate);

    if (env.DB) {
      await env.DB.prepare(`
        INSERT INTO featured_products (
          id, aliexpress_item_id, title, description, category,
          price_usd, original_price_usd, price_pkr, image_url,
          affiliate_url, rating, orders_count, curated_tag, is_pinned, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
        ON CONFLICT(aliexpress_item_id) DO UPDATE SET
          title = excluded.title,
          description = excluded.description,
          category = excluded.category,
          price_usd = excluded.price_usd,
          price_pkr = excluded.price_pkr,
          image_url = excluded.image_url,
          affiliate_url = excluded.affiliate_url,
          curated_tag = excluded.curated_tag,
          is_pinned = excluded.is_pinned,
          updated_at = CURRENT_TIMESTAMP
      `).bind(
        id,
        item.aliexpress_item_id || String(Date.now()),
        item.title,
        item.description || '',
        item.category || 'Home & Living',
        item.price_usd || 19.99,
        item.original_price_usd || (item.price_usd * 1.4),
        pricePkr,
        item.image_url,
        item.affiliate_url,
        item.rating || 4.8,
        item.orders_count || 150,
        item.curated_tag || 'Trending',
        item.is_pinned ? 1 : 0
      ).run();
    }

    // Purge KV cache so new item appears
    if (env.KV_CACHE) {
      await env.KV_CACHE.delete('aliexpress_catalog_all__featured');
    }

    return new Response(JSON.stringify({ success: true, message: 'Product saved successfully' }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
