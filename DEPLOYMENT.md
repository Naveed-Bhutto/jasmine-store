# Jasmine Store — Production Deployment & Operations Manual
**Architecture:** Cloudflare Free Tier ($0/month) — Cloudflare Pages, Pages Functions, D1 SQLite, KV Cache, and R2 Object Storage.

---

## Part A: Step-by-Step Zero-Cost Deployment Guide

### 1. Logo Preparation & Git Repository
1. Verify that the official emblem is located at `/public/logo.png`.
2. Initialize Git and commit the codebase:
   ```bash
   git init
   git add .
   git commit -m "feat: complete Jasmine Store e-commerce & micro-saas portal"
   git branch -M main
   git remote add origin https://github.com/<your-username>/jasmine-store.git
   git push -u origin main
   ```

### 2. Cloudflare Free Tier Infrastructure Setup
Log in to your free [Cloudflare Dashboard](https://dash.cloudflare.com) and authenticate the Wrangler CLI:
```bash
npm install -g wrangler
wrangler login
```

Create the three required free-tier resources:
```bash
# 1. Cloudflare D1 Serverless Database (5M row reads & 100k writes/day free)
wrangler d1 create jasmine-store-d1

# 2. Cloudflare KV Namespace (100k reads/day free for 6-hour AliExpress caching)
wrangler kv:namespace create KV_CACHE

# 3. Cloudflare R2 Bucket (10 GB storage free for Pakistani payment receipt screenshots)
wrangler r2 bucket create jasmine-store-receipts
```

Update your `wrangler.toml` file with the generated `database_id` and `kv_id`.

### 3. Run the Initial SQL Schema Migration
Execute the migration script against your remote production Cloudflare D1 database:
```bash
wrangler d1 execute jasmine-store-d1 --remote --file=./migrations/0001_initial_schema.sql
```
*This provisions tables for `users`, `saas_subscriptions`, `payment_receipts`, `featured_products`, and `site_settings`, along with default configuration values.*

### 4. Connect GitHub to Cloudflare Pages
1. Go to **Compute (Workers & Pages)** > **Create Application** > **Pages** > **Connect to Git**.
2. Select your `jasmine-store` repository.
3. Configure the build parameters:
   - **Framework Preset:** None / Custom
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Root directory:** `/`
4. Bind Environment Variables under **Settings > Environment variables**:
   - `JWT_SECRET`: Random 64-character string for edge JWT verification.
   - `ALIEXPRESS_APP_KEY`: Your AliExpress Open Platform Client ID.
   - `ALIEXPRESS_APP_SECRET`: Your AliExpress Open Platform Secret.
   - `ALIEXPRESS_TRACKING_ID`: Your AliExpress affiliate tracking code (e.g. `jasminestore_pk`).
   - `ADSENSE_PUB_ID`: Your Google AdSense publisher ID (`ca-pub-XXXXXXXXXXXXXXXX`).
   - `JAZZCASH_MERCHANT_ID`, `JAZZCASH_PASSWORD`, `JAZZCASH_SALT`: Optional JazzCash merchant keys.
   - `EASYPAISA_STORE_ID`, `EASYPAISA_HASHKEY`: Optional EasyPaisa store keys.
5. Bind Cloudflare Resources under **Settings > Functions**:
   - D1 Database: Variable `DB` bound to `jasmine-store-d1`.
   - KV Namespace: Variable `KV_CACHE` bound to `KV_CACHE`.
   - R2 Bucket: Variable `R2_RECEIPTS` bound to `jasmine-store-receipts`.
6. Click **Save and Deploy**. Cloudflare Pages will build and deploy your site to `https://jasmine-store.pages.dev` with global SSL.

### 5. Custom Domain & Google AdSense Verification
1. Under **Custom domains**, add your domain (e.g. `jasminestore.pk`).
2. Cloudflare automatically provisions a free universal SSL certificate and sets up zero-trust DNS.
3. Confirm that `https://jasminestore.pk/ads.txt` is accessible and displays:
   ```text
   google.com, ca-pub-1234567890123456, DIRECT, f08c47e02334ad48
   ```

---

## Part B: Ongoing Maintenance & Operations Guide

### 1. Daily Pakistani Payment Approval Queue Routine
- Access the Admin Portal at `/admin`.
- Log in using your admin credentials (`admin@jasminestore.pk` / `JasmineAdmin2026!`).
- Navigate to **Payment Approvals**:
  1. Click **"View Screenshot"** to preview the customer's payment receipt image loaded directly from Cloudflare R2.
  2. Cross-reference the Transaction ID (TID) and amount against your Bank Alfalah / Raast / JazzCash / EasyPaisa statement.
  3. Click **"Approve"**: Cloudflare D1 immediately marks the receipt as approved, sets `is_pro = 1` for the customer, creates an active subscription record, and automatically removes all Google AdSense display ads from their session.
  4. If payment cannot be matched, click **"Reject"** and enter a note (e.g., *"TID not found on bank statement"*).

### 2. Refreshing AliExpress Trending Products & Purging Edge Cache
- Seasonal updates (Ramadan, Eid, Summer, Winter):
  1. In `/admin`, open **Affiliate Catalog Control**.
  2. Click **"Add Affiliate Product"** and provide the AliExpress item ID, title, category, price USD, image URL, and curated tag.
  3. Toggle **"Pin to Home"** for seasonal flagship items.
  4. Click **"Sync KV Cache"** to purge edge cache and distribute the fresh catalog across all 300+ Cloudflare edge data centers.

### 3. Monitoring Cloudflare Free Tier Quotas ($0/month Optimization)
Review Cloudflare analytics monthly to verify you remain safely within free allowances:
- **Workers/Pages Functions:** 100,000 requests/day ($0 cost).
- **Cloudflare D1:** 5 Million row reads/day & 100,000 row writes/day ($0 cost).
- **Cloudflare KV:** 100,000 reads/day and 1,000 writes/day ($0 cost).
- **Cloudflare R2:** 10 GB stored data/month, 1M Class A operations, 10M Class B operations, and **$0 egress fees** ($0 cost).

### 4. Backing Up the Cloudflare D1 SQLite Database
Run this single command weekly or monthly to export a full SQL database backup:
```bash
wrangler d1 export jasmine-store-d1 --remote --output=./backups/backup_$(date +%F).sql
```
To restore if ever needed:
```bash
wrangler d1 execute jasmine-store-d1 --remote --file=./backups/backup_YYYY-MM-DD.sql
```
