import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '../data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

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
  password_hash: string;
  full_name: string;
  role: 'user' | 'admin';
  is_pro: number;
  pro_plan?: string;
  pro_expires_at?: string;
  created_at: string;
}

export interface DataStore {
  users: User[];
  receipts: PaymentReceipt[];
  products: Product[];
  settings: Record<string, string>;
  kvCache: Record<string, { value: any; expiresAt: number }>;
}

function getDefaultData(): DataStore {
  return {
    users: [
      {
        id: 'usr_admin_01',
        email: 'admin@jasminestore.pk',
        password_hash: 'JasmineAdmin2026!',
        full_name: 'Jasmine Store Admin',
        role: 'admin',
        is_pro: 1,
        created_at: new Date().toISOString(),
      },
      {
        id: 'usr_demo_02',
        email: 'tariq.freelancer@gmail.com',
        password_hash: 'demo_pass',
        full_name: 'Tariq Mansoor',
        role: 'user',
        is_pro: 1,
        pro_plan: 'pro_annual',
        pro_expires_at: new Date(Date.now() + 365 * 86400000).toISOString(),
        created_at: new Date().toISOString(),
      },
      {
        id: 'usr_demo_03',
        email: 'ayesha.creator@yahoo.com',
        password_hash: 'demo_pass',
        full_name: 'Ayesha Khan',
        role: 'user',
        is_pro: 0,
        created_at: new Date().toISOString(),
      }
    ],
    receipts: [
      {
        id: 'rcpt_1731600000001',
        user_id: 'ayesha.creator@yahoo.com',
        user_email: 'ayesha.creator@yahoo.com',
        user_name: 'Ayesha Khan',
        user_phone: '0301-4455667',
        plan_id: 'pro_monthly',
        amount_pkr: 1499,
        payment_method: 'raast',
        transaction_id: 'RST-99281034',
        sender_account: '03014455667',
        receipt_url: 'https://images.unsplash.com/photo-1554415707-9e4c2c2f6277?w=800&auto=format&fit=crop&q=80',
        status: 'pending',
        admin_notes: 'Awaiting Bank/Raast statement matching',
        submitted_at: new Date(Date.now() - 3600000 * 2).toISOString(),
      },
      {
        id: 'rcpt_1731600000002',
        user_id: 'bilal.dropshipper@gmail.com',
        user_email: 'bilal.dropshipper@gmail.com',
        user_name: 'Bilal Ahmed',
        user_phone: '0321-8899001',
        plan_id: 'pro_annual',
        amount_pkr: 9999,
        payment_method: 'jazzcash',
        transaction_id: 'JC-44110293',
        sender_account: '03218899001',
        receipt_url: 'https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=800&auto=format&fit=crop&q=80',
        status: 'pending',
        admin_notes: 'JazzCash reference verification in progress',
        submitted_at: new Date(Date.now() - 3600000 * 5).toISOString(),
      },
      {
        id: 'rcpt_1731600000003',
        user_id: 'tariq.freelancer@gmail.com',
        user_email: 'tariq.freelancer@gmail.com',
        user_name: 'Tariq Mansoor',
        user_phone: '0333-1122334',
        plan_id: 'pro_annual',
        amount_pkr: 9999,
        payment_method: 'bank_transfer',
        transaction_id: 'ALF-88129031',
        sender_account: 'PK36ALFH0001001001234567',
        receipt_url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80',
        status: 'approved',
        admin_notes: 'Matched with Bank Alfalah deposit statement',
        submitted_at: new Date(Date.now() - 86400000 * 2).toISOString(),
        verified_at: new Date(Date.now() - 86400000 * 2 + 1800000).toISOString(),
        verified_by: 'admin@jasminestore.pk',
      }
    ],
    products: [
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
        is_active: 1,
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
        is_active: 1,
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
        is_active: 1,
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
        is_active: 1,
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
        is_active: 1,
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
        is_active: 1,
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
        is_active: 1,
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
        is_active: 1,
      }
    ],
    settings: {
      adsense_pub_id: 'ca-pub-1234567890123456',
      adsense_enabled: 'true',
      aliexpress_app_key: '50123456',
      aliexpress_tracking_id: 'jasminestore_pk',
      aliexpress_exchange_rate_pkr: '278.50',
      raast_id: '03001234567',
      raast_title: 'Jasmine Store Official',
      bank_title: 'Jasmine Store PK (Pvt) Ltd',
      bank_name: 'Bank Alfalah Islamic',
      bank_iban: 'PK36ALFH0001001001234567',
      jazzcash_number: '03001234567',
      easypaisa_number: '03451234567',
      pro_monthly_pkr: '1499',
      pro_annual_pkr: '9999',
      pro_lifetime_pkr: '14999',
    },
    kvCache: {},
  };
}

export function loadDataStore(): DataStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const initial = getDefaultData();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error loading data store, using defaults:', err);
    return getDefaultData();
  }
}

export function saveDataStore(data: DataStore): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving data store:', err);
  }
}
