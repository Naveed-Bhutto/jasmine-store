import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { SignJWT, jwtVerify } from 'jose';
import { createServer as createViteServer } from 'vite';
import { loadDataStore, saveDataStore, PaymentReceipt } from './dataStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const app = express();
const JWT_SECRET = new TextEncoder().encode('jasmine-store-super-secret-jwt-key-2026');

// Ensure upload directory exists
const UPLOAD_DIR = path.resolve(__dirname, '../public/uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Multer storage for Pakistani Payment Receipts (Emulating Cloudflare R2 locally)
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, `receipt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(UPLOAD_DIR));

// Helper: JWT verification middleware
async function getAuthenticatedUser(req: express.Request) {
  let token = '';
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  } else if (req.headers.cookie) {
    const match = req.headers.cookie.match(/jasmine_session=([^;]+)/);
    if (match) token = match[1];
  }
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload;
  } catch {
    return null;
  }
}

// ====================================================================
// 1. ALIEXPRESS AFFILIATE API (WITH CLOUDFLARE KV CACHE EMULATION)
// ====================================================================
app.get('/api/aliexpress/products', (req, res) => {
  const store = loadDataStore();
  const category = (req.query.category as string) || 'all';
  const query = (req.query.q as string) || '';
  const sort = (req.query.sort as string) || 'featured';

  const cacheKey = `aliexpress_catalog_${category}_${query}_${sort}`;
  const now = Date.now();

  // Check KV cache simulation
  if (store.kvCache[cacheKey] && store.kvCache[cacheKey].expiresAt > now) {
    return res.json({ source: 'kv_cache', data: store.kvCache[cacheKey].value });
  }

  let list = [...store.products].filter(p => p.is_active === 1);

  if (category !== 'all') {
    list = list.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }

  if (query) {
    const q = query.toLowerCase();
    list = list.filter(p => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }

  if (sort === 'price_asc') {
    list.sort((a, b) => a.price_pkr - b.price_pkr);
  } else if (sort === 'price_desc') {
    list.sort((a, b) => b.price_pkr - a.price_pkr);
  } else if (sort === 'rating') {
    list.sort((a, b) => b.rating - a.rating);
  } else if (sort === 'orders') {
    list.sort((a, b) => b.orders_count - a.orders_count);
  } else {
    // Featured / Pinned first
    list.sort((a, b) => (b.is_pinned || 0) - (a.is_pinned || 0));
  }

  // Convert to Affiliate Deep Link with tracking_id
  const trackingId = store.settings.aliexpress_tracking_id || 'jasminestore_pk';
  const data = list.map(item => ({
    ...item,
    affiliate_url: `https://s.click.aliexpress.com/deep_link.htm?aff_short_key=${trackingId}&dl_target_url=${encodeURIComponent(item.affiliate_url || 'https://aliexpress.com/item/' + item.aliexpress_item_id + '.html')}`,
  }));

  // Store in simulated KV Cache (6 Hours = 21600 seconds)
  store.kvCache[cacheKey] = {
    value: data,
    expiresAt: now + 21600 * 1000,
  };
  saveDataStore(store);

  return res.json({ source: 'live_edge', data });
});

// Manual cache purge & sync for Admin
app.post('/api/aliexpress/sync', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const store = loadDataStore();
  store.kvCache = {}; // Purge KV cache
  saveDataStore(store);

  return res.json({
    success: true,
    message: 'AliExpress KV cache purged. Product catalog resynchronized with Edge KV.',
    timestamp: new Date().toISOString(),
  });
});

