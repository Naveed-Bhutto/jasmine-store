import React, { useState } from 'react';
import { X, BookOpen, Terminal, CheckCircle, ShieldCheck, Server, Copy, Check } from 'lucide-react';

interface DeploymentGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeploymentGuideModal: React.FC<DeploymentGuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyCode = (code: string, idx: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="relative w-full max-w-4xl bg-[#FFFDF9] rounded-2xl shadow-botanical-lg border border-[#E2DBC9] overflow-hidden my-8 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 bg-[#EFE9D8]/80 border-b border-[#E2DBC9] flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-[#5F7456] text-[#FFFDF9] rounded-xl shadow-sm">
              <BookOpen className="w-5 h-5 text-[#C89D5C]" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-[#2C3528]">
                Cloudflare Free Tier ($0/mo) Deployment & Operations Manual
              </h3>
              <p className="text-xs text-[#646E5F]">
                Complete step-by-step setup for Cloudflare Pages, D1, KV, R2, and AliExpress / AdSense monetization
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#646E5F] hover:text-[#2C3528] rounded-full hover:bg-[#EFE9D8]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 md:p-8 overflow-y-auto space-y-8 text-xs leading-relaxed text-[#2C3528]">
          {/* Architecture Banner */}
          <div className="p-4 bg-[#5F7456]/10 border border-[#5F7456]/20 rounded-xl flex items-start space-x-3">
            <Server className="w-5 h-5 text-[#5F7456] shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-[#46583E] text-sm">
                Zero Monthly Cost Guarantee ($0/month)
              </h4>
              <p className="text-[#646E5F] mt-1">
                Jasmine Store is architected specifically for Cloudflare's generous free tier: Cloudflare Pages (unlimited requests), Pages Functions (100,000 requests/day), Cloudflare D1 (5M row reads + 100k writes/day), Cloudflare KV (100k reads/day), and Cloudflare R2 (10 GB storage + zero egress bandwidth fees).
              </p>
            </div>
          </div>

          {/* PART A: STEP-BY-STEP ZERO-COST DEPLOYMENT GUIDE */}
          <div className="space-y-6">
            <div className="border-b border-[#E2DBC9] pb-2">
              <span className="text-[11px] font-bold text-[#C89D5C] tracking-wider uppercase">Section 1</span>
              <h4 className="font-serif text-lg font-bold text-[#2C3528]">
                Part A: Step-by-Step Zero-Cost Deployment Guide
              </h4>
            </div>

            {/* Step 1 */}
            <div className="space-y-2">
              <h5 className="font-bold text-[#46583E] flex items-center space-x-2">
                <span className="w-5 h-5 rounded-full bg-[#5F7456] text-[#FFFDF9] flex items-center justify-center text-[10px]">1</span>
                <span>Prepare Logo and Push Code to GitHub</span>
              </h5>
              <p className="text-[#646E5F]">
                Confirm that your official logo is located at <code className="bg-[#EFE9D8] px-1 py-0.5 rounded font-mono">/public/logo.png</code>. Initialize a git repository and push your project to a private or public GitHub repo:
              </p>
              <div className="relative bg-[#2C3528] text-[#FFFDF9] p-3 rounded-lg font-mono text-[11px]">
                <button
                  onClick={() => copyCode('git init\ngit add .\ngit commit -m "Initial Jasmine Store commit"\ngit branch -M main\ngit remote add origin https://github.com/your-username/jasmine-store.git\ngit push -u origin main', 1)}
                  className="absolute top-2 right-2 p-1 bg-white/10 hover:bg-white/20 rounded"
                >
                  {copiedIndex === 1 ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <pre>{`git init\ngit add .\ngit commit -m "Initial Jasmine Store commit"\ngit branch -M main\ngit remote add origin https://github.com/your-username/jasmine-store.git\ngit push -u origin main`}</pre>
              </div>
            </div>

            {/* Step 2 */}
            <div className="space-y-2">
              <h5 className="font-bold text-[#46583E] flex items-center space-x-2">
                <span className="w-5 h-5 rounded-full bg-[#5F7456] text-[#FFFDF9] flex items-center justify-center text-[10px]">2</span>
                <span>Create Cloudflare Account and Provision D1, KV, and R2</span>
              </h5>
              <p className="text-[#646E5F]">
                Log into <a href="https://dash.cloudflare.com" target="_blank" rel="noreferrer" className="underline font-semibold text-[#5F7456]">dash.cloudflare.com</a>. Authenticate your terminal using Wrangler CLI and create the three free-tier serverless services:
              </p>
              <div className="relative bg-[#2C3528] text-[#FFFDF9] p-3 rounded-lg font-mono text-[11px]">
                <button
                  onClick={() => copyCode('# Install Wrangler globally\nnpm install -g wrangler\nwrangler login\n\n# 1. Create Cloudflare D1 Serverless Database\nwrangler d1 create jasmine-store-d1\n\n# 2. Create Cloudflare KV Namespace for AliExpress 6-hour caching\nwrangler kv:namespace create KV_CACHE\n\n# 3. Create Cloudflare R2 Bucket for Pakistani Payment Receipts\nwrangler r2 bucket create jasmine-store-receipts', 2)}
                  className="absolute top-2 right-2 p-1 bg-white/10 hover:bg-white/20 rounded"
                >
                  {copiedIndex === 2 ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <pre>{`# Install Wrangler globally\nnpm install -g wrangler\nwrangler login\n\n# 1. Create Cloudflare D1 Serverless Database\nwrangler d1 create jasmine-store-d1\n\n# 2. Create Cloudflare KV Namespace for AliExpress 6-hour caching\nwrangler kv:namespace create KV_CACHE\n\n# 3. Create Cloudflare R2 Bucket for Pakistani Payment Receipts\nwrangler r2 bucket create jasmine-store-receipts`}</pre>
              </div>
              <p className="text-[11px] text-[#646E5F]">
                Copy the printed <code className="font-mono bg-[#EFE9D8] px-1 rounded">database_id</code> and <code className="font-mono bg-[#EFE9D8] px-1 rounded">kv_id</code> into your <code className="font-mono bg-[#EFE9D8] px-1 rounded">wrangler.toml</code> file.
              </p>
            </div>

            {/* Step 3 */}
            <div className="space-y-2">
              <h5 className="font-bold text-[#46583E] flex items-center space-x-2">
                <span className="w-5 h-5 rounded-full bg-[#5F7456] text-[#FFFDF9] flex items-center justify-center text-[10px]">3</span>
                <span>Execute Initial Cloudflare D1 SQL Schema Migration</span>
              </h5>
              <p className="text-[#646E5F]">
                Apply the complete schema (creating <code className="font-mono">users</code>, <code className="font-mono">saas_subscriptions</code>, <code className="font-mono">payment_receipts</code>, <code className="font-mono">featured_products</code>, and <code className="font-mono">site_settings</code>) directly to your remote Cloudflare edge database:
              </p>
              <div className="relative bg-[#2C3528] text-[#FFFDF9] p-3 rounded-lg font-mono text-[11px]">
                <button
                  onClick={() => copyCode('wrangler d1 execute jasmine-store-d1 --remote --file=./migrations/0001_initial_schema.sql', 3)}
                  className="absolute top-2 right-2 p-1 bg-white/10 hover:bg-white/20 rounded"
                >
                  {copiedIndex === 3 ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <pre>{`wrangler d1 execute jasmine-store-d1 --remote --file=./migrations/0001_initial_schema.sql`}</pre>
              </div>
            </div>

            {/* Step 4 */}
            <div className="space-y-2">
              <h5 className="font-bold text-[#46583E] flex items-center space-x-2">
                <span className="w-5 h-5 rounded-full bg-[#5F7456] text-[#FFFDF9] flex items-center justify-center text-[10px]">4</span>
                <span>Deploy via Cloudflare Pages and Configure Edge Secrets</span>
              </h5>
              <p className="text-[#646E5F]">
                In the Cloudflare Dashboard, go to <strong>Compute (Workers & Pages)</strong> &gt; <strong>Create Application</strong> &gt; <strong>Pages</strong> &gt; <strong>Connect to Git</strong>.
              </p>
              <ul className="list-disc pl-5 space-y-1 text-[#646E5F]">
                <li><strong>Build command:</strong> <code className="font-mono bg-[#EFE9D8] px-1 rounded">npm run build</code></li>
                <li><strong>Build output directory:</strong> <code className="font-mono bg-[#EFE9D8] px-1 rounded">dist</code></li>
                <li><strong>Root directory:</strong> <code className="font-mono bg-[#EFE9D8] px-1 rounded">/</code></li>
              </ul>
              <p className="text-[#646E5F] mt-2">
                Under <strong>Settings &gt; Environment variables</strong>, add your production secrets:
              </p>
              <div className="grid grid-cols-2 gap-2 p-3 bg-[#EFE9D8]/50 rounded-lg font-mono text-[10px]">
                <div>JWT_SECRET = [Generate random 64-char key]</div>
                <div>ALIEXPRESS_APP_KEY = [Your Open Platform Key]</div>
                <div>ALIEXPRESS_APP_SECRET = [Your Open Platform Secret]</div>
                <div>ALIEXPRESS_TRACKING_ID = [Your Affiliate Tracking ID]</div>
                <div>ADSENSE_PUB_ID = ca-pub-1234567890123456</div>
                <div>JAZZCASH_SALT = [Your Integrity Salt]</div>
              </div>
              <p className="text-[#646E5F]">
                Next, in <strong>Settings &gt; Functions</strong>, bind your D1 Database as <code className="font-mono">DB</code>, your KV namespace as <code className="font-mono">KV_CACHE</code>, and your R2 Bucket as <code className="font-mono">R2_RECEIPTS</code>.
              </p>
            </div>

            {/* Step 5 */}
            <div className="space-y-2">
              <h5 className="font-bold text-[#46583E] flex items-center space-x-2">
                <span className="w-5 h-5 rounded-full bg-[#5F7456] text-[#FFFDF9] flex items-center justify-center text-[10px]">5</span>
                <span>Connect Custom Domain and Verify Google AdSense (`ads.txt`)</span>
              </h5>
              <p className="text-[#646E5F]">
                Under <strong>Custom domains</strong>, bind your domain (e.g., <code className="font-mono">jasminestore.pk</code>). Cloudflare automatically generates your free universal SSL certificate. Verify that your <code className="font-mono">https://jasminestore.pk/ads.txt</code> returns your Google AdSense Publisher ID.
              </p>
            </div>
          </div>

          {/* PART B: ONGOING MAINTENANCE & OPERATIONS GUIDE */}
          <div className="space-y-6 pt-4 border-t border-[#E2DBC9]">
            <div className="border-b border-[#E2DBC9] pb-2">
              <span className="text-[11px] font-bold text-[#C89D5C] tracking-wider uppercase">Section 2</span>
              <h4 className="font-serif text-lg font-bold text-[#2C3528]">
                Part B: Ongoing Maintenance & Operations Guide
              </h4>
            </div>

            {/* Routine 1 */}
            <div className="p-4 bg-[#FFFDF9] border border-[#E2DBC9] rounded-xl space-y-2">
              <h5 className="font-bold text-[#46583E] text-xs">
                1. Daily Pakistani Payment Approval Queue Routine
              </h5>
              <p className="text-[#646E5F]">
                Log into <code className="font-mono">/admin</code> every morning and evening. Go to <strong>Payment Approvals</strong>. Open the pending submissions, preview the uploaded screenshot from R2, check your Bank Alfalah / Raast / JazzCash app for matching TID, and click <strong>"Approve"</strong>. This automatically updates D1 and promotes the user to Pro status with an active subscription record.
              </p>
            </div>

            {/* Routine 2 */}
            <div className="p-4 bg-[#FFFDF9] border border-[#E2DBC9] rounded-xl space-y-2">
              <h5 className="font-bold text-[#46583E] text-xs">
                2. Refreshing AliExpress Trending Products & Purging Edge Cache
              </h5>
              <p className="text-[#646E5F]">
                When seasonal trends change (e.g. Ramadan, Eid, or Wedding Season), navigate to <strong>Affiliate Catalog Control</strong> in the Admin Dashboard. Add high-converting items with curated tags and click <strong>"Sync & Purge KV Cache"</strong> to instantly propagate the new catalog across Cloudflare's 300+ global edge locations.
              </p>
            </div>

            {/* Routine 3 */}
            <div className="p-4 bg-[#FFFDF9] border border-[#E2DBC9] rounded-xl space-y-2">
              <h5 className="font-bold text-[#46583E] text-xs">
                3. Monitoring Cloudflare Free Tier Quotas ($0/month Optimization)
              </h5>
              <p className="text-[#646E5F]">
                Check your usage graphs under <strong>Cloudflare Dashboard &gt; Analytics</strong>:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[10px] text-[#2C3528] pt-1">
                <div className="p-2 bg-[#EFE9D8] rounded">
                  <strong>Workers/Functions:</strong> 100,000 requests/day free (more than enough for ~30k daily visitors).
                </div>
                <div className="p-2 bg-[#EFE9D8] rounded">
                  <strong>Cloudflare D1:</strong> 5 Million reads/day & 100k writes/day free.
                </div>
                <div className="p-2 bg-[#EFE9D8] rounded">
                  <strong>Cloudflare R2:</strong> 10 GB receipt image storage free per month.
                </div>
              </div>
            </div>

            {/* Routine 4 */}
            <div className="p-4 bg-[#FFFDF9] border border-[#E2DBC9] rounded-xl space-y-2">
              <h5 className="font-bold text-[#46583E] text-xs">
                4. Backing Up the Cloudflare D1 SQLite Database
              </h5>
              <p className="text-[#646E5F]">
                Schedule a weekly or monthly backup using this single command to export your full database schema and user records as an SQLite SQL dump:
              </p>
              <div className="relative bg-[#2C3528] text-[#FFFDF9] p-3 rounded-lg font-mono text-[11px]">
                <button
                  onClick={() => copyCode('wrangler d1 export jasmine-store-d1 --remote --output=./backup_$(date +%F).sql', 4)}
                  className="absolute top-2 right-2 p-1 bg-white/10 hover:bg-white/20 rounded"
                >
                  {copiedIndex === 4 ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <pre>{`wrangler d1 export jasmine-store-d1 --remote --output=./backup_$(date +%F).sql`}</pre>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#EFE9D8] border-t border-[#E2DBC9] flex items-center justify-between shrink-0">
          <span className="text-xs text-[#646E5F]">Jasmine Store Architecture • Verified for Cloudflare Free Tier ($0/mo)</span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#5F7456] hover:bg-[#46583E] text-[#FFFDF9] text-xs font-bold rounded-lg shadow-sm"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
