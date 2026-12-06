import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Sparkles, ShieldCheck } from 'lucide-react';

interface AdSlotProps {
  slotType?: 'leaderboard' | 'infeed' | 'sidebar' | 'footer';
  className?: string;
}

export const AdSlot: React.FC<AdSlotProps> = ({ slotType = 'leaderboard', className = '' }) => {
  const { isPro } = useAuth();

  // If user is a Pro subscriber, completely suppress AdSense display!
  if (isPro) {
    return (
      <div className={`my-4 p-3 bg-[#EFE9D8]/50 border border-[#C89D5C]/30 rounded-lg flex items-center justify-between text-xs text-[#646E5F] ${className}`}>
        <div className="flex items-center space-x-2">
          <span className="p-1 bg-[#C89D5C]/20 text-[#C89D5C] rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <span className="font-medium text-[#2C3528]">Jasmine Store Pro Active</span>
          <span>— Enjoy your clean, distraction-free & ad-free browsing experience.</span>
        </div>
        <span className="flex items-center space-x-1 text-[#5F7456] font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Zero Ads</span>
        </span>
      </div>
    );
  }

  // Zero-CLS compliant responsive ad container
  const dimensions = {
    leaderboard: 'min-h-[90px] md:min-h-[100px] w-full',
    infeed: 'min-h-[140px] w-full',
    sidebar: 'min-h-[250px] w-full',
    footer: 'min-h-[90px] w-full',
  }[slotType];

  return (
    <div
      className={`my-6 relative bg-[#EFE9D8]/40 border border-[#E2DBC9] rounded-xl p-4 flex flex-col items-center justify-center transition-all ${dimensions} ${className}`}
      data-ad-client="ca-pub-1234567890123456"
      data-ad-slot="9876543210"
      data-ad-format="auto"
      data-full-width-responsive="true"
    >
      {/* Policy-compliant Ad Label */}
      <div className="absolute top-2 right-3 text-[10px] tracking-wider uppercase font-semibold text-[#8E9989]">
        Advertisement • Google AdSense
      </div>

      <div className="text-center px-4 py-2">
        <p className="text-xs font-serif text-[#2C3528] italic">
          Curated Botanical Living & Mindful Living Essentials
        </p>
        <p className="text-[11px] text-[#646E5F] mt-1">
          Support Jasmine Store by exploring verified partner offerings.
        </p>
      </div>

      {/* Pro Upgrade Teaser */}
      <div className="mt-2 text-[10px] text-[#5F7456] font-medium flex items-center space-x-1 hover:text-[#46583E] cursor-pointer">
        <Sparkles className="w-3 h-3 text-[#C89D5C]" />
        <span>Want an ad-free experience? Upgrade to Jasmine Store Pro for ₨ 1,499</span>
      </div>
    </div>
  );
};
