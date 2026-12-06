import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  CreditCard,
  User,
  LogOut,
  Menu,
  X,
  ExternalLink,
  BookOpen,
} from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  currency: 'PKR' | 'USD';
  setCurrency: (c: 'PKR' | 'USD') => void;
  onOpenCheckout: (planId?: string) => void;
  onOpenDocs: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  currency,
  setCurrency,
  onOpenCheckout,
  onOpenDocs,
}) => {
  const { user, isPro, logout, switchDemoRole } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#F7F3E8]/95 backdrop-blur-md border-b border-[#E2DBC9] transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Brand Title */}
          <div
            onClick={() => setCurrentTab('store')}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="relative w-12 h-14 overflow-hidden rounded-lg border border-[#E2DBC9] bg-[#FFFDF9] p-0.5 shadow-sm transition-transform duration-300 group-hover:scale-105">
              <img
                src="/logo.png"
                alt="Jasmine Store Emblem"
                className="w-full h-full object-contain mix-blend-multiply"
                onError={(e: any) => {
                  e.target.onerror = null;
                  e.target.src = '/logo.jpg';
                }}
              />
            </div>
            <div>
              <span className="font-editorial text-2xl md:text-3xl font-bold tracking-tight text-[#2C3528] group-hover:text-[#46583E] transition-colors">
                Jasmine Store
              </span>
              <p className="text-[10px] tracking-widest uppercase font-medium text-[#646E5F]">
                Botanical Living & Micro-SaaS
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            <button
              onClick={() => setCurrentTab('store')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentTab === 'store'
                  ? 'bg-[#5F7456] text-[#FFFDF9] shadow-sm'
                  : 'text-[#2C3528] hover:bg-[#EFE9D8]'
              }`}
            >
              Affiliate Storefront
            </button>

            <button
              onClick={() => setCurrentTab('apps')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1.5 ${
                currentTab === 'apps'
                  ? 'bg-[#5F7456] text-[#FFFDF9] shadow-sm'
                  : 'text-[#2C3528] hover:bg-[#EFE9D8]'
              }`}
            >
              <Sparkles className="w-4 h-4 text-[#C89D5C]" />
              <span>Micro-SaaS Suite</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#C89D5C]/20 text-[#A67B38] font-bold">
                Free
              </span>
            </button>

            <button
              onClick={() => setCurrentTab('pro')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1 ${
                currentTab === 'pro'
                  ? 'bg-[#5F7456] text-[#FFFDF9] shadow-sm'
                  : 'text-[#2C3528] hover:bg-[#EFE9D8]'
              }`}
            >
              <span className="text-[#C89D5C] font-serif font-bold">Pro</span>
              <span>Pricing</span>
            </button>

            <button
              onClick={() => onOpenCheckout('pro_monthly')}
              className="px-3 py-2 rounded-lg text-sm font-medium text-[#2C3528] hover:bg-[#EFE9D8] transition-colors flex items-center space-x-1.5"
            >
              <CreditCard className="w-4 h-4 text-[#5F7456]" />
              <span>Pakistani Checkout</span>
            </button>

            <button
              onClick={() => setCurrentTab('admin')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1.5 ${
                currentTab === 'admin'
                  ? 'bg-[#46583E] text-[#FFFDF9] shadow-sm'
                  : 'text-[#2C3528] hover:bg-[#EFE9D8]'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-[#C89D5C]" />
              <span>Admin Portal</span>
            </button>
          </nav>

          {/* Right Action Tools: Currency, Role Switcher, Account */}
          <div className="hidden lg:flex items-center space-x-3">
            {/* Currency Switcher */}
            <div className="flex items-center bg-[#EFE9D8] rounded-lg p-1 text-xs font-semibold">
              <button
                onClick={() => setCurrency('PKR')}
                className={`px-2 py-1 rounded transition-colors ${
                  currency === 'PKR' ? 'bg-[#5F7456] text-[#FFFDF9]' : 'text-[#646E5F]'
                }`}
              >
                PKR (₨)
              </button>
              <button
                onClick={() => setCurrency('USD')}
                className={`px-2 py-1 rounded transition-colors ${
                  currency === 'USD' ? 'bg-[#5F7456] text-[#FFFDF9]' : 'text-[#646E5F]'
                }`}
              >
                USD ($)
              </button>
            </div>

            {/* Quick Demo Role Switcher */}
            <div className="relative">
              <button
                onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                className="flex items-center space-x-1.5 px-2.5 py-1.5 bg-[#FFFDF9] border border-[#E2DBC9] rounded-lg text-xs font-medium text-[#2C3528] hover:border-[#5F7456] transition-colors shadow-sm"
                title="Switch Preview Role for Instant Testing"
              >
                <span className="w-2 h-2 rounded-full bg-[#5F7456] animate-pulse"></span>
                <span>
                  Role: <strong className="capitalize">{user ? (user.role === 'admin' ? 'Admin' : (isPro ? 'Pro' : 'User')) : 'Guest'}</strong>
                </span>
              </button>

              {roleMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-[#FFFDF9] rounded-xl shadow-botanical-lg border border-[#E2DBC9] py-2 z-50 animate-in fade-in">
                  <div className="px-3 py-1 text-[11px] font-semibold text-[#646E5F] uppercase border-b border-[#E2DBC9]/60">
                    Switch Test Persona
                  </div>
                  <button
                    onClick={() => {
                      switchDemoRole('admin');
                      setRoleMenuOpen(false);
                      setCurrentTab('admin');
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs text-[#2C3528] hover:bg-[#EFE9D8] flex items-center justify-between"
                  >
                    <span>Admin (All Access)</span>
                    <ShieldCheck className="w-3.5 h-3.5 text-[#5F7456]" />
                  </button>
                  <button
                    onClick={() => {
                      switchDemoRole('pro');
                      setRoleMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs text-[#2C3528] hover:bg-[#EFE9D8] flex items-center justify-between"
                  >
                    <span>Pro Subscriber</span>
                    <Sparkles className="w-3.5 h-3.5 text-[#C89D5C]" />
                  </button>
                  <button
                    onClick={() => {
                      switchDemoRole('guest');
                      setRoleMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs text-[#2C3528] hover:bg-[#EFE9D8] flex items-center justify-between"
                  >
                    <span>Guest / Free Tier</span>
                    <User className="w-3.5 h-3.5 text-[#8E9989]" />
                  </button>
                </div>
              )}
            </div>

            {/* Documentation / Deployment Manual Button */}
            <button
              onClick={onOpenDocs}
              className="p-2 text-[#646E5F] hover:text-[#5F7456] hover:bg-[#EFE9D8] rounded-lg transition-colors"
              title="Cloudflare Deployment & Maintenance Guide"
            >
              <BookOpen className="w-4 h-4" />
            </button>

            {/* User status pill or Upgrade CTA */}
            {isPro ? (
              <span className="flex items-center space-x-1 px-3 py-1 rounded-full bg-[#C89D5C]/20 border border-[#C89D5C]/40 text-[#A67B38] text-xs font-bold shadow-sm">
                <Sparkles className="w-3 h-3 text-[#C89D5C]" />
                <span>Pro Member</span>
              </span>
            ) : (
              <button
                onClick={() => onOpenCheckout('pro_monthly')}
                className="px-3.5 py-1.5 bg-[#5F7456] hover:bg-[#46583E] text-[#FFFDF9] text-xs font-bold rounded-lg shadow-sm transition-transform active:scale-95"
              >
                Go Pro (₨ 1,499)
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={() => onOpenCheckout('pro_monthly')}
              className="px-2.5 py-1 bg-[#5F7456] text-[#FFFDF9] text-xs font-bold rounded-md"
            >
              Go Pro
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#2C3528] rounded-lg hover:bg-[#EFE9D8]"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FFFDF9] border-b border-[#E2DBC9] px-4 pt-2 pb-6 space-y-2 shadow-botanical-lg">
          <button
            onClick={() => {
              setCurrentTab('store');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#2C3528] hover:bg-[#EFE9D8]"
          >
            Affiliate Storefront
          </button>
          <button
            onClick={() => {
              setCurrentTab('apps');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#2C3528] hover:bg-[#EFE9D8] flex items-center justify-between"
          >
            <span>Micro-SaaS Suite (3 Tools)</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#C89D5C]/20 text-[#A67B38] font-bold">
              Free
            </span>
          </button>
          <button
            onClick={() => {
              setCurrentTab('pro');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#2C3528] hover:bg-[#EFE9D8]"
          >
            Pro Pricing (PKR)
          </button>
          <button
            onClick={() => {
              onOpenCheckout('pro_monthly');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#2C3528] hover:bg-[#EFE9D8]"
          >
            Pakistani Checkout (Raast / JazzCash / EasyPaisa)
          </button>
          <button
            onClick={() => {
              setCurrentTab('admin');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#2C3528] hover:bg-[#EFE9D8]"
          >
            Admin Dashboard
          </button>
          <button
            onClick={() => {
              onOpenDocs();
              setMobileMenuOpen(false);
            }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#2C3528] hover:bg-[#EFE9D8]"
          >
            Cloudflare Deployment Guide
          </button>

          <div className="pt-3 border-t border-[#E2DBC9] flex items-center justify-between text-xs">
            <span className="text-[#646E5F]">Currency:</span>
            <div className="flex space-x-1">
              <button
                onClick={() => setCurrency('PKR')}
                className={`px-2 py-1 rounded ${currency === 'PKR' ? 'bg-[#5F7456] text-white' : 'bg-[#EFE9D8]'}`}
              >
                PKR
              </button>
              <button
                onClick={() => setCurrency('USD')}
                className={`px-2 py-1 rounded ${currency === 'USD' ? 'bg-[#5F7456] text-white' : 'bg-[#EFE9D8]'}`}
              >
                USD
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
