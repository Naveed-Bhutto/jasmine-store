import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  Check,
  ShieldCheck,
  CreditCard,
  Zap,
  Building,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';

interface ProPricingViewProps {
  onOpenCheckout: (planId?: string) => void;
  currency: 'PKR' | 'USD';
}

export const ProPricingView: React.FC<ProPricingViewProps> = ({ onOpenCheckout, currency }) => {
  const { isPro } = useAuth();

  const plans = [
    {
      id: 'pro_monthly',
      name: 'Pro Monthly',
      pkrPrice: 1499,
      usdPrice: 5.40,
      billing: 'Billed monthly, cancel anytime',
      isPopular: false,
      features: [
        'Unlimited AI Product Copy & SEO Keyword runs',
        '100% Ad-Free browsing across Jasmine Store',
        'Bulk ZIP WebP image compression export',
        'Standard e-commerce listing templates',
        'Local Pakistani Raast & Wallet payment support',
      ],
    },
    {
      id: 'pro_annual',
      name: 'Pro Annual',
      pkrPrice: 9999,
      usdPrice: 35.90,
      badge: 'Save 44% Best Value',
      billing: 'Billed annually (₨ 833/month equivalent)',
      isPopular: true,
      features: [
        'Everything in Pro Monthly',
        'Unlimited AI Product Copy & SEO runs',
        'VIP WhatsApp dropshipper & creator support',
        'Early access to trending AliExpress curated collections',
        'Downloadable FBR tax calculation statements',
        'Priority receipt approval in under 15 minutes',
      ],
    },
    {
      id: 'pro_lifetime',
      name: 'Pro Lifetime VIP',
      pkrPrice: 14999,
      usdPrice: 53.80,
      billing: 'Single one-time payment, lifetime access',
      isPopular: false,
      features: [
        'Lifetime access to all current and future Micro-SaaS tools',
        'Permanent zero-ad browsing guarantee',
        'Custom affiliate product request hotline',
        'All future AI model upgrades included at $0 cost',
        'Exclusive VIP founder badge on your account',
      ],
    },
  ];

  return (
    <div className="space-y-12 animate-in fade-in max-w-6xl mx-auto py-6">
      {/* Header */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#C89D5C]/20 border border-[#C89D5C]/40 text-[#A67B38] text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5 text-[#C89D5C]" />
          <span>Jasmine Store Pro Membership</span>
        </div>

        <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#2C3528] tracking-tight">
          Invest in Effortless Growth & Distraction-Free Living
        </h1>

        <p className="text-sm text-[#646E5F] leading-relaxed">
          Upgrade your creator toolkit with unlimited AI copy runs, bulk WebP exports, and a completely ad-free website experience. Built for Pakistani sellers, dropshippers, and freelancers.
        </p>

        {isPro && (
          <div className="p-3 bg-[#5F7456]/15 border border-[#5F7456]/30 text-[#46583E] rounded-xl text-xs font-bold inline-flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-[#5F7456]" />
            <span>You currently have an active Jasmine Store Pro Membership!</span>
          </div>
        )}
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan) => {
          const displayAmount = currency === 'PKR' ? `₨ ${plan.pkrPrice.toLocaleString()}` : `$${plan.usdPrice.toFixed(2)}`;

          return (
            <div
              key={plan.id}
              className={`relative bg-[#FFFDF9] rounded-3xl border transition-all duration-300 flex flex-col justify-between p-8 ${
                plan.isPopular
                  ? 'border-[#5F7456] shadow-botanical-lg scale-105 bg-gradient-to-b from-[#FFFDF9] to-[#EFE9D8]/30 ring-2 ring-[#5F7456]/20'
                  : 'border-[#E2DBC9] shadow-botanical hover:shadow-botanical-lg'
              }`}
            >
              {plan.badge && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#C89D5C] text-[#FFFDF9] text-xs font-extrabold uppercase tracking-wider shadow-sm">
                  {plan.badge}
                </span>
              )}

              <div>
                <h3 className="font-serif text-xl font-bold text-[#2C3528]">{plan.name}</h3>
                <p className="text-[11px] text-[#646E5F] mt-1">{plan.billing}</p>

                <div className="my-6">
                  <span className="text-3xl md:text-4xl font-extrabold text-[#46583E]">
                    {displayAmount}
                  </span>
                  <span className="text-xs text-[#8E9989] ml-1">
                    {plan.id === 'pro_lifetime' ? 'one-time' : plan.id === 'pro_annual' ? '/year' : '/month'}
                  </span>
                </div>

                <div className="space-y-3 pt-4 border-t border-[#E2DBC9] text-xs text-[#2C3528]">
                  {plan.features.map((feat, i) => (
                    <div key={i} className="flex items-start space-x-2.5">
                      <div className="p-0.5 rounded-full bg-[#5F7456]/15 text-[#5F7456] shrink-0 mt-0.5">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                      <span className="leading-relaxed">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-8">
                <button
                  onClick={() => onOpenCheckout(plan.id)}
                  className={`w-full py-3.5 px-6 font-bold rounded-xl text-xs shadow-sm flex items-center justify-center space-x-2 transition-transform active:scale-95 ${
                    plan.isPopular
                      ? 'bg-[#5F7456] hover:bg-[#46583E] text-[#FFFDF9] shadow-botanical'
                      : 'bg-[#FFFDF9] hover:bg-[#EFE9D8] border border-[#5F7456] text-[#5F7456]'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-[#C89D5C]" />
                  <span>Choose {plan.name}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Trust & Payment Channel Assurance */}
      <div className="p-6 bg-[#EFE9D8]/60 border border-[#E2DBC9] rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#646E5F]">
        <div className="flex items-center space-x-3">
          <ShieldCheck className="w-6 h-6 text-[#5F7456] shrink-0" />
          <div>
            <span className="font-bold text-[#2C3528]">State Bank Raast & Pakistani Bank Verified</span>
            <p className="text-[11px]">Instant receipt upload to Cloudflare R2 with verification in 15–30 minutes.</p>
          </div>
        </div>

        <div className="flex items-center space-x-4 text-xs font-semibold text-[#2C3528]">
          <span className="flex items-center space-x-1">
            <Building className="w-4 h-4 text-[#5F7456]" />
            <span>Raast / NayaPay / SadaPay</span>
          </span>
          <span>•</span>
          <span className="flex items-center space-x-1">
            <Smartphone className="w-4 h-4 text-[#5F7456]" />
            <span>JazzCash / EasyPaisa</span>
          </span>
        </div>
      </div>
    </div>
  );
};
