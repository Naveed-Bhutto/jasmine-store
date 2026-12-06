-- ====================================================================
-- CLOUDFLARE D1 (SQLITE) SCHEMA MIGRATION: 0001_initial_schema.sql
-- Jasmine Store: Luxury Botanical E-Commerce & Micro-SaaS Portal
-- Zero-Cost Cloudflare Free Tier Architecture ($0/month)
-- ====================================================================

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user', -- 'user' or 'admin'
  is_pro INTEGER NOT NULL DEFAULT 0,  -- 0 = Free, 1 = Pro Subscriber
  pro_plan TEXT,                      -- 'pro_monthly', 'pro_annual', 'pro_lifetime'
  pro_expires_at TEXT,                -- ISO 8601 Timestamp
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- 2. SAAS SUBSCRIPTIONS TABLE
CREATE TABLE IF NOT EXISTS saas_subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  user_email TEXT NOT NULL,
  plan_id TEXT NOT NULL,              -- 'pro_monthly', 'pro_annual', 'pro_lifetime'
  amount_pkr REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'active', -- 'active', 'expired', 'cancelled'
  starts_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TEXT,                    -- NULL for lifetime plan
  payment_receipt_id TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON saas_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON saas_subscriptions(status);

-- 3. PAKISTANI PAYMENT RECEIPTS TABLE (MANUAL & GATEWAY TRANSACTIONS)
CREATE TABLE IF NOT EXISTS payment_receipts (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  user_email TEXT NOT NULL,
  user_name TEXT NOT NULL,
  user_phone TEXT NOT NULL,
  plan_id TEXT NOT NULL,              -- 'pro_monthly', 'pro_annual', 'pro_lifetime'
  amount_pkr REAL NOT NULL,
  payment_method TEXT NOT NULL,       -- 'raast', 'jazzcash', 'easypaisa', 'bank_transfer', 'nayapay', 'sadapay'
  transaction_id TEXT UNIQUE NOT NULL, -- Bank / Mobile Wallet TID
  sender_account TEXT,                -- Sender mobile number or bank account title
  receipt_url TEXT NOT NULL,          -- Cloudflare R2 object key or public URL
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  admin_notes TEXT,
  submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  verified_at TEXT,
  verified_by TEXT
);

CREATE INDEX IF NOT EXISTS idx_receipts_status ON payment_receipts(status);
CREATE INDEX IF NOT EXISTS idx_receipts_email ON payment_receipts(user_email);
CREATE INDEX IF NOT EXISTS idx_receipts_tid ON payment_receipts(transaction_id);

-- 4. FEATURED AFFILIATE PRODUCTS TABLE (ALIEXPRESS CATALOG)
CREATE TABLE IF NOT EXISTS featured_products (
  id TEXT PRIMARY KEY,
  aliexpress_item_id TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,             -- 'Home & Living', 'Jewelry & Watches', 'Beauty & Health', 'Tech & Workspace', 'Kitchen & Dining'
  price_usd REAL NOT NULL,
  original_price_usd REAL,
  price_pkr REAL NOT NULL,
  image_url TEXT NOT NULL,
  affiliate_url TEXT NOT NULL,
  rating REAL NOT NULL DEFAULT 4.8,
  orders_count INTEGER NOT NULL DEFAULT 240,
  curated_tag TEXT DEFAULT 'Trending', -- 'Trending', 'Best Seller', 'Editor Pick', 'Botanical Pick'
  is_pinned INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_products_category ON featured_products(category);
CREATE INDEX IF NOT EXISTS idx_products_pinned ON featured_products(is_pinned);
CREATE INDEX IF NOT EXISTS idx_products_active ON featured_products(is_active);

-- 5. SITE SETTINGS TABLE (DYNAMIC RUNTIME CONFIG)
CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  description TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. AFFILIATE CLICKS & CONVERSION AUDIT LOG
CREATE TABLE IF NOT EXISTS affiliate_clicks (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  product_title TEXT,
  target_url TEXT NOT NULL,
  user_ip_hash TEXT,
  user_agent TEXT,
  referrer TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7. TOOL USAGE LOGS (FREEMIUM RATE LIMITING & TELEMETRY)
CREATE TABLE IF NOT EXISTS tool_usage_logs (
  id TEXT PRIMARY KEY,
  tool_name TEXT NOT NULL,            -- 'ai_writer', 'tax_calc', 'image_compressor'
  user_id TEXT,
  ip_hash TEXT NOT NULL,
  usage_date TEXT NOT NULL,           -- YYYY-MM-DD
  is_pro INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tool_usage ON tool_usage_logs(ip_hash, usage_date, tool_name);

-- ====================================================================
-- SEED INITIAL SYSTEM DEFAULTS & INITIAL ADMIN ACCOUNT
-- Admin Email: admin@jasminestore.pk
-- Admin Password: JasmineAdmin2026! (PBKDF2/SHA-256 Web Crypto Hash)
-- ====================================================================

INSERT OR IGNORE INTO site_settings (key, value, description) VALUES
('adsense_pub_id', 'ca-pub-1234567890123456', 'Google AdSense Publisher ID for display banners'),
('adsense_enabled', 'true', 'Global AdSense display toggle (automatically hidden for Pro users)'),
('aliexpress_app_key', '50123456', 'AliExpress Open Platform Application Key'),
('aliexpress_tracking_id', 'jasminestore_pk', 'AliExpress Affiliate Partner Tracking ID'),
('aliexpress_exchange_rate_pkr', '278.50', 'USD to PKR conversion rate for product pricing'),
('raast_id', '03001234567', 'Admin Raast Instant SBP Transfer ID'),
('raast_title', 'Jasmine Store Official', 'Admin Raast Account Title'),
('bank_title', 'Jasmine Store PK (Pvt) Ltd', 'Admin Bank Account Title'),
('bank_name', 'Bank Alfalah Islamic', 'Admin Bank Name'),
('bank_iban', 'PK36ALFH0001001001234567', 'Admin Pakistani IBAN for wire transfers'),
('jazzcash_number', '03001234567', 'JazzCash Merchant / Mobile Wallet Number'),
('easypaisa_number', '03451234567', 'EasyPaisa Merchant / Mobile Wallet Number'),
('pro_monthly_pkr', '1499', 'Monthly Pro Subscription Price in PKR'),
('pro_annual_pkr', '9999', 'Annual Pro Subscription Price in PKR'),
('pro_lifetime_pkr', '14999', 'Lifetime VIP Pro Subscription Price in PKR');
