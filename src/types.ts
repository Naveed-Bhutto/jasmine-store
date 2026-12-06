export interface Product {
  id: string;
  aliexpress_item_id: string;
  title: string;
  description: string;
  category: string;
  price_usd: number;
  original_price_usd: number;
  price_pkr: number;
  image_url: string;
  affiliate_url: string;
  rating: number;
  orders_count: number;
  curated_tag: string;
  is_pinned: number;
  is_active: number;
}

export interface PaymentReceipt {
  id: string;
  user_id: string;
  user_email: string;
  user_name: string;
  user_phone: string;
  plan_id: string;
  amount_pkr: number;
  payment_method: string;
  transaction_id: string;
  sender_account: string;
  receipt_url: string;
  status: 'pending' | 'approved' | 'rejected';
  admin_notes: string;
  submitted_at: string;
  verified_at?: string;
  verified_by?: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'user' | 'admin';
  isPro: boolean;
  proPlan?: string;
  proExpiresAt?: string;
}

export interface SiteSettings {
  adsense_pub_id: string;
  adsense_enabled: string;
  aliexpress_app_key: string;
  aliexpress_tracking_id: string;
  aliexpress_exchange_rate_pkr: string;
  raast_id: string;
  raast_title: string;
  bank_title: string;
  bank_name: string;
  bank_iban: string;
  jazzcash_number: string;
  easypaisa_number: string;
  pro_monthly_pkr: string;
  pro_annual_pkr: string;
  pro_lifetime_pkr: string;
  [key: string]: string;
}

export interface AdminStats {
  totalUsers: number;
  activeProSubscribers: number;
  pendingPaymentsCount: number;
  totalRevenuePkr: number;
  affiliateClicksCount: number;
  saasToolRunsCount: number;
}