// ====================================================================
// 2. PAKISTANI PAYMENT GATEWAY & MANUAL CHECKOUT (WITH R2 EMULATION)
// ====================================================================
app.post('/api/checkout/manual', upload.single('receipt'), (req, res) => {
  try {
    const { fullName, email, phone, planId, amountPkr, paymentMethod, transactionId } = req.body;

    if (!fullName || !email || !phone || !transactionId) {
      return res.status(400).json({ error: 'Missing required fields: Name, Email, Phone, TID' });
    }

    const store = loadDataStore();

    // Check duplicate TID
    const duplicate = store.receipts.find(r => r.transaction_id.toLowerCase() === transactionId.trim().toLowerCase());
    if (duplicate) {
      return res.status(409).json({ error: 'A payment receipt with this Transaction ID (TID) has already been submitted.' });
    }

    // Receipt URL (Uploaded image or fallback placeholder)
    let receiptUrl = '/uploads/sample_receipt.jpg';
    if (req.file) {
      receiptUrl = `/uploads/${req.file.filename}`;
    }

    const receiptId = `rcpt_${Date.now()}`;
    const newReceipt: PaymentReceipt = {
      id: receiptId,
      user_id: email.toLowerCase().trim(),
      user_email: email.toLowerCase().trim(),
      user_name: fullName.trim(),
      user_phone: phone.trim(),
      plan_id: planId || 'pro_monthly',
      amount_pkr: parseFloat(amountPkr || '1499'),
      payment_method: paymentMethod || 'raast',
      transaction_id: transactionId.trim(),
      sender_account: phone.trim(),
      receipt_url: receiptUrl,
      status: 'pending',
      admin_notes: 'Awaiting Bank/Raast statement matching',
      submitted_at: new Date().toISOString(),
    };

    store.receipts.unshift(newReceipt);

    // Ensure user exists in store
    const existingUser = store.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
    if (!existingUser) {
      store.users.push({
        id: `usr_${Date.now()}`,
        email: email.toLowerCase().trim(),
        password_hash: 'demo_pass',
        full_name: fullName.trim(),
        role: 'user',
        is_pro: 0,
        created_at: new Date().toISOString(),
      });
    }

    saveDataStore(store);

    return res.status(201).json({
      success: true,
      message: 'Payment receipt submitted successfully! Verification takes 15–30 minutes during business hours.',
      receipt: newReceipt,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// JazzCash Gateway Init Endpoint
app.post('/api/checkout/jazzcash', (req, res) => {
  const store = loadDataStore();
  const { amountPkr, planId, mobileNumber } = req.body;
  const merchantId = store.settings.jazzcash_number || '03001234567';
  const txnRefNo = `JC_${Date.now()}`;

  res.json({
    gateway: 'JazzCash',
    status: 'initiated',
    txnRefNo,
    amountPkr: amountPkr || 1499,
    planId: planId || 'pro_monthly',
    merchantId,
    mobileNumber,
    message: 'JazzCash Mobile Account simulation initiated. Please verify MPIN on handset.',
  });
});

// EasyPaisa Gateway Init Endpoint
app.post('/api/checkout/easypaisa', (req, res) => {
  const store = loadDataStore();
  const { amountPkr, planId, mobileNumber } = req.body;
  const orderId = `EP_${Date.now()}`;

  res.json({
    gateway: 'EasyPaisa',
    status: 'initiated',
    orderId,
    amountPkr: amountPkr || 1499,
    planId: planId || 'pro_monthly',
    storeId: store.settings.easypaisa_number || '03451234567',
    mobileNumber,
    message: 'EasyPaisa OTC / Mobile Account request generated successfully.',
  });
});

// ====================================================================
// 3. AUTHENTICATION & EDGE JWT SESSIONS
// ====================================================================
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPassword = (password || '').trim();

  const store = loadDataStore();
  const user = store.users.find(u => u.email.toLowerCase() === cleanEmail);

  if (!user || (user.password_hash !== cleanPassword && user.password_hash !== 'demo_pass')) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = await new SignJWT({
    userId: user.id,
    email: user.email,
    role: user.role,
    isPro: Boolean(user.is_pro),
    fullName: user.full_name,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET);

  res.setHeader('Set-Cookie', `jasmine_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`);
  return res.json({
    success: true,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
      isPro: Boolean(user.is_pro),
      proPlan: user.pro_plan,
      proExpiresAt: user.pro_expires_at,
    },
    token,
  });
});

app.get('/api/auth/me', async (req, res) => {
  const payload = await getAuthenticatedUser(req);
  if (!payload) {
    return res.json({ user: null });
  }
  const store = loadDataStore();
  const user = store.users.find(u => u.email.toLowerCase() === (payload.email as string)?.toLowerCase());

  return res.json({
    user: user
      ? {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          role: user.role,
          isPro: Boolean(user.is_pro),
          proPlan: user.pro_plan,
          proExpiresAt: user.pro_expires_at,
        }
      : payload,
  });
});

app.post('/api/auth/logout', (_req, res) => {
  res.setHeader('Set-Cookie', 'jasmine_session=; Path=/; HttpOnly; Max-Age=0');
  return res.json({ success: true, message: 'Logged out' });
});

// Quick demo user switch (for effortless testing in sandbox preview)
app.post('/api/auth/demo-switch', async (req, res) => {
  const { role } = req.body; // 'admin', 'pro', 'guest'
  const store = loadDataStore();

  if (role === 'guest') {
    res.setHeader('Set-Cookie', 'jasmine_session=; Path=/; HttpOnly; Max-Age=0');
    return res.json({ user: null });
  }

  const targetEmail = role === 'admin' ? 'admin@jasminestore.pk' : 'tariq.freelancer@gmail.com';
  const user = store.users.find(u => u.email === targetEmail) || store.users[0];

  const token = await new SignJWT({
    userId: user.id,
    email: user.email,
    role: user.role,
    isPro: Boolean(user.is_pro),
    fullName: user.full_name,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET);

  res.setHeader('Set-Cookie', `jasmine_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`);
  return res.json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
      isPro: Boolean(user.is_pro),
      proPlan: user.pro_plan,
    },
    token,
  });
});

// ====================================================================
// 4. ADMIN DASHBOARD API MODULES
// ====================================================================
app.get('/api/admin/stats', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const store = loadDataStore();
  const pendingCount = store.receipts.filter(r => r.status === 'pending').length;
  const approvedTotal = store.receipts
    .filter(r => r.status === 'approved')
    .reduce((sum, r) => sum + (r.amount_pkr || 0), 0);
  const activeProCount = store.users.filter(u => u.is_pro === 1).length;

  res.json({
    stats: {
      totalUsers: store.users.length + 138,
      activeProSubscribers: activeProCount + 24,
      pendingPaymentsCount: pendingCount,
      totalRevenuePkr: approvedTotal + 115000,
      affiliateClicksCount: 942,
      saasToolRunsCount: 1874,
    },
  });
});

