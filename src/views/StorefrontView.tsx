import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { AdSlot } from '../components/AdSlot';
import { QuickViewModal } from '../components/QuickViewModal';
import {
  Search,
  Filter,
  ArrowUpDown,
  Star,
  ExternalLink,
  Eye,
  Sparkles,
  ShoppingBag,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

interface StorefrontViewProps {
  currency: 'PKR' | 'USD';
  onOpenCheckout: (planId?: string) => void;
  setCurrentTab: (tab: string) => void;
}

export const StorefrontView: React.FC<StorefrontViewProps> = ({
  currency,
  onOpenCheckout,
  setCurrentTab,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('featured');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const categories = [
    { id: 'all', label: 'All Curated Finds' },
    { id: 'Home & Living', label: 'Home & Decor' },
    { id: 'Jewelry & Watches', label: 'Botanical Jewelry' },
    { id: 'Kitchen & Dining', label: 'Ceramics & Tea' },
    { id: 'Tech & Workspace', label: 'Minimalist Tech' },
    { id: 'Beauty & Health', label: 'Natural Wellness' },
  ];

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/aliexpress/products?category=${encodeURIComponent(category)}&q=${encodeURIComponent(searchQuery)}&sort=${sortBy}`);
      const data = await res.json();
      if (data.data) {
        setProducts(data.data);
      }
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category, sortBy]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts();
  };

  return (
    <div className="space-y-10 animate-in fade-in">
      {/* 1. HERO BANNER */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#EFE9D8] via-[#FFFDF9] to-[#EFE9D8] border border-[#E2DBC9] p-8 md:p-14 shadow-botanical">
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#5F7456]/15 border border-[#5F7456]/30 text-[#46583E] text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#C89D5C]" />
            <span>Official Jasmine Store Collection • Verified Global Deals</span>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#2C3528] tracking-tight leading-tight">
            Curated Botanical Living & Mindful Spaces
          </h1>

          <p className="text-sm md:text-base text-[#646E5F] leading-relaxed">
            Discover artisanal ceramics, sage-toned workspace accessories, and natural jasmine essences — handpicked for quiet luxury, durable quality, and direct manufacturer pricing via AliExpress.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => {
                const el = document.getElementById('catalog-grid');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-6 py-3 bg-[#5F7456] hover:bg-[#46583E] text-[#FFFDF9] text-xs font-bold rounded-xl shadow-botanical flex items-center space-x-2 transition-transform active:scale-95"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Explore Affiliate Catalog</span>
            </button>

            <button
              onClick={() => setCurrentTab('apps')}
              className="px-6 py-3 bg-[#FFFDF9] hover:bg-[#EFE9D8] border border-[#E2DBC9] text-[#2C3528] text-xs font-bold rounded-xl shadow-sm flex items-center space-x-2 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#C89D5C]" />
              <span>Free Micro-SaaS Suite</span>
            </button>
          </div>

          {/* Trust points */}
          <div className="flex items-center space-x-4 pt-3 text-[11px] text-[#646E5F]">
            <span className="flex items-center space-x-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#5F7456]" />
              <span>Direct AliExpress Verified Stores</span>
            </span>
            <span className="flex items-center space-x-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#5F7456]" />
              <span>Global Buyer Protection</span>
            </span>
          </div>
        </div>

        {/* Decorative Botanical Leaf Pattern / Glow */}
        <div className="absolute right-0 top-0 w-80 h-full opacity-20 pointer-events-none hidden lg:block bg-gradient-to-l from-[#5F7456] to-transparent rounded-r-3xl"></div>
      </section>

      {/* 2. LEADERBOARD GOOGLE ADSENSE PLACEMENT */}
      <AdSlot slotType="leaderboard" />

      {/* 3. CONTROLS: CATEGORIES, SEARCH & SORT */}
      <section id="catalog-grid" className="space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Category Pills */}
          <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  category === cat.id
                    ? 'bg-[#5F7456] text-[#FFFDF9] shadow-sm'
                    : 'bg-[#FFFDF9] text-[#646E5F] border border-[#E2DBC9] hover:bg-[#EFE9D8] hover:text-[#2C3528]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search & Sort Controls */}
          <div className="flex items-center space-x-2 w-full md:w-auto">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 md:w-64">
              <input
                type="text"
                placeholder="Search botanical finds..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#FFFDF9] border border-[#E2DBC9] rounded-xl text-xs text-[#2C3528] placeholder-[#8E9989] focus:outline-none focus:border-[#5F7456]"
              />
              <Search className="w-4 h-4 text-[#8E9989] absolute left-3 top-2.5" />
            </form>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="py-2 px-3 bg-[#FFFDF9] border border-[#E2DBC9] rounded-xl text-xs text-[#2C3528] focus:outline-none focus:border-[#5F7456]"
            >
              <option value="featured">Featured Curated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated (4.8+)</option>
              <option value="orders">Most Orders</option>
            </select>
          </div>
        </div>

        {/* 4. PRODUCT GRID */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-12">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-[#FFFDF9] rounded-2xl p-4 border border-[#E2DBC9] animate-pulse space-y-3">
                <div className="w-full h-48 bg-[#EFE9D8] rounded-xl"></div>
                <div className="h-4 bg-[#EFE9D8] rounded w-3/4"></div>
                <div className="h-3 bg-[#EFE9D8] rounded w-1/2"></div>
                <div className="h-8 bg-[#EFE9D8] rounded"></div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] space-y-3">
            <ShoppingBag className="w-10 h-10 text-[#8E9989] mx-auto" />
            <h4 className="font-serif text-lg font-bold text-[#2C3528]">No Products Match Your Filter</h4>
            <p className="text-xs text-[#646E5F]">
              Try searching for different keywords or reset your category selection.
            </p>
            <button
              onClick={() => {
                setCategory('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 bg-[#5F7456] text-[#FFFDF9] text-xs font-bold rounded-lg"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product, index) => {
                const displayPrice = currency === 'PKR' ? `₨ ${product.price_pkr.toLocaleString()}` : `$${product.price_usd.toFixed(2)}`;
                const displayOriginal = product.original_price_usd
                  ? currency === 'PKR'
                    ? `₨ ${Math.round(product.original_price_usd * 278.5).toLocaleString()}`
                    : `$${product.original_price_usd.toFixed(2)}`
                  : null;

                return (
                  <React.Fragment key={product.id}>
                    <div className="group bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] overflow-hidden shadow-botanical hover:shadow-botanical-lg transition-all duration-300 flex flex-col justify-between">
                      {/* Image Container */}
                      <div className="relative bg-[#EFE9D8]/40 h-52 overflow-hidden">
                        <img
                          src={product.image_url}
                          alt={product.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />

                        {/* Curated Tag Badge */}
                        {product.curated_tag && (
                          <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#C89D5C] text-[#FFFDF9] text-[10px] font-extrabold uppercase tracking-wider shadow-sm">
                            {product.curated_tag}
                          </span>
                        )}

                        {/* Quick View Button */}
                        <button
                          onClick={() => setQuickViewProduct(product)}
                          className="absolute bottom-3 right-3 p-2 bg-[#FFFDF9]/90 hover:bg-[#FFFDF9] text-[#2C3528] rounded-xl shadow-md backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Quick View Details"
                        >
                          <Eye className="w-4 h-4 text-[#5F7456]" />
                        </button>
                      </div>

                      {/* Content */}
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between text-[11px] text-[#646E5F] mb-1">
                            <span className="uppercase tracking-wider font-semibold text-[#5F7456]">{product.category}</span>
                            <div className="flex items-center space-x-1 text-[#C89D5C]">
                              <Star className="w-3.5 h-3.5 fill-current" />
                              <span className="font-bold text-[#2C3528]">{product.rating}</span>
                              <span className="text-[#8E9989]">({product.orders_count})</span>
                            </div>
                          </div>

                          <h3
                            onClick={() => setQuickViewProduct(product)}
                            className="font-serif text-sm font-bold text-[#2C3528] group-hover:text-[#46583E] transition-colors line-clamp-2 cursor-pointer leading-snug"
                          >
                            {product.title}
                          </h3>

                          <p className="text-[11px] text-[#646E5F] line-clamp-2 mt-1.5 leading-relaxed">
                            {product.description}
                          </p>
                        </div>

                        {/* Price & Action */}
                        <div className="pt-3 mt-3 border-t border-[#E2DBC9]/60">
                          <div className="flex items-baseline space-x-2 mb-2.5">
                            <span className="text-base font-extrabold text-[#46583E]">
                              {displayPrice}
                            </span>
                            {displayOriginal && (
                              <span className="text-[11px] text-[#8E9989] line-through">
                                {displayOriginal}
                              </span>
                            )}
                          </div>

                          <a
                            href={product.affiliate_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-2.5 px-3 bg-[#5F7456] hover:bg-[#46583E] text-[#FFFDF9] text-xs font-bold rounded-xl shadow-sm flex items-center justify-center space-x-1.5 transition-colors"
                          >
                            <span>Buy on AliExpress</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Inline Responsive AdSlot inserted after 4th product */}
                    {index === 3 && (
                      <div className="col-span-1 sm:col-span-2 lg:col-span-4">
                        <AdSlot slotType="infeed" />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        currency={currency}
      />
    </div>
  );
};
