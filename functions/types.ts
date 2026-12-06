// ====================================================================
// Cloudflare Pages Functions Edge Bindings & Type Definitions
// ====================================================================

export interface Env {
  // Cloudflare D1 Database binding
  DB: D1Database;

  // Cloudflare KV Namespace for 6-hour caching
  KV_CACHE: KVNamespace;

  // Cloudflare R2 Bucket for Pakistani Payment Receipt Screenshots
  R2_RECEIPTS: R2Bucket;

  // Secrets & Environment Variables
  ENVIRONMENT?: string;
  SITE_URL?: string;
  JWT_SECRET?: string;
  ALIEXPRESS_APP_KEY?: string;
  ALIEXPRESS_APP_SECRET?: string;
  ALIEXPRESS_TRACKING_ID?: string;
  ADSENSE_PUB_ID?: string;

  // Pakistani Payment Gateway Credentials
  JAZZCASH_MERCHANT_ID?: string;
  JAZZCASH_PASSWORD?: string;
  JAZZCASH_SALT?: string;
  EASYPAISA_STORE_ID?: string;
  EASYPAISA_HASHKEY?: string;
}

export interface JWTPayloadUser {
  userId: string;
  email: string;
  role: 'user' | 'admin';
  isPro: boolean;
  proExpiresAt?: string | null;
}