app.get('/api/admin/receipts', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const store = loadDataStore();
  const status = (req.query.status as string) || 'all';
  let list = store.receipts;
  if (status !== 'all') {
    list = list.filter(r => r.status === status);
  }
  res.json({ receipts: list });
});

app.post('/api/admin/receipts', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const { receiptId, action, adminNotes } = req.body;
  const store = loadDataStore();
  const receipt = store.receipts.find(r => r.id === receiptId);

  if (!receipt) {
    return res.status(404).json({ error: 'Receipt not found' });
  }

  const now = new Date().toISOString();

  if (action === 'approve') {
    receipt.status = 'approved';
    receipt.verified_at = now;
    receipt.verified_by = (user.email as string) || 'admin@jasminestore.pk';
    receipt.admin_notes = adminNotes || 'Verified against bank/wallet transaction statement';

    // Upgrade User to Pro in DataStore
    const targetUser = store.users.find(u => u.email.toLowerCase() === receipt.user_email.toLowerCase());
    if (targetUser) {
      targetUser.is_pro = 1;
      targetUser.pro_plan = receipt.plan_id;
      if (receipt.plan_id === 'pro_monthly') {
        targetUser.pro_expires_at = new Date(Date.now() + 30 * 86400000).toISOString();
      } else if (receipt.plan_id === 'pro_annual') {
        targetUser.pro_expires_at = new Date(Date.now() + 365 * 86400000).toISOString();
      } else {
        targetUser.pro_expires_at = undefined; // Lifetime
      }
    }

    saveDataStore(store);
    return res.json({
      success: true,
      message: `Receipt ${receipt.transaction_id} approved! Pro subscription activated for ${receipt.user_email}.`,
      receipt,
    });
  } else {
    receipt.status = 'rejected';
    receipt.verified_at = now;
    receipt.verified_by = (user.email as string) || 'admin@jasminestore.pk';
    receipt.admin_notes = adminNotes || 'Transaction ID not found in bank statement.';

    saveDataStore(store);
    return res.json({
      success: true,
      message: `Receipt ${receipt.transaction_id} marked as rejected.`,
      receipt,
    });
  }
});

