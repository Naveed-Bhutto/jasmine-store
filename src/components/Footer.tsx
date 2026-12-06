import React from 'react';
import { ShieldCheck, Sparkles, ExternalLink, Heart, Server, BookOpen } from 'lucide-react';

interface FooterProps {
  setCurrentTab: (tab: string) => void;
  onOpenCheckout: () => void;
  onOpenDocs: () => void;
}

export const Footer: React.FC<FooterProps> = ({ setCurrentTab, onOpenCheckout, onOpenDocs }) => {
  return (
    <footer className="bg-[#EFE9D8] border-t border-[#E2DBC9] mt-20 text-[#2C3528]">
      {/* Top Value Proposition Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-b border-[#E2DBC9]/80">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="flex items-start space-x-3">
            <div className="p-2.5 rounded-xl bg-[#5F7456] text-[#FFFDF9] shrink-0">
              <Sparkles className="w-5 h-5 text-[#C89D5C]" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-sm text-[#2C3528]">Curated Botanical Picks</h4>
              <p className="text-xs text-[#646E5F] mt-1 leading-relaxed">
                Hand-tested lifestyle, wellness, and aesthetic workspace products directly via verified AliExpress partners.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="p-2.5 rounded-xl bg-[#5F7456] text-[#FFFDF9] shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#C89D5C]" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-sm text-[#2C3528]">Pakistani Payment Ready</h4>
              <p className="text-xs text-[#646E5F] mt-1 leading-relaxed">
                Seamless local checkout via SBP Raast ID, NayaPay, SadaPay, Bank Transfer, JazzCash & EasyPaisa with R2 receipt verification.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="p-2.5 rounded-xl bg-[#5F7456] text-[#FFFDF9] shrink-0">
              <Server className="w-5 h-5 text-[#C89D5C]" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-sm text-[#2C3528]">Cloudflare Free Tier ($0/mo)</h4>
              <p className="text-xs text-[#646E5F] mt-1 leading-relaxed">
                Ultra-fast global edge runtime utilizing Pages Functions, D1 SQLite, KV 6-hour cache, and R2 object storage.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="p-2.5 rounded-xl bg-[#5F7456] text-[#FFFDF9] shrink-0">
              <BookOpen className="w-5 h-5 text-[#C89D5C]" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-sm text-[#2C3528]">Triple Monetization</h4>
              <p className="text-xs text-[#646E5F] mt-1 leading-relaxed">
                Engineered for AliExpress affiliate commissions, Google AdSense display banners, and recurring Pro Micro-SaaS income.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <img
                src="/logo.png"
                alt="Jasmine Store"
                className="w-10 h-12 object-contain mix-blend-multiply"
                onError={(e: any) => {
                  e.target.onerror = null;
                  e.target.src = '/logo.jpg';
                }}
              />
              <div>
                <span className="font-editorial text-2xl font-bold tracking-tight text-[#2C3528]">
                  Jasmine Store
                </span>
                <p className="text-[10px] tracking-widest uppercase font-semibold text-[#646E5F]">
                  Botanical Living & E-Commerce Portal
                </p>
              </div>
            </div>
            <p className="text-xs text-[#646E5F] leading-relaxed max-w-sm">
              Jasmine Store celebrates the timeless aesthetic of natural flora and quiet luxury. We connect aesthetic seekers with curated international crafts while providing creators with lightweight, practical online utilities.
            </p>
            <div className="flex items-center space-x-2 text-xs text-[#5F7456]">
              <span className="w-2 h-2 rounded-full bg-[#5F7456]"></span>
              <span>All Systems Operational on Cloudflare Edge</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="font-serif font-bold text-sm text-[#2C3528] mb-3">E-Commerce & Shop</h5>
            <ul className="space-y-2 text-xs text-[#646E5F]">
              <li>
                <button onClick={() => setCurrentTab('store')} className="hover:text-[#5F7456]">
                  Trending Botanical Decor
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab('store')} className="hover:text-[#5F7456]">
                  Aesthetic Workspace Gear
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab('store')} className="hover:text-[#5F7456]">
                  Ceramics & Diffusers
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab('store')} className="hover:text-[#5F7456]">
                  Jewelry & Minimal Accents
                </button>
              </li>
            </ul>
          </div>

          {/* Micro-SaaS Portal */}
          <div>
            <h5 className="font-serif font-bold text-sm text-[#2C3528] mb-3">Micro-SaaS Apps</h5>
            <ul className="space-y-2 text-xs text-[#646E5F]">
              <li>
                <button onClick={() => setCurrentTab('apps')} className="hover:text-[#5F7456]">
                  AI Description & SEO Generator
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab('apps')} className="hover:text-[#5F7456]">
                  Pakistani Tax & Remittance Calc
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab('apps')} className="hover:text-[#5F7456]">
                  Smart WebP Image Compressor
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab('pro')} className="hover:text-[#5F7456] font-semibold text-[#A67B38]">
                  Jasmine Store Pro (₨ 1,499)
                </button>
              </li>
            </ul>
          </div>

          {/* Governance & Architecture */}
          <div>
            <h5 className="font-serif font-bold text-sm text-[#2C3528] mb-3">Architecture & Admin</h5>
            <ul className="space-y-2 text-xs text-[#646E5F]">
              <li>
                <button onClick={() => setCurrentTab('admin')} className="hover:text-[#5F7456]">
                  Admin Portal & Queue
                </button>
              </li>
              <li>
                <button onClick={onOpenDocs} className="hover:text-[#5F7456] flex items-center space-x-1">
                  <span>Zero-Cost Deployment Guide</span>
                  <ExternalLink className="w-3 h-3 text-[#C89D5C]" />
                </button>
              </li>
              <li>
                <a href="/ads.txt" target="_blank" rel="noreferrer" className="hover:text-[#5F7456] flex items-center space-x-1">
                  <span>Google ads.txt Verification</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <button onClick={onOpenCheckout} className="hover:text-[#5F7456]">
                  Raast & Bank Details
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 mt-8 border-t border-[#E2DBC9] flex flex-col sm:flex-row items-center justify-between text-xs text-[#646E5F] gap-4">
          <p>© {new Date().getFullYear()} Jasmine Store PK. All Rights Reserved. Built with Cloudflare Pages & D1.</p>
          <div className="flex items-center space-x-4">
            <span>Affiliate Disclosure: Earns qualifying purchases</span>
            <span>•</span>
            <span>Google AdSense Verified</span>
            <span>•</span>
            <span>SBP Raast Integrated</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
