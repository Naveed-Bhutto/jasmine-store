import React from 'react';
import { Product } from '../types';
import { X, Star, ShoppingBag, ExternalLink, ShieldCheck, Truck, RefreshCw } from 'lucide-react';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  currency: 'PKR' | 'USD';
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, onClose, currency }) => {
  if (!product) return null;

  const displayPrice = currency === 'PKR' ? `₨ ${product.price_pkr.toLocaleString()}` : `$${product.price_usd.toFixed(2)}`;
  const displayOriginal = product.original_price_usd
    ? currency === 'PKR'
      ? `₨ ${Math.round(product.original_price_usd * 278.5).toLocaleString()}`
      : `$${product.original_price_usd.toFixed(2)}`
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-3xl bg-[#FFFDF9] rounded-2xl shadow-botanical-lg border border-[#E2DBC9] overflow-hidden flex flex-col md:flex-row">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 p-2 text-[#646E5F] hover:text-[#2C3528] bg-[#FFFDF9]/80 backdrop-blur-md rounded-full border border-[#E2DBC9]"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Product Image */}
        <div className="md:w-1/2 bg-[#EFE9D8]/50 flex items-center justify-center p-6 relative">
          <img
            src={product.image_url}
            alt={product.title}
            className="w-full h-80 object-cover rounded-xl shadow-md border border-[#E2DBC9]"
          />
          {product.curated_tag && (
            <span className="absolute top-8 left-8 px-3 py-1 bg-[#C89D5C] text-[#FFFDF9] text-xs font-bold rounded-full shadow-sm">
              {product.curated_tag}
            </span>
          )}
        </div>

        {/* Product Details */}
        <div className="md:w-1/2 p-6 md:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-[#5F7456] tracking-wider uppercase mb-1">
              <span>{product.category}</span>
              <span>•</span>
              <span className="text-[#646E5F]">AliExpress Verified</span>
            </div>

            <h3 className="font-serif text-xl md:text-2xl font-bold text-[#2C3528] leading-snug">
              {product.title}
            </h3>

            {/* Rating and Orders */}
            <div className="flex items-center space-x-3 my-3">
              <div className="flex items-center text-[#C89D5C]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span className="text-xs font-bold text-[#2C3528]">{product.rating}</span>
              <span className="text-xs text-[#646E5F]">({product.orders_count}+ verified orders)</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline space-x-3 my-4">
              <span className="text-2xl md:text-3xl font-extrabold text-[#46583E]">
                {displayPrice}
              </span>
              {displayOriginal && (
                <span className="text-sm text-[#8E9989] line-through">
                  {displayOriginal}
                </span>
              )}
              <span className="text-xs font-bold text-[#C89D5C] bg-[#C89D5C]/15 px-2 py-0.5 rounded">
                Verified Global Deal
              </span>
            </div>

            <p className="text-xs text-[#646E5F] leading-relaxed mb-6">
              {product.description}
            </p>

            {/* Value Highlights */}
            <div className="grid grid-cols-2 gap-2 text-[11px] text-[#2C3528] mb-6 pt-3 border-t border-[#E2DBC9]">
              <div className="flex items-center space-x-1.5">
                <Truck className="w-3.5 h-3.5 text-[#5F7456]" />
                <span>Standard Global Shipping</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#5F7456]" />
                <span>Buyer Protection</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-[#5F7456]" />
                <span>75-Day Return Policy</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-[#5F7456]" />
                <span>Trackable Order</span>
              </div>
            </div>
          </div>

          {/* Action Button: AliExpress Affiliate Deep Link */}
          <a
            href={product.affiliate_url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 px-6 bg-[#5F7456] hover:bg-[#46583E] text-[#FFFDF9] font-bold rounded-xl shadow-botanical flex items-center justify-center space-x-2 transition-all transform active:scale-98"
          >
            <span>Buy on AliExpress Official Store</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
};