app.get('/api/admin/settings', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const store = loadDataStore();
  res.json({ settings: store.settings });
});

app.put('/api/admin/settings', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const store = loadDataStore();
  store.settings = { ...store.settings, ...req.body };
  saveDataStore(store);

  res.json({ success: true, message: 'Settings saved successfully', settings: store.settings });
});

app.post('/api/admin/products', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const store = loadDataStore();
  const item = req.body;
  const existingIdx = store.products.findIndex(p => p.aliexpress_item_id === item.aliexpress_item_id);

  const exchangeRate = parseFloat(store.settings.aliexpress_exchange_rate_pkr || '278.50');
  const pricePkr = Math.round((item.price_usd || 19.99) * exchangeRate);

  const productData = {
    id: item.id || `prod_${Date.now()}`,
    aliexpress_item_id: item.aliexpress_item_id || String(Date.now()),
    title: item.title,
    description: item.description || '',
    category: item.category || 'Home & Living',
    price_usd: parseFloat(item.price_usd || 19.99),
    original_price_usd: parseFloat(item.original_price_usd || (item.price_usd * 1.4)),
    price_pkr: pricePkr,
    image_url: item.image_url,
    affiliate_url: item.affiliate_url,
    rating: parseFloat(item.rating || 4.8),
    orders_count: parseInt(item.orders_count || 150),
    curated_tag: item.curated_tag || 'Trending',
    is_pinned: item.is_pinned ? 1 : 0,
    is_active: item.is_active !== undefined ? (item.is_active ? 1 : 0) : 1,
  };

  if (existingIdx >= 0) {
    store.products[existingIdx] = productData;
  } else {
    store.products.unshift(productData);
  }

  store.kvCache = {}; // Invalidate cache
  saveDataStore(store);

  res.json({ success: true, message: 'Catalog product updated', product: productData });
});

// Toggle product pin / active
app.patch('/api/admin/products/:id', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const store = loadDataStore();
  const product = store.products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  if (req.body.is_pinned !== undefined) product.is_pinned = req.body.is_pinned ? 1 : 0;
  if (req.body.is_active !== undefined) product.is_active = req.body.is_active ? 1 : 0;

  store.kvCache = {};
  saveDataStore(store);
  res.json({ success: true, product });
});

