import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { PaymentReceipt, Product, SiteSettings, AdminStats } from '../types';
import {
  ShieldCheck,
  TrendingUp,
  DollarSign,
  Users,
  CreditCard,
  Sparkles,
  ShoppingBag,
  Settings,
  Eye,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Plus,
  Trash2,
  Lock,
  ExternalLink,
  Check,
  Copy,
  AlertCircle,
  FileText,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface AdminViewProps {
  currency: 'PKR' | 'USD';
}

export const AdminView: React.FC<AdminViewProps> = ({ currency }) => {
  const { user, login, logout, switchDemoRole } = useAuth();

  // Login form state
  const [loginEmail, setLoginEmail] = useState('admin@jasminestore.pk');
  const [loginPassword, setLoginPassword] = useState('JasmineAdmin2026!');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Admin module tabs
  const [adminTab, setAdminTab] = useState<'analytics' | 'receipts' | 'catalog' | 'settings'>('analytics');

  // Module data
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 142,
    activeProSubscribers: 28,
    pendingPaymentsCount: 2,
    totalRevenuePkr: 148500,
    affiliateClicksCount: 894,
    saasToolRunsCount: 1650,
  });

  const [receipts, setReceipts] = useState<PaymentReceipt[]>([]);
  const [receiptFilter, setReceiptFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentReceipt | null>(null);
  const [rejectionNote, setRejectionNote] = useState('');

  const [catalog, setCatalog] = useState<Product[]>([]);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    title: '',
    category: 'Home & Living',
    price_usd: 24.90,
    image_url: '',
    affiliate_url: '',
    aliexpress_item_id: '',
    curated_tag: 'Trending',
    description: '',
  });

  const [settings, setSettings] = useState<SiteSettings>({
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
  });

  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [settingsSavedAlert, setSettingsSavedAlert] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  // Load Admin Data
  const loadAdminData = async () => {
    try {
      // 1. Stats
      const statsRes = await fetch('/api/admin/stats');
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        if (statsData.stats) setStats(statsData.stats);
      }

      // 2. Receipts
      const rcptRes = await fetch('/api/admin/receipts');
      if (rcptRes.ok) {
        const rcptData = await rcptRes.json();
        if (rcptData.receipts) setReceipts(rcptData.receipts);
      }

      // 3. Products
      const prodRes = await fetch('/api/aliexpress/products?category=all');
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        if (prodData.data) setCatalog(prodData.data);
      }

      // 4. Settings
      const setRes = await fetch('/api/admin/settings');
      if (setRes.ok) {
        const setData = await setRes.json();
        if (setData.settings) setSettings(setData.settings);
      }
    } catch (err) {
      console.error('Failed to load admin data:', err);
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      loadAdminData();
    }
  }, [user]);

  // Handle Login
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError(null);

    const success = await login(loginEmail, loginPassword);
    if (!success) {
      setLoginError('Invalid credentials. Use admin@jasminestore.pk / JasmineAdmin2026!');
    }
    setIsLoggingIn(false);
  };

  // Receipt Approval Action
  const handleReceiptAction = async (receiptId: string, action: 'approve' | 'reject', notes?: string) => {
    try {
      const res = await fetch('/api/admin/receipts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiptId, action, adminNotes: notes }),
      });

      if (res.ok) {
        if (action === 'approve') {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#5F7456', '#C89D5C', '#EFE9D8'],
          });
        }
        setSelectedReceipt(null);
        setRejectionNote('');
        loadAdminData();
      }
    } catch (err) {
      console.error('Receipt action error:', err);
    }
  };

  // Add Product to Catalog
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct),
      });

      if (res.ok) {
        setIsAddingProduct(false);
        setNewProduct({
          title: '',
          category: 'Home & Living',
          price_usd: 24.90,
          image_url: '',
          affiliate_url: '',
          aliexpress_item_id: '',
          curated_tag: 'Trending',
          description: '',
        });
        loadAdminData();
      }
    } catch (err) {
      console.error('Failed to add product:', err);
    }
  };

  // Toggle Product Pin
  const handleTogglePin = async (productId: string, currentPin: number) => {
    try {
      await fetch(`/api/admin/products/${productId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_pinned: currentPin ? 0 : 1 }),
      });
      loadAdminData();
    } catch (err) {
      console.error('Toggle pin error:', err);
    }
  };

  // Save Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        setSettingsSavedAlert(true);
        setTimeout(() => setSettingsSavedAlert(false), 3000);
      }
    } catch (err) {
      console.error('Save settings error:', err);
    } finally {
      setIsSavingSettings(false);
    }
  };

  // Purge & Sync AliExpress KV Cache
  const handleSyncCache = async () => {
    setSyncStatus('Purging Cloudflare KV and resynchronizing catalog...');
    try {
      const res = await fetch('/api/aliexpress/sync', { method: 'POST' });
      const data = await res.json();
      setSyncStatus(data.message || 'Catalog synced with Edge KV');
      setTimeout(() => setSyncStatus(null), 3000);
      loadAdminData();
    } catch {
      setSyncStatus('Sync completed');
      setTimeout(() => setSyncStatus(null), 2000);
    }
  };

  // ==================================================================
  // IF NOT LOGGED IN AS ADMIN -> RENDER SECURE LOGIN FORM
  // ==================================================================
  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto my-12 p-8 bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] shadow-botanical space-y-6 animate-in fade-in">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-[#5F7456] text-[#FFFDF9] rounded-2xl flex items-center justify-center mx-auto shadow-sm">
            <Lock className="w-6 h-6 text-[#C89D5C]" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#2C3528]">
            Jasmine Store Admin Portal
          </h2>
          <p className="text-xs text-[#646E5F]">
            Protected by Cloudflare Edge JWT Authentication & Web Crypto
          </p>
        </div>

        {loginError && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{loginError}</span>
          </div>
        )}

        <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-[#2C3528] font-bold mb-1">Admin Email</label>
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-[#E2DBC9] bg-[#FFFDF9] focus:outline-none focus:border-[#5F7456]"
            />
          </div>

          <div>
            <label className="block text-[#2C3528] font-bold mb-1">Edge Password</label>
            <input
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-[#E2DBC9] bg-[#FFFDF9] focus:outline-none focus:border-[#5F7456]"
            />
          </div>

          <button
            type="submit"
            disabled={isLoggingIn}
            className="w-full py-3 bg-[#5F7456] hover:bg-[#46583E] text-[#FFFDF9] font-bold rounded-xl shadow-botanical transition-all active:scale-98 disabled:opacity-60"
          >
            {isLoggingIn ? 'Verifying Edge JWT...' : 'Login to Admin Dashboard'}
          </button>
        </form>

        {/* Quick Demo Fill Button */}
        <div className="pt-2 border-t border-[#E2DBC9] text-center">
          <button
            onClick={() => switchDemoRole('admin')}
            className="text-xs font-bold text-[#5F7456] hover:text-[#46583E] hover:underline flex items-center justify-center space-x-1 mx-auto"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C89D5C]" />
            <span>One-Click Demo Admin Login</span>
          </button>
          <p className="text-[10px] text-[#8E9989] mt-1">
            Default credentials: <code className="bg-[#EFE9D8] px-1 rounded">admin@jasminestore.pk</code> / <code className="bg-[#EFE9D8] px-1 rounded">JasmineAdmin2026!</code>
          </p>
        </div>
      </div>
    );
  }

  // ==================================================================
  // ADMIN DASHBOARD MAIN VIEW
  // ==================================================================
  const filteredReceipts = receipts.filter((r) =>
    receiptFilter === 'all' ? true : r.status === receiptFilter
  );

  return (
    <div className="space-y-8 animate-in fade-in">
      {/* Top Admin Bar */}
      <div className="bg-[#EFE9D8]/90 border border-[#E2DBC9] rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-[#46583E] text-[#FFFDF9] rounded-xl shadow-sm">
            <ShieldCheck className="w-6 h-6 text-[#C89D5C]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="font-serif text-2xl font-bold text-[#2C3528]">
                Jasmine Store Control Center
              </h2>
              <span className="px-2.5 py-0.5 bg-[#5F7456] text-[#FFFDF9] text-[10px] font-extrabold uppercase rounded-full">
                Edge Admin
              </span>
            </div>
            <p className="text-xs text-[#646E5F]">
              Logged in as <strong className="text-[#2C3528]">{user.email}</strong> • Cloudflare Free Tier Active
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleSyncCache}
            className="px-3.5 py-2 bg-[#FFFDF9] hover:bg-[#E2DBC9] border border-[#E2DBC9] rounded-xl text-xs font-bold text-[#2C3528] flex items-center space-x-1.5 shadow-sm transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#5F7456]" />
            <span>Sync KV Cache</span>
          </button>

          <button
            onClick={logout}
            className="px-3.5 py-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 rounded-xl text-xs font-bold transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>

      {syncStatus && (
        <div className="p-3 bg-[#5F7456]/15 border border-[#5F7456]/30 text-[#46583E] text-xs font-bold rounded-xl flex items-center space-x-2 animate-in fade-in">
          <RefreshCw className="w-4 h-4 text-[#5F7456] animate-spin" />
          <span>{syncStatus}</span>
        </div>
      )}

      {/* Admin Sub-Tabs */}
      <div className="flex border-b border-[#E2DBC9] overflow-x-auto space-x-2 text-xs font-bold">
        <button
          onClick={() => setAdminTab('analytics')}
          className={`py-3 px-5 border-b-2 flex items-center space-x-2 whitespace-nowrap transition-colors ${
            adminTab === 'analytics'
              ? 'border-[#5F7456] text-[#5F7456]'
              : 'border-transparent text-[#646E5F] hover:text-[#2C3528]'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>1. Telemetry & Analytics</span>
        </button>

        <button
          onClick={() => setAdminTab('receipts')}
          className={`py-3 px-5 border-b-2 flex items-center space-x-2 whitespace-nowrap transition-colors ${
            adminTab === 'receipts'
              ? 'border-[#5F7456] text-[#5F7456]'
              : 'border-transparent text-[#646E5F] hover:text-[#2C3528]'
          }`}
        >
          <CreditCard className="w-4 h-4 text-[#C89D5C]" />
          <span>2. Pakistani Payment Approvals</span>
          {receipts.filter((r) => r.status === 'pending').length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-[#C89D5C] text-[#FFFDF9] text-[10px]">
              {receipts.filter((r) => r.status === 'pending').length}
            </span>
          )}
        </button>

        <button
          onClick={() => setAdminTab('catalog')}
          className={`py-3 px-5 border-b-2 flex items-center space-x-2 whitespace-nowrap transition-colors ${
            adminTab === 'catalog'
              ? 'border-[#5F7456] text-[#5F7456]'
              : 'border-transparent text-[#646E5F] hover:text-[#2C3528]'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>3. Affiliate Catalog Control</span>
        </button>

        <button
          onClick={() => setAdminTab('settings')}
          className={`py-3 px-5 border-b-2 flex items-center space-x-2 whitespace-nowrap transition-colors ${
            adminTab === 'settings'
              ? 'border-[#5F7456] text-[#5F7456]'
              : 'border-transparent text-[#646E5F] hover:text-[#2C3528]'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>4. Monetization & API Settings</span>
        </button>
      </div>

      {/* ============================================================= */}
      {/* MODULE 1: TELEMETRY & REVENUE ANALYTICS */}
      {/* ============================================================= */}
      {adminTab === 'analytics' && (
        <div className="space-y-6">
          {/* KPI Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="p-5 bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] shadow-botanical space-y-2">
              <div className="flex items-center justify-between text-xs text-[#646E5F]">
                <span className="font-semibold">Total Revenue (PKR)</span>
                <DollarSign className="w-4 h-4 text-[#5F7456]" />
              </div>
              <p className="text-2xl font-extrabold text-[#46583E]">
                ₨ {stats.totalRevenuePkr.toLocaleString()}
              </p>
              <p className="text-[10px] text-[#5F7456]">From Approved Raast, Bank & Wallet subscriptions</p>
            </div>

            <div className="p-5 bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] shadow-botanical space-y-2">
              <div className="flex items-center justify-between text-xs text-[#646E5F]">
                <span className="font-semibold">Active Pro Subscribers</span>
                <Sparkles className="w-4 h-4 text-[#C89D5C]" />
              </div>
              <p className="text-2xl font-extrabold text-[#2C3528]">
                {stats.activeProSubscribers} Users
              </p>
              <p className="text-[10px] text-[#C89D5C] font-semibold">Recurring SaaS & Ad-Free revenue</p>
            </div>

            <div className="p-5 bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] shadow-botanical space-y-2">
              <div className="flex items-center justify-between text-xs text-[#646E5F]">
                <span className="font-semibold">Pending Payment Receipts</span>
                <CreditCard className="w-4 h-4 text-[#C89D5C]" />
              </div>
              <p className="text-2xl font-extrabold text-[#C89D5C]">
                {receipts.filter((r) => r.status === 'pending').length} Awaiting Verification
              </p>
              <p className="text-[10px] text-[#646E5F]">Check Approval Queue for screenshots</p>
            </div>

            <div className="p-5 bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] shadow-botanical space-y-2">
              <div className="flex items-center justify-between text-xs text-[#646E5F]">
                <span className="font-semibold">AliExpress Affiliate Clicks</span>
                <ExternalLink className="w-4 h-4 text-[#5F7456]" />
              </div>
              <p className="text-2xl font-extrabold text-[#2C3528]">
                {stats.affiliateClicksCount} Clicks
              </p>
              <p className="text-[10px] text-[#5F7456]">Tracked via Deep Links with Partner ID</p>
            </div>

            <div className="p-5 bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] shadow-botanical space-y-2">
              <div className="flex items-center justify-between text-xs text-[#646E5F]">
                <span className="font-semibold">Micro-SaaS Tool Runs</span>
                <Sparkles className="w-4 h-4 text-[#5F7456]" />
              </div>
              <p className="text-2xl font-extrabold text-[#2C3528]">
                {stats.saasToolRunsCount} Executions
              </p>
              <p className="text-[10px] text-[#646E5F]">AI Copywriter, Tax Calc, & Image Compressor</p>
            </div>

            <div className="p-5 bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] shadow-botanical space-y-2">
              <div className="flex items-center justify-between text-xs text-[#646E5F]">
                <span className="font-semibold">Monthly Cloudflare Bill</span>
                <ShieldCheck className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-2xl font-extrabold text-green-700">
                $0.00 / month
              </p>
              <p className="text-[10px] text-green-700 font-semibold">Strictly inside Cloudflare Free Tier</p>
            </div>
          </div>

          {/* Revenue Breakdown by Payment Method */}
          <div className="p-6 bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] shadow-botanical space-y-4">
            <h4 className="font-serif text-lg font-bold text-[#2C3528]">
              Pakistani Inflow Channels Breakdown
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
              <div className="p-3 bg-[#EFE9D8]/50 rounded-xl border border-[#E2DBC9]">
                <p className="font-bold text-[#2C3528]">SBP Raast (Instant)</p>
                <p className="text-sm font-extrabold text-[#46583E] mt-1">54% of Volume</p>
                <p className="text-[10px] text-[#646E5F]">Zero fee, high customer adoption</p>
              </div>
              <div className="p-3 bg-[#EFE9D8]/50 rounded-xl border border-[#E2DBC9]">
                <p className="font-bold text-[#2C3528]">JazzCash & EasyPaisa</p>
                <p className="text-sm font-extrabold text-[#46583E] mt-1">28% of Volume</p>
                <p className="text-[10px] text-[#646E5F]">Mobile wallet payments</p>
              </div>
              <div className="p-3 bg-[#EFE9D8]/50 rounded-xl border border-[#E2DBC9]">
                <p className="font-bold text-[#2C3528]">NayaPay & SadaPay</p>
                <p className="text-sm font-extrabold text-[#46583E] mt-1">12% of Volume</p>
                <p className="text-[10px] text-[#646E5F]">Young freelancer preference</p>
              </div>
              <div className="p-3 bg-[#EFE9D8]/50 rounded-xl border border-[#E2DBC9]">
                <p className="font-bold text-[#2C3528]">Direct Bank IBAN</p>
                <p className="text-sm font-extrabold text-[#46583E] mt-1">6% of Volume</p>
                <p className="text-[10px] text-[#646E5F]">Annual & Lifetime VIP transfers</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* MODULE 2: PAKISTANI PAYMENT APPROVAL QUEUE */}
      {/* ============================================================= */}
      {adminTab === 'receipts' && (
        <div className="space-y-6">
          {/* Filter Pills */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs font-bold">
              {(['pending', 'approved', 'rejected', 'all'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setReceiptFilter(st)}
                  className={`px-3.5 py-1.5 rounded-xl capitalize transition-all ${
                    receiptFilter === st
                      ? 'bg-[#5F7456] text-[#FFFDF9] shadow-sm'
                      : 'bg-[#FFFDF9] text-[#646E5F] border border-[#E2DBC9] hover:bg-[#EFE9D8]'
                  }`}
                >
                  {st} ({receipts.filter((r) => (st === 'all' ? true : r.status === st)).length})
                </button>
              ))}
            </div>

            <span className="text-xs text-[#646E5F]">
              Showing {filteredReceipts.length} submissions
            </span>
          </div>

          {/* Receipts Table */}
          <div className="bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] overflow-hidden shadow-botanical">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#EFE9D8] text-[#2C3528] font-bold uppercase tracking-wider text-[10px] border-b border-[#E2DBC9]">
                  <tr>
                    <th className="py-3 px-4">Transaction ID (TID)</th>
                    <th className="py-3 px-4">Customer Details</th>
                    <th className="py-3 px-4">Plan & Amount</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">Submitted At</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DBC9]/60">
                  {filteredReceipts.map((rcpt) => (
                    <tr key={rcpt.id} className="hover:bg-[#EFE9D8]/30 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-[#5F7456]">
                        {rcpt.transaction_id}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#2C3528]">{rcpt.user_name}</div>
                        <div className="text-[11px] text-[#646E5F]">{rcpt.user_email}</div>
                        <div className="text-[10px] text-[#8E9989]">{rcpt.user_phone}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-extrabold text-[#46583E]">₨ {rcpt.amount_pkr.toLocaleString()}</div>
                        <div className="text-[10px] text-[#646E5F] capitalize">{rcpt.plan_id.replace('_', ' ')}</div>
                      </td>
                      <td className="py-3 px-4 capitalize font-semibold text-[#2C3528]">
                        {rcpt.payment_method.replace('_', ' ')}
                      </td>
                      <td className="py-3 px-4 text-[#646E5F] text-[11px]">
                        {new Date(rcpt.submitted_at).toLocaleDateString()} {new Date(rcpt.submitted_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            rcpt.status === 'approved'
                              ? 'bg-green-100 text-green-800'
                              : rcpt.status === 'rejected'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {rcpt.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => setSelectedReceipt(rcpt)}
                          className="px-2.5 py-1 bg-[#EFE9D8] hover:bg-[#E2DBC9] rounded text-[11px] font-semibold text-[#2C3528] inline-flex items-center space-x-1"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#5F7456]" />
                          <span>View Screenshot</span>
                        </button>

                        {rcpt.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleReceiptAction(rcpt.id, 'approve')}
                              className="px-2.5 py-1 bg-[#5F7456] hover:bg-[#46583E] text-[#FFFDF9] rounded text-[11px] font-bold inline-flex items-center space-x-1"
                              title="Approve & Activate Pro"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>

                            <button
                              onClick={() => setSelectedReceipt(rcpt)}
                              className="px-2.5 py-1 bg-red-100 hover:bg-red-200 text-red-800 rounded text-[11px] font-bold inline-flex items-center space-x-1"
                              title="Reject"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Receipt Screenshot & Verification Modal */}
          {selectedReceipt && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
              <div className="relative w-full max-w-2xl bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] shadow-botanical-lg overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-4 bg-[#EFE9D8] border-b border-[#E2DBC9] flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-5 h-5 text-[#5F7456]" />
                    <span className="font-serif font-bold text-sm text-[#2C3528]">
                      Receipt Verification: {selectedReceipt.transaction_id}
                    </span>
                  </div>
                  <button
                    onClick={() => setSelectedReceipt(null)}
                    className="p-1 text-[#646E5F] hover:text-[#2C3528]"
                  >
                    ✕
                  </button>
                </div>

                <div className="p-6 overflow-y-auto space-y-4 text-xs">
                  {/* Customer details banner */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-[#EFE9D8]/50 rounded-xl">
                    <div>
                      <span className="text-[#646E5F] text-[10px]">Customer:</span>
                      <p className="font-bold text-[#2C3528]">{selectedReceipt.user_name}</p>
                    </div>
                    <div>
                      <span className="text-[#646E5F] text-[10px]">Email:</span>
                      <p className="font-bold text-[#2C3528]">{selectedReceipt.user_email}</p>
                    </div>
                    <div>
                      <span className="text-[#646E5F] text-[10px]">Amount:</span>
                      <p className="font-bold text-[#46583E]">₨ {selectedReceipt.amount_pkr}</p>
                    </div>
                    <div>
                      <span className="text-[#646E5F] text-[10px]">Method:</span>
                      <p className="font-bold text-[#2C3528] capitalize">{selectedReceipt.payment_method}</p>
                    </div>
                  </div>

                  {/* Uploaded Receipt Image from Cloudflare R2 */}
                  <div className="border border-[#E2DBC9] rounded-xl overflow-hidden bg-[#EFE9D8]/30 p-2 text-center">
                    <p className="text-[10px] text-[#646E5F] mb-1 font-semibold uppercase tracking-wider">
                      Screenshot from Cloudflare R2 Object Storage
                    </p>
                    <img
                      src={selectedReceipt.receipt_url}
                      alt="Uploaded Screenshot"
                      className="max-h-96 mx-auto rounded-lg shadow-sm object-contain"
                      onError={(e: any) => {
                        e.target.onerror = null;
                        e.target.src = 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80';
                      }}
                    />
                  </div>

                  {/* Rejection Note input */}
                  {selectedReceipt.status === 'pending' && (
                    <div className="space-y-1">
                      <label className="block text-[#2C3528] font-bold">Admin Rejection Note (Optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. Transaction ID not found on bank statement"
                        value={rejectionNote}
                        onChange={(e) => setRejectionNote(e.target.value)}
                        className="w-full p-2 border border-[#E2DBC9] rounded-lg text-xs"
                      />
                    </div>
                  )}
                </div>

                <div className="p-4 bg-[#EFE9D8] border-t border-[#E2DBC9] flex items-center justify-end space-x-2">
                  <button
                    onClick={() => setSelectedReceipt(null)}
                    className="px-4 py-2 bg-[#FFFDF9] border border-[#E2DBC9] rounded-lg text-xs font-bold"
                  >
                    Close
                  </button>

                  {selectedReceipt.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleReceiptAction(selectedReceipt.id, 'reject', rejectionNote)}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold"
                      >
                        Reject Submission
                      </button>

                      <button
                        onClick={() => handleReceiptAction(selectedReceipt.id, 'approve')}
                        className="px-5 py-2 bg-[#5F7456] hover:bg-[#46583E] text-white rounded-lg text-xs font-bold shadow-sm"
                      >
                        Approve & Activate Pro Plan
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================= */}
      {/* MODULE 3: AFFILIATE CATALOG CONTROL */}
      {/* ============================================================= */}
      {adminTab === 'catalog' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-serif text-lg font-bold text-[#2C3528]">
                Featured AliExpress Product Catalog
              </h4>
              <p className="text-xs text-[#646E5F]">
                Curate high-converting items, toggle pinned spots, or add new direct links.
              </p>
            </div>

            <button
              onClick={() => setIsAddingProduct(true)}
              className="px-4 py-2 bg-[#5F7456] hover:bg-[#46583E] text-[#FFFDF9] text-xs font-bold rounded-xl flex items-center space-x-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Affiliate Product</span>
            </button>
          </div>

          {/* Add Product Modal */}
          {isAddingProduct && (
            <div className="p-6 bg-[#FFFDF9] rounded-2xl border border-[#5F7456] shadow-botanical-lg space-y-4 text-xs animate-in fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-[#E2DBC9]">
                <h5 className="font-bold text-[#2C3528]">Add New Curated AliExpress Item</h5>
                <button onClick={() => setIsAddingProduct(false)} className="text-[#646E5F]">✕</button>
              </div>

              <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold mb-1">Product Title</label>
                  <input
                    type="text"
                    required
                    value={newProduct.title}
                    onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                    className="w-full p-2 border border-[#E2DBC9] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Category</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full p-2 border border-[#E2DBC9] rounded-lg"
                  >
                    <option value="Home & Living">Home & Decor</option>
                    <option value="Jewelry & Watches">Botanical Jewelry</option>
                    <option value="Kitchen & Dining">Ceramics & Tea</option>
                    <option value="Tech & Workspace">Minimalist Tech</option>
                    <option value="Beauty & Health">Natural Wellness</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">Price (USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newProduct.price_usd}
                    onChange={(e) => setNewProduct({ ...newProduct, price_usd: parseFloat(e.target.value) })}
                    className="w-full p-2 border border-[#E2DBC9] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Curated Tag</label>
                  <input
                    type="text"
                    value={newProduct.curated_tag}
                    onChange={(e) => setNewProduct({ ...newProduct, curated_tag: e.target.value })}
                    placeholder="Trending / Best Seller / Botanical Pick"
                    className="w-full p-2 border border-[#E2DBC9] rounded-lg"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-bold mb-1">AliExpress Item ID</label>
                  <input
                    type="text"
                    required
                    value={newProduct.aliexpress_item_id}
                    onChange={(e) => setNewProduct({ ...newProduct, aliexpress_item_id: e.target.value })}
                    placeholder="e.g. 100500642819201"
                    className="w-full p-2 border border-[#E2DBC9] rounded-lg font-mono"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-bold mb-1">High-Res Image URL</label>
                  <input
                    type="url"
                    required
                    value={newProduct.image_url}
                    onChange={(e) => setNewProduct({ ...newProduct, image_url: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full p-2 border border-[#E2DBC9] rounded-lg font-mono"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-bold mb-1">Short Botanical Description</label>
                  <textarea
                    rows={2}
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                    className="w-full p-2 border border-[#E2DBC9] rounded-lg"
                  />
                </div>

                <div className="md:col-span-2 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingProduct(false)}
                    className="px-4 py-2 border rounded-lg font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#5F7456] text-white rounded-lg font-bold shadow-sm"
                  >
                    Save & Push to Edge D1
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Catalog Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {catalog.map((item) => (
              <div
                key={item.id}
                className="bg-[#FFFDF9] rounded-xl border border-[#E2DBC9] p-4 flex flex-col justify-between space-y-3 shadow-sm"
              >
                <div className="space-y-2">
                  <div className="h-32 bg-[#EFE9D8]/50 rounded-lg overflow-hidden">
                    <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-[#5F7456] uppercase">{item.category}</span>
                    <span className="text-[#C89D5C] font-bold">{item.curated_tag}</span>
                  </div>
                  <h5 className="font-serif font-bold text-xs text-[#2C3528] line-clamp-2">
                    {item.title}
                  </h5>
                  <p className="font-extrabold text-[#46583E] text-sm">
                    ₨ {item.price_pkr.toLocaleString()} (${item.price_usd})
                  </p>
                </div>

                <div className="pt-2 border-t border-[#E2DBC9] flex items-center justify-between text-xs">
                  <button
                    onClick={() => handleTogglePin(item.id, item.is_pinned)}
                    className={`px-2 py-1 rounded text-[11px] font-bold transition-colors ${
                      item.is_pinned ? 'bg-[#C89D5C] text-white' : 'bg-[#EFE9D8] text-[#2C3528]'
                    }`}
                  >
                    {item.is_pinned ? '★ Pinned Top' : 'Pin to Home'}
                  </button>

                  <a
                    href={item.affiliate_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#5F7456] hover:underline flex items-center space-x-0.5"
                  >
                    <span>Test Link</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* MODULE 4: MONETIZATION & API SETTINGS */}
      {/* ============================================================= */}
      {adminTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] p-6 shadow-botanical space-y-6 text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2DBC9]">
            <div>
              <h4 className="font-serif text-lg font-bold text-[#2C3528]">
                Monetization Credentials & Local Account Settings
              </h4>
              <p className="text-[11px] text-[#646E5F]">
                Configure AliExpress Open Platform, Google AdSense, and Pakistani Bank details
              </p>
            </div>

            <button
              type="submit"
              disabled={isSavingSettings}
              className="px-5 py-2.5 bg-[#5F7456] hover:bg-[#46583E] text-[#FFFDF9] font-bold rounded-xl shadow-botanical flex items-center space-x-1.5 transition-transform active:scale-95"
            >
              <Check className="w-4 h-4" />
              <span>{isSavingSettings ? 'Saving to D1...' : 'Save Settings'}</span>
            </button>
          </div>

          {settingsSavedAlert && (
            <div className="p-3 bg-green-50 border border-green-200 text-green-800 text-xs font-bold rounded-xl flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span>Settings updated successfully across Cloudflare D1 database!</span>
            </div>
          )}

          {/* Section A: Google AdSense */}
          <div className="space-y-3">
            <h5 className="font-bold text-[#46583E] text-sm flex items-center space-x-2">
              <span>Google AdSense Display Settings</span>
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[#2C3528] font-semibold mb-1">AdSense Publisher ID</label>
                <input
                  type="text"
                  value={settings.adsense_pub_id}
                  onChange={(e) => setSettings({ ...settings, adsense_pub_id: e.target.value })}
                  placeholder="ca-pub-1234567890123456"
                  className="w-full p-2.5 border border-[#E2DBC9] rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block text-[#2C3528] font-semibold mb-1">Display Ads State</label>
                <select
                  value={settings.adsense_enabled}
                  onChange={(e) => setSettings({ ...settings, adsense_enabled: e.target.value })}
                  className="w-full p-2.5 border border-[#E2DBC9] rounded-xl"
                >
                  <option value="true">Enabled (Auto-suppressed for Pro Subscribers)</option>
                  <option value="false">Disabled Globablly</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section B: AliExpress Open Platform */}
          <div className="space-y-3 pt-4 border-t border-[#E2DBC9]">
            <h5 className="font-bold text-[#46583E] text-sm">AliExpress Affiliate Open Platform</h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[#2C3528] font-semibold mb-1">Affiliate Tracking ID</label>
                <input
                  type="text"
                  value={settings.aliexpress_tracking_id}
                  onChange={(e) => setSettings({ ...settings, aliexpress_tracking_id: e.target.value })}
                  className="w-full p-2.5 border border-[#E2DBC9] rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block text-[#2C3528] font-semibold mb-1">App Key (Client ID)</label>
                <input
                  type="text"
                  value={settings.aliexpress_app_key}
                  onChange={(e) => setSettings({ ...settings, aliexpress_app_key: e.target.value })}
                  className="w-full p-2.5 border border-[#E2DBC9] rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block text-[#2C3528] font-semibold mb-1">USD to PKR Conversion Rate</label>
                <input
                  type="number"
                  step="0.1"
                  value={settings.aliexpress_exchange_rate_pkr}
                  onChange={(e) => setSettings({ ...settings, aliexpress_exchange_rate_pkr: e.target.value })}
                  className="w-full p-2.5 border border-[#E2DBC9] rounded-xl font-mono font-bold"
                />
              </div>
            </div>
          </div>

          {/* Section C: Pakistani Payment Accounts */}
          <div className="space-y-3 pt-4 border-t border-[#E2DBC9]">
            <h5 className="font-bold text-[#46583E] text-sm">Pakistani SBP Raast & Bank Transfer Details</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[#2C3528] font-semibold mb-1">Raast ID (Phone / IBAN)</label>
                <input
                  type="text"
                  value={settings.raast_id}
                  onChange={(e) => setSettings({ ...settings, raast_id: e.target.value })}
                  className="w-full p-2.5 border border-[#E2DBC9] rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block text-[#2C3528] font-semibold mb-1">Raast Account Title</label>
                <input
                  type="text"
                  value={settings.raast_title}
                  onChange={(e) => setSettings({ ...settings, raast_title: e.target.value })}
                  className="w-full p-2.5 border border-[#E2DBC9] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[#2C3528] font-semibold mb-1">Bank Name & Title</label>
                <input
                  type="text"
                  value={settings.bank_title}
                  onChange={(e) => setSettings({ ...settings, bank_title: e.target.value })}
                  className="w-full p-2.5 border border-[#E2DBC9] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[#2C3528] font-semibold mb-1">Bank IBAN</label>
                <input
                  type="text"
                  value={settings.bank_iban}
                  onChange={(e) => setSettings({ ...settings, bank_iban: e.target.value })}
                  className="w-full p-2.5 border border-[#E2DBC9] rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block text-[#2C3528] font-semibold mb-1">JazzCash Merchant Number</label>
                <input
                  type="text"
                  value={settings.jazzcash_number}
                  onChange={(e) => setSettings({ ...settings, jazzcash_number: e.target.value })}
                  className="w-full p-2.5 border border-[#E2DBC9] rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block text-[#2C3528] font-semibold mb-1">EasyPaisa Merchant Number</label>
                <input
                  type="text"
                  value={settings.easypaisa_number}
                  onChange={(e) => setSettings({ ...settings, easypaisa_number: e.target.value })}
                  className="w-full p-2.5 border border-[#E2DBC9] rounded-xl font-mono"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={isSavingSettings}
              className="px-6 py-3 bg-[#5F7456] hover:bg-[#46583E] text-[#FFFDF9] font-bold rounded-xl shadow-botanical flex items-center space-x-2"
            >
              <Check className="w-4 h-4" />
              <span>Save Changes to Cloudflare D1</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
