import { Env } from '../../types';

// Helper to compute AliExpress Open Platform HMAC-SHA256 signature
async function calculateAliExpressSignature(params: Record<string, string>, secret: string): Promise<string> {
  const sortedKeys = Object.keys(params).sort();
  let queryStr = '';
  for (const key of sortedKeys) {
    queryStr += `${key}${params[key]}`;
  }

  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret);
  const msgData = encoder.encode(queryStr);

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign('HMAC', cryptoKey, msgData);
  const hashArray = Array.from(new Uint8Array(signature));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const url = new URL(request.url);
  const category = url.searchParams.get('category') || 'all';
  const query = url.searchParams.get('q') || '';
  const sort = url.searchParams.get('sort') || 'featured';

  const cacheKey = `aliexpress_catalog_${category}_${query}_${sort}`;

  // 1. Check Cloudflare KV Cache (6-Hour TTL)
  if (env.KV_CACHE) {
    try {
      const cached = await env.KV_CACHE.get(cacheKey, { type: 'json' });
      if (cached) {
        return new Response(JSON.stringify({ source: 'kv_cache', data: cached }), {
          headers: {
            'Content-Type': 'application/json',
            'X-Cache': 'HIT',
            'Cache-Control': 'public, max-age=21600',
          },
        });
      }
    } catch (err) {
      console.warn('KV Cache read skipped:', err);
    }
  }

  // 2. Query Cloudflare D1 for featured catalog items & database overrides
  let dbProducts: any[] = [];
  if (env.DB) {
    try {
      let querySql = 'SELECT * FROM featured_products WHERE is_active = 1';
      const params: any[] = [];
      if (category !== 'all') {
        querySql += ' AND category = ?';
        params.push(category);
      }
      if (query) {
        querySql += ' AND (title LIKE ? OR description LIKE ?)';
        params.push(`%${query}%`, `%${query}%`);
      }
      querySql += ' ORDER BY is_pinned DESC, rating DESC';

      const res = await env.DB.prepare(querySql).bind(...params).all();
      if (res.results) {
        dbProducts = res.results;
      }
    } catch (err) {
      console.warn('D1 Query fallback:', err);
    }
  }

  // 3. Fallback Curated Catalog if DB is fresh
  if (dbProducts.length === 0) {
    dbProducts = getCuratedBotanicalCatalog();
    if (category !== 'all') {
      dbProducts = dbProducts.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }
    if (query) {
      const q = query.toLowerCase();
      dbProducts = dbProducts.filter(p => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }
  }

  // 4. Transform into Affiliate Deep Links using tracking_id
  const trackingId = env.ALIEXPRESS_TRACKING_ID || 'jasminestore_pk';
  const productsWithDeepLinks = dbProducts.map(p => {
    // Convert to AliExpress affiliate deep link format
    const baseAffiliate = `https://s.click.aliexpress.com/deep_link.htm?aff_short_key=${trackingId}&dl_target_url=${encodeURIComponent(p.affiliate_url || 'https://aliexpress.com/item/' + p.aliexpress_item_id + '.html')}`;
    return {
      ...p,
      affiliate_url: baseAffiliate,
    };
  });

  // 5. Store in Cloudflare KV with 6-Hour (21600 seconds) Expiration
  if (env.KV_CACHE) {
    try {
      await env.KV_CACHE.put(cacheKey, JSON.stringify(productsWithDeepLinks), {
        expirationTtl: 21600, // 6 Hours
      });
    } catch (err) {
      console.warn('KV Cache write skipped:', err);
    }
  }

  return new Response(JSON.stringify({ source: 'live_edge', data: productsWithDeepLinks }), {
    headers: {
      'Content-Type': 'application/json',
      'X-Cache': 'MISS',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};

function getCuratedBotanicalCatalog() {
  return [
    {
      id: 'prod_01',
      aliexpress_item_id: '100500642819201',
      title: 'Embossed Jasmine Flower Ceramic Diffuser with Sage Essential Oil Mist',
      description: 'Handcrafted ceramic aromatherapy diffuser featuring an embossed jasmine blossom and quiet ultrasonic cool mist technology.',
      category: 'Home & Living',
      price_usd: 24.90,
      original_price_usd: 39.99,
      price_pkr: 6934,
      image_url: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&auto=format&fit=crop&q=80',
      affiliate_url: 'https://www.aliexpress.com/item/100500642819201.html',
      rating: 4.9,
      orders_count: 512,
      curated_tag: 'Best Seller',
      is_pinned: 1,
    },
    {
      id: 'prod_02',
      aliexpress_item_id: '100500654128902',
      title: 'Vintage 18K Gold Plated Jasmine Vine Choker & Pendant',
      description: 'Dainty botanical vine necklace crafted with hypoallergenic brass, 18k champagne gold plating, and freshwater pearl petals.',
      category: 'Jewelry & Watches',
      price_usd: 18.50,
      original_price_usd: 28.00,
      price_pkr: 5152,
      image_url: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format&fit=crop&q=80',
      affiliate_url: 'https://www.aliexpress.com/item/100500654128902.html',
      rating: 4.8,
      orders_count: 320,
      curated_tag: 'Botanical Pick',
      is_pinned: 1,
    },
    {
      id: 'prod_03',
      aliexpress_item_id: '100500681239014',
      title: 'Nordic Sage Green Minimalist Matte Ceramic Pour-Over Kettle & Mug Set',
      description: 'Precision gooseneck kettle with ergonomic walnut handle and matching stoneware mugs in soothing olive sage glaze.',
      category: 'Kitchen & Dining',
      price_usd: 34.00,
      original_price_usd: 48.00,
      price_pkr: 9469,
      image_url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80',
      affiliate_url: 'https://www.aliexpress.com/item/100500681239014.html',
      rating: 4.9,
      orders_count: 284,
      curated_tag: 'Trending',
      is_pinned: 1,
    },
    {
      id: 'prod_04',
      aliexpress_item_id: '100500692348105',
      title: 'Botanical Linen Desk Mat with Magnetic Wireless Charging Dock',
      description: 'Dual-sided vegan leather and woven flax desk pad with integrated fast Qi charger in soft natural sage and cream tones.',
      category: 'Tech & Workspace',
      price_usd: 22.80,
      original_price_usd: 32.50,
      price_pkr: 6350,
      image_url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&auto=format&fit=crop&q=80',
      affiliate_url: 'https://www.aliexpress.com/item/100500692348105.html',
      rating: 4.7,
      orders_count: 189,
      curated_tag: 'Editor Pick',
      is_pinned: 0,
    },
    {
      id: 'prod_05',
      aliexpress_item_id: '100500611293847',
      title: 'Organic White Jasmine Night Rejuvenation Facial Oil (30ml)',
      description: 'Cold-pressed botanical serum enriched with wild jasmine sambac extract, squalane, and vitamin E for glowing skin barrier health.',
      category: 'Beauty & Health',
      price_usd: 14.20,
      original_price_usd: 22.00,
      price_pkr: 3954,
      image_url: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=800&auto=format&fit=crop&q=80',
      affiliate_url: 'https://www.aliexpress.com/item/100500611293847.html',
      rating: 4.9,
      orders_count: 672,
      curated_tag: 'Best Seller',
      is_pinned: 0,
    },
    {
      id: 'prod_06',
      aliexpress_item_id: '100500632198472',
      title: 'Hand-Woven Natural Seagrass & Linen Storage Baskets with Leather Handles',
      description: 'Set of 3 nesting baskets woven from sustainable seagrass with cream cotton lining for serene living room organization.',
      category: 'Home & Living',
      price_usd: 29.50,
      original_price_usd: 42.00,
      price_pkr: 8215,
      image_url: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&auto=format&fit=crop&q=80',
      affiliate_url: 'https://www.aliexpress.com/item/100500632198472.html',
      rating: 4.8,
      orders_count: 198,
      curated_tag: 'Trending',
      is_pinned: 0,
    },
    {
      id: 'prod_07',
      aliexpress_item_id: '100500649812308',
      title: 'Handmade Sage Leaf Embossed Ceramic Matcha Bowl & Whisk Stand',
      description: 'Traditional Japanese Chawan matcha bowl featuring rustic botanical glaze, textured spout, and bamboo whisk holder.',
      category: 'Kitchen & Dining',
      price_usd: 21.00,
      original_price_usd: 30.00,
      price_pkr: 5848,
      image_url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=800&auto=format&fit=crop&q=80',
      affiliate_url: 'https://www.aliexpress.com/item/100500649812308.html',
      rating: 4.9,
      orders_count: 310,
      curated_tag: 'Editor Pick',
      is_pinned: 0,
    },
    {
      id: 'prod_08',
      aliexpress_item_id: '100500673419082',
      title: 'Wireless Mechanical Keyboard with Cream Olive PBT Keycaps & Knob',
      description: 'Tri-mode Bluetooth 5.0/2.4G/Type-C 75% mechanical keyboard with hot-swappable tactile switches and warm backlight.',
      category: 'Tech & Workspace',
      price_usd: 58.00,
      original_price_usd: 79.00,
      price_pkr: 16153,
      image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
      affiliate_url: 'https://www.aliexpress.com/item/100500673419082.html',
      rating: 4.8,
      orders_count: 425,
      curated_tag: 'Best Seller',
      is_pinned: 0,
    }
  ];
}