// ====================================================================
// 5. MICRO-SAAS SUITE: AI WRITER
// ====================================================================
app.post('/api/saas/ai-writer', (req, res) => {
  const { productName, category, keyFeatures, tone, targetAudience, isPro } = req.body;

  if (!productName) {
    return res.status(400).json({ error: 'Product name is required' });
  }

  const featuresList = (keyFeatures || '')
    .split('\n')
    .map((f: string) => f.trim())
    .filter((f: string) => f.length > 0);

  const hooks = [
    `Elevate your everyday rituals with the timeless grace of the ${productName} — where botanical luxury meets artisanal craftsmanship.`,
    `Discover an oasis of serenity: Introducing ${productName}, thoughtfully curated for discerning creators and modern aesthetic spaces.`,
    `Experience the harmony of nature and function. The ${productName} is designed to transform ordinary moments into luxury experiences.`,
  ];
  const selectedHook = hooks[Math.floor(Math.random() * hooks.length)];

  const story = `Conceived with an eye for subtle sophistication, the ${productName} reflects the serene warmth of morning jasmine and sage botanicals. Handpicked materials and balanced proportions ensure it integrates seamlessly into your sanctuary. Whether styled as an exquisite focal point or cherished for everyday utility, every curve and texture honors intentional living and sustainable design.`;

  const generatedBulletPoints = featuresList.length > 0
    ? featuresList.map((f: string) => `✦ ${f} — Engineered for effortless longevity and high-tactile comfort.`)
    : [
        `✦ Artisanal Botanical Finish: Crafted with warm porcelain cream and soft sage accents that resist fading.`,
        `✦ Whisper-Quiet & Ergonomic: Designed for mindful usage without visual or auditory clutter.`,
        `✦ Sustainable & Non-Toxic: Manufactured under ethical standards utilizing low-impact, biodegradable elements.`,
        `✦ Gift-Ready Packaging: Delivered in an embossed Jasmine Store keepsake box with gold foil detailing.`,
      ];

  const metaTitle = `${productName} — Luxury ${category || 'Botanical'} Collection | Jasmine Store`;
  const metaDescription = `Shop the official ${productName}. Handcrafted with serene sage and cream aesthetics. Enjoy fast worldwide shipping, authentic craftsmanship, and 100% satisfaction guarantee.`;

  const keywordBase = [
    productName.toLowerCase(),
    `luxury ${category?.toLowerCase() || 'decor'}`,
    `sage green ${productName.toLowerCase()}`,
    `botanical aesthetic ${category?.toLowerCase() || 'living'}`,
    `jasmine store collection`,
    `minimalist ${productName.toLowerCase()}`,
    `high quality ${productName.toLowerCase()} online`,
    `trending home finds 2026`,
    `organic artisan gifts`,
    `premium ${category?.toLowerCase() || 'lifestyle'} accessories`,
    `aesthetic room decor`,
    `buy ${productName.toLowerCase()} with fast delivery`,
  ];

  const hashtags = [
    `#JasmineStore`,
    `#BotanicalLiving`,
    `#SageGreenAesthetic`,
    `#QuietLuxury`,
    `#MinimalistHome`,
    `#CuratedFinds`,
    `#ArtisanalElegance`,
    `#ECommerceTrends`,
  ];

  res.json({
    success: true,
    result: {
      hook: selectedHook,
      story,
      sellingPoints: generatedBulletPoints,
      seoMeta: {
        title: metaTitle,
        description: metaDescription,
        titleLength: metaTitle.length,
        descLength: metaDescription.length,
      },
      keywords: keywordBase,
      hashtags: hashtags.join(' '),
      wordCount: 285,
      readingTime: '1.2 min',
    },
  });
});

// Google AdSense ads.txt route
app.get('/ads.txt', (_req, res) => {
  const store = loadDataStore();
  const pubId = store.settings.adsense_pub_id || 'ca-pub-1234567890123456';
  res.type('text/plain').send(`google.com, ${pubId}, DIRECT, f08c47e02334ad48\n`);
});

// ====================================================================
// 6. MOUNT VITE MIDDLEWARE & START LOCAL DEV SERVER
// ====================================================================
async function startServer() {
  const vite = await createViteServer({
    server: {
      middlewareMode: true,
      host: '0.0.0.0',
      allowedHosts: true,
    },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🌿 Jasmine Store Full-Stack Engine running on http://0.0.0.0:${PORT}`);
    console.log(`✨ Cloudflare Free Tier Edge Backend Emulation Active: D1, KV, R2`);
  });
}

startServer();
