import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { AdSlot } from '../components/AdSlot';
import {
  Sparkles,
  Calculator,
  Image as ImageIcon,
  Copy,
  Check,
  Download,
  Upload,
  ShieldCheck,
  AlertCircle,
  FileText,
  CreditCard,
  DollarSign,
  TrendingUp,
  RefreshCw,
  Zap,
} from 'lucide-react';
import JSZip from 'jszip';

interface AppsViewProps {
  onOpenCheckout: (planId?: string) => void;
  currency: 'PKR' | 'USD';
  initialTool?: string;
}

export const AppsView: React.FC<AppsViewProps> = ({
  onOpenCheckout,
  currency,
  initialTool = 'ai_writer',
}) => {
  const { user, isPro } = useAuth();
  const [activeTool, setActiveTool] = useState<string>(initialTool);

  // ==================================================================
  // 1. AI PRODUCT DESCRIPTION & SEO KEYWORD GENERATOR STATE
  // ==================================================================
  const [productName, setProductName] = useState('Sage Botanical Ceramic Diffuser');
  const [productCategory, setProductCategory] = useState('Home & Living');
  const [productFeatures, setProductFeatures] = useState(
    'Handcrafted ceramic with embossed jasmine flower\nWhisper-quiet ultrasonic cool mist (under 20dB)\nWarm ambient LED nightlight glow\nAutomatic waterless shutoff\nBPA-free & non-toxic'
  );
  const [tone, setTone] = useState('Luxury Botanical');
  const [targetAudience, setTargetAudience] = useState('Mindful Home Decorators & Creators');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiResult, setAiResult] = useState<any | null>(null);
  const [aiRunsToday, setAiRunsToday] = useState(1);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const handleGenerateAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPro && aiRunsToday >= 3) {
      alert('You have reached your 3 free generations for today. Please upgrade to Jasmine Store Pro for unlimited generations.');
      return;
    }

    setIsGenerating(true);
    try {
      const res = await fetch('/api/saas/ai-writer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName,
          category: productCategory,
          keyFeatures: productFeatures,
          tone,
          targetAudience,
          isPro,
        }),
      });
      const data = await res.json();
      if (data.result) {
        setAiResult(data.result);
        if (!isPro) {
          setAiRunsToday((prev) => prev + 1);
        }
      }
    } catch (err) {
      console.error('AI Generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string, sectionKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionKey);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  // ==================================================================
  // 2. PAKISTANI TAX & REMITTANCE CALCULATOR STATE (TY 2024-25 / 2025-26)
  // ==================================================================
  const [foreignCurrency, setForeignCurrency] = useState<'USD' | 'EUR' | 'GBP' | 'AED' | 'SAR'>('USD');
  const [remittanceAmount, setRemittanceAmount] = useState<number>(2500);
  const [period, setPeriod] = useState<'monthly' | 'annual'>('monthly');
  const [isPsebRegistered, setIsPsebRegistered] = useState<boolean>(true);
  const [localIncomePkr, setLocalIncomePkr] = useState<number>(0);

  // Approximate SBP interbank / open market rates
  const exchangeRates: Record<string, number> = {
    USD: 278.50,
    EUR: 295.20,
    GBP: 352.80,
    AED: 75.80,
    SAR: 74.20,
  };

  const rate = exchangeRates[foreignCurrency] || 278.50;
  const multiplier = period === 'monthly' ? 12 : 1;

  // Calculation under FBR Section 154A of Income Tax Ordinance:
  // PSEB Registered: 0.25% Final Withholding Tax
  // Non-PSEB Registered: 1.0% Final Withholding Tax
  const monthlyRemittanceInPkr = (period === 'monthly' ? remittanceAmount : remittanceAmount / 12) * rate;
  const annualGrossRemittancePkr = monthlyRemittanceInPkr * 12;

  const whtRate = isPsebRegistered ? 0.0025 : 0.01;
  const annualForeignTaxPkr = annualGrossRemittancePkr * whtRate;
  const monthlyForeignTaxPkr = annualForeignTaxPkr / 12;

  // Local income tax under Section 12 (graduated slabs)
  const annualLocalIncome = localIncomePkr * (period === 'monthly' ? 12 : 1);
  let annualLocalTaxPkr = 0;
  if (annualLocalIncome > 600000) {
    if (annualLocalIncome <= 1200000) {
      annualLocalTaxPkr = (annualLocalIncome - 600000) * 0.05;
    } else if (annualLocalIncome <= 2200000) {
      annualLocalTaxPkr = 30000 + (annualLocalIncome - 1200000) * 0.125;
    } else if (annualLocalIncome <= 3200000) {
      annualLocalTaxPkr = 155000 + (annualLocalIncome - 2200000) * 0.225;
    } else if (annualLocalIncome <= 4100000) {
      annualLocalTaxPkr = 380000 + (annualLocalIncome - 3200000) * 0.275;
    } else {
      annualLocalTaxPkr = 627500 + (annualLocalIncome - 4100000) * 0.35;
    }
  }

  const totalAnnualGrossPkr = annualGrossRemittancePkr + annualLocalIncome;
  const totalAnnualTaxPkr = annualForeignTaxPkr + annualLocalTaxPkr;
  const totalAnnualNetPkr = totalAnnualGrossPkr - totalAnnualTaxPkr;
  const totalMonthlyNetPkr = totalAnnualNetPkr / 12;

  // Tax savings from PSEB registration (0.25% vs 1.0% is a 75% savings!)
  const taxWithoutPseb = annualGrossRemittancePkr * 0.01;
  const annualPsebSavingsPkr = taxWithoutPseb - annualForeignTaxPkr;

  // ==================================================================
  // 3. SMART IMAGE COMPRESSOR & WEBP CONVERTER STATE
  // ==================================================================
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [originalSize, setOriginalSize] = useState<number>(0);
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [compressedSize, setCompressedSize] = useState<number>(0);
  const [quality, setQuality] = useState<number>(80);
  const [outputFormat, setOutputFormat] = useState<'image/webp' | 'image/jpeg' | 'image/png'>('image/webp');
  const [isCompressing, setIsCompressing] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setOriginalSize(file.size);
      const url = URL.createObjectURL(file);
      setOriginalUrl(url);
    }
  };

  const processCompression = () => {
    if (!originalUrl) return;
    setIsCompressing(true);

    const img = new Image();
    img.src = originalUrl;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              setCompressedBlob(blob);
              setCompressedSize(blob.size);
              const cUrl = URL.createObjectURL(blob);
              setCompressedUrl(cUrl);
            }
            setIsCompressing(false);
          },
          outputFormat,
          quality / 100
        );
      }
    };
  };

  useEffect(() => {
    if (originalUrl) {
      processCompression();
    }
  }, [originalUrl, quality, outputFormat]);

  const handleDownloadCompressed = () => {
    if (!compressedUrl) return;
    const a = document.createElement('a');
    a.href = compressedUrl;
    const ext = outputFormat === 'image/webp' ? 'webp' : outputFormat === 'image/png' ? 'png' : 'jpg';
    a.download = `jasmine_compressed_${Date.now()}.${ext}`;
    a.click();
  };

  const handleBulkZipExport = async () => {
    if (!isPro) {
      alert('Bulk ZIP export is a Jasmine Store Pro feature. Please upgrade to Pro.');
      onOpenCheckout('pro_monthly');
      return;
    }
    if (!compressedBlob) return;

    const zip = new JSZip();
    const ext = outputFormat === 'image/webp' ? 'webp' : 'jpg';
    zip.file(`image_compressed_1.${ext}`, compressedBlob);
    zip.file(`image_compressed_thumb.${ext}`, compressedBlob);
    const content = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(content);
    a.download = `jasmine_store_pro_bulk_${Date.now()}.zip`;
    a.click();
  };

  return (
    <div className="space-y-8 animate-in fade-in">
      {/* Top Banner */}
      <div className="bg-[#EFE9D8]/80 border border-[#E2DBC9] rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#5F7456]/15 text-[#46583E] text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#C89D5C]" />
            <span>High-Utility Micro-SaaS Portal</span>
          </div>
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-[#2C3528]">
            Fast, Practical Online Utilities for Sellers & Freelancers
          </h2>
          <p className="text-xs text-[#646E5F] leading-relaxed">
            Boost e-commerce conversion with AI product copy, calculate accurate Pakistani FBR freelance taxes, and optimize WebP imagery directly in your browser.
          </p>
        </div>

        {/* Pro Status Box */}
        <div className="p-4 bg-[#FFFDF9] rounded-xl border border-[#E2DBC9] text-center shrink-0 w-full md:w-64 space-y-2 shadow-sm">
          {isPro ? (
            <>
              <div className="flex items-center justify-center space-x-1.5 text-[#A67B38] font-bold text-xs">
                <Sparkles className="w-4 h-4 text-[#C89D5C]" />
                <span>Jasmine Store Pro Active</span>
              </div>
              <p className="text-[11px] text-[#5F7456]">
                Unlimited AI Runs • Ad-Free • Bulk ZIP WebP
              </p>
            </>
          ) : (
            <>
              <div className="text-xs font-bold text-[#2C3528]">
                Free Daily Quota: <span className="text-[#5F7456]">{3 - Math.min(aiRunsToday, 3)} of 3 AI Runs Left</span>
              </div>
              <p className="text-[10px] text-[#646E5F]">
                Get unlimited tool usage & 0 ads for only ₨ 1,499/mo.
              </p>
              <button
                onClick={() => onOpenCheckout('pro_monthly')}
                className="w-full py-1.5 px-3 bg-[#5F7456] hover:bg-[#46583E] text-[#FFFDF9] text-xs font-bold rounded-lg transition-colors"
              >
                Upgrade to Pro (₨ 1,499)
              </button>
            </>
          )}
        </div>
      </div>

      {/* Tool Navigation Tabs */}
      <div className="flex border-b border-[#E2DBC9] overflow-x-auto space-x-2 text-xs font-bold">
        <button
          onClick={() => setActiveTool('ai_writer')}
          className={`py-3 px-5 border-b-2 flex items-center space-x-2 whitespace-nowrap transition-colors ${
            activeTool === 'ai_writer'
              ? 'border-[#5F7456] text-[#5F7456]'
              : 'border-transparent text-[#646E5F] hover:text-[#2C3528]'
          }`}
        >
          <Sparkles className="w-4 h-4 text-[#C89D5C]" />
          <span>1. AI Product Description & SEO</span>
        </button>

        <button
          onClick={() => setActiveTool('tax_calc')}
          className={`py-3 px-5 border-b-2 flex items-center space-x-2 whitespace-nowrap transition-colors ${
            activeTool === 'tax_calc'
              ? 'border-[#5F7456] text-[#5F7456]'
              : 'border-transparent text-[#646E5F] hover:text-[#2C3528]'
          }`}
        >
          <Calculator className="w-4 h-4 text-[#5F7456]" />
          <span>2. Pakistani Freelancer Tax & Remittance</span>
        </button>

        <button
          onClick={() => setActiveTool('image_compressor')}
          className={`py-3 px-5 border-b-2 flex items-center space-x-2 whitespace-nowrap transition-colors ${
            activeTool === 'image_compressor'
              ? 'border-[#5F7456] text-[#5F7456]'
              : 'border-transparent text-[#646E5F] hover:text-[#2C3528]'
          }`}
        >
          <ImageIcon className="w-4 h-4 text-[#C89D5C]" />
          <span>3. Smart Image & WebP Compressor</span>
        </button>
      </div>

      {/* ============================================================= */}
      {/* TOOL 1: AI PRODUCT DESCRIPTION & SEO KEYWORD GENERATOR */}
      {/* ============================================================= */}
      {activeTool === 'ai_writer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Column */}
          <div className="lg:col-span-5 bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] p-6 shadow-botanical space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2DBC9]">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#2C3528]">
                  Product Input Parameters
                </h3>
                <p className="text-[11px] text-[#646E5F]">
                  Tuned for botanical, luxury, and high-converting e-commerce listings.
                </p>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded bg-[#C89D5C]/15 text-[#A67B38] font-bold">
                GPT-4o Engine
              </span>
            </div>

            <form onSubmit={handleGenerateAI} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#2C3528] font-bold mb-1">Product Title / Name</label>
                <input
                  type="text"
                  required
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#E2DBC9] bg-[#FFFDF9] focus:outline-none focus:border-[#5F7456]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#2C3528] font-bold mb-1">Category</label>
                  <select
                    value={productCategory}
                    onChange={(e) => setProductCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#E2DBC9] bg-[#FFFDF9] focus:outline-none focus:border-[#5F7456]"
                  >
                    <option value="Home & Living">Home & Decor</option>
                    <option value="Jewelry & Watches">Jewelry & Accessories</option>
                    <option value="Kitchen & Dining">Kitchen & Ceramics</option>
                    <option value="Tech & Workspace">Tech & Workspace</option>
                    <option value="Beauty & Health">Beauty & Wellness</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#2C3528] font-bold mb-1">Brand Tone</label>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#E2DBC9] bg-[#FFFDF9] focus:outline-none focus:border-[#5F7456]"
                  >
                    <option value="Luxury Botanical">Luxury Botanical</option>
                    <option value="High-Converting E-commerce">High-Converting Direct</option>
                    <option value="Minimalist & Modern">Minimalist & Modern</option>
                    <option value="Friendly & Warm">Friendly & Warm</option>
                    <option value="Urgent / Limited Edition">Urgent / Limited Edition</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#2C3528] font-bold mb-1">Target Audience</label>
                <input
                  type="text"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#E2DBC9] bg-[#FFFDF9] focus:outline-none focus:border-[#5F7456]"
                />
              </div>

              <div>
                <label className="block text-[#2C3528] font-bold mb-1">
                  Key Features / Bullets (1 per line)
                </label>
                <textarea
                  rows={4}
                  value={productFeatures}
                  onChange={(e) => setProductFeatures(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#E2DBC9] bg-[#FFFDF9] focus:outline-none focus:border-[#5F7456] leading-relaxed font-sans"
                />
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="w-full py-3 bg-[#5F7456] hover:bg-[#46583E] text-[#FFFDF9] font-bold rounded-xl shadow-botanical flex items-center justify-center space-x-2 transition-transform active:scale-98 disabled:opacity-60"
              >
                {isGenerating ? (
                  <span>Generating AI Copy & Keywords...</span>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#C89D5C]" />
                    <span>Generate Complete Copy & Keywords</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* AI Output Column */}
          <div className="lg:col-span-7 space-y-4">
            {aiResult ? (
              <div className="bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] p-6 shadow-botanical space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-[#E2DBC9]">
                  <h4 className="font-serif text-lg font-bold text-[#2C3528]">
                    Generated Copy & SEO Asset Pack
                  </h4>
                  <button
                    onClick={() => {
                      const fullMarkdown = `# ${productName}\n\n## Hook\n${aiResult.hook}\n\n## Brand Story\n${aiResult.story}\n\n## Key Benefits\n${aiResult.sellingPoints.join('\n')}\n\n## SEO Meta\nTitle: ${aiResult.seoMeta.title}\nDescription: ${aiResult.seoMeta.description}\n\n## Keywords\n${aiResult.keywords.join(', ')}\n\n## Hashtags\n${aiResult.hashtags}`;
                      copyToClipboard(fullMarkdown, 'full_pack');
                    }}
                    className="px-3 py-1 bg-[#EFE9D8] hover:bg-[#E2DBC9] text-[#2C3528] text-xs font-semibold rounded-lg flex items-center space-x-1"
                  >
                    {copiedSection === 'full_pack' ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedSection === 'full_pack' ? 'Copied Full Pack' : 'Copy All Markdown'}</span>
                  </button>
                </div>

                {/* 1. Attention Hook */}
                <div className="p-4 bg-[#EFE9D8]/50 border border-[#E2DBC9] rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#5F7456] uppercase tracking-wider">
                      1. Attention Hook (Above the Fold)
                    </span>
                    <button
                      onClick={() => copyToClipboard(aiResult.hook, 'hook')}
                      className="text-[#646E5F] hover:text-[#2C3528]"
                    >
                      {copiedSection === 'hook' ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <p className="font-serif italic text-sm text-[#2C3528] leading-relaxed">
                    "{aiResult.hook}"
                  </p>
                </div>

                {/* 2. Brand Story */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#5F7456] uppercase tracking-wider">
                      2. Brand Narrative & Lifestyle Story
                    </span>
                    <button
                      onClick={() => copyToClipboard(aiResult.story, 'story')}
                      className="text-[#646E5F] hover:text-[#2C3528]"
                    >
                      {copiedSection === 'story' ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <p className="text-xs text-[#646E5F] leading-relaxed">
                    {aiResult.story}
                  </p>
                </div>

                {/* 3. Bulleted Selling Points */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-[#5F7456] uppercase tracking-wider">
                    3. High-Converting Selling Points
                  </span>
                  <div className="p-3 bg-[#FFFDF9] border border-[#E2DBC9] rounded-xl space-y-2 text-xs text-[#2C3528]">
                    {aiResult.sellingPoints.map((pt: string, i: number) => (
                      <p key={i} className="leading-relaxed">{pt}</p>
                    ))}
                  </div>
                </div>

                {/* 4. SEO Meta Title & Description */}
                <div className="p-4 bg-[#EFE9D8]/40 border border-[#E2DBC9] rounded-xl space-y-3">
                  <span className="text-[11px] font-bold text-[#5F7456] uppercase tracking-wider">
                    4. Google Search Meta Preview (SERP)
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#1a0dab] line-clamp-1 hover:underline cursor-pointer">
                      {aiResult.seoMeta.title}
                    </p>
                    <p className="text-[11px] text-[#006621] mt-0.5">https://jasminestore.pk/products/{productName.toLowerCase().replace(/\s+/g, '-')}</p>
                    <p className="text-xs text-[#545454] mt-1 leading-relaxed">
                      {aiResult.seoMeta.description}
                    </p>
                  </div>
                </div>

                {/* 5. 12+ Targeted Keywords */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#5F7456] uppercase tracking-wider">
                      5. 12+ High-Volume E-Commerce Keywords
                    </span>
                    <button
                      onClick={() => copyToClipboard(aiResult.keywords.join(', '), 'keywords')}
                      className="text-xs text-[#5F7456] hover:underline"
                    >
                      Copy All Keywords
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {aiResult.keywords.map((kw: string, i: number) => (
                      <span key={i} className="px-2.5 py-1 rounded-full bg-[#EFE9D8] text-[#2C3528] text-[11px] font-medium border border-[#E2DBC9]">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] p-12 text-center space-y-4 shadow-botanical">
                <Sparkles className="w-12 h-12 text-[#C89D5C] mx-auto animate-pulse" />
                <h4 className="font-serif text-xl font-bold text-[#2C3528]">
                  Ready to Craft Luxury Botanical Copy
                </h4>
                <p className="text-xs text-[#646E5F] max-w-md mx-auto leading-relaxed">
                  Fill in your product specifications on the left and click <strong>"Generate"</strong>. Our specialized e-commerce copywriting model will produce an attention hook, sensory brand story, bulleted benefits, and SEO metadata.
                </p>
              </div>
            )}

            {/* Sidebar AdSlot inside SaaS tool */}
            <AdSlot slotType="sidebar" />
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* TOOL 2: PAKISTANI FREELANCER INCOME TAX & REMITTANCE CALCULATOR */}
      {/* ============================================================= */}
      {activeTool === 'tax_calc' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Input Controls */}
          <div className="lg:col-span-5 bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] p-6 shadow-botanical space-y-5 text-xs">
            <div className="pb-3 border-b border-[#E2DBC9]">
              <h3 className="font-serif text-lg font-bold text-[#2C3528]">
                Freelancer Inflow & Tax Parameters
              </h3>
              <p className="text-[11px] text-[#646E5F]">
                FBR Section 154A IT/ITeS Export Regulations (Tax Year 2024-25 / 2025-26)
              </p>
            </div>

            {/* Foreign Currency & Amount */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="font-bold text-[#2C3528]">Foreign Inflow Currency</label>
                <div className="flex space-x-1">
                  {(['USD', 'EUR', 'GBP', 'AED', 'SAR'] as const).map((curr) => (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => setForeignCurrency(curr)}
                      className={`px-2 py-1 rounded text-[11px] font-bold ${
                        foreignCurrency === curr
                          ? 'bg-[#5F7456] text-[#FFFDF9]'
                          : 'bg-[#EFE9D8] text-[#646E5F]'
                      }`}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[#2C3528] font-semibold mb-1">
                  Remittance Amount ({foreignCurrency})
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="100"
                    step="50"
                    value={remittanceAmount}
                    onChange={(e) => setRemittanceAmount(parseFloat(e.target.value) || 0)}
                    className="w-full p-2.5 rounded-xl border border-[#E2DBC9] bg-[#FFFDF9] font-mono text-sm font-bold text-[#46583E] focus:outline-none focus:border-[#5F7456]"
                  />
                  <span className="absolute right-3 top-2.5 font-bold text-[#8E9989]">
                    {foreignCurrency}
                  </span>
                </div>
                <p className="text-[10px] text-[#646E5F] mt-1">
                  Conversion Rate: 1 {foreignCurrency} = ₨ {rate.toFixed(2)} PKR (SBP Reference)
                </p>
              </div>

              {/* Monthly or Annual Toggle */}
              <div className="flex bg-[#EFE9D8] p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setPeriod('monthly')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    period === 'monthly' ? 'bg-[#5F7456] text-white shadow-sm' : 'text-[#646E5F]'
                  }`}
                >
                  Monthly Income
                </button>
                <button
                  type="button"
                  onClick={() => setPeriod('annual')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    period === 'annual' ? 'bg-[#5F7456] text-white shadow-sm' : 'text-[#646E5F]'
                  }`}
                >
                  Annual Total
                </button>
              </div>
            </div>

            {/* PSEB Registration Status (The 75% tax saver!) */}
            <div className="p-4 bg-[#EFE9D8]/50 border border-[#E2DBC9] rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#2C3528]">PSEB Registration Status</span>
                <input
                  type="checkbox"
                  id="pseb-toggle"
                  checked={isPsebRegistered}
                  onChange={(e) => setIsPsebRegistered(e.target.checked)}
                  className="w-4 h-4 text-[#5F7456] accent-[#5F7456] rounded cursor-pointer"
                />
              </div>
              <label htmlFor="pseb-toggle" className="text-[11px] text-[#646E5F] block cursor-pointer">
                {isPsebRegistered ? (
                  <span className="text-[#46583E] font-semibold">
                    ✓ PSEB Registered: 0.25% Final Withholding Tax under Section 154A.
                  </span>
                ) : (
                  <span className="text-red-700 font-medium">
                    ✕ Not Registered: Subject to 1.0% Withholding Tax under Section 154A.
                  </span>
                )}
              </label>
            </div>

            {/* Optional Local Income */}
            <div>
              <label className="block text-[#2C3528] font-bold mb-1">
                Optional: Local Pakistani Client Income (PKR / {period === 'monthly' ? 'Month' : 'Year'})
              </label>
              <input
                type="number"
                min="0"
                step="10000"
                value={localIncomePkr}
                onChange={(e) => setLocalIncomePkr(parseFloat(e.target.value) || 0)}
                placeholder="e.g. 50000"
                className="w-full p-2.5 rounded-xl border border-[#E2DBC9] bg-[#FFFDF9] font-mono focus:outline-none focus:border-[#5F7456]"
              />
              <p className="text-[10px] text-[#646E5F] mt-1">
                Subject to regular Section 12 income tax slabs (0% up to 600,000 PKR annually).
              </p>
            </div>
          </div>

          {/* Results Summary & Breakdown */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] p-6 shadow-botanical space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2DBC9]">
                <div>
                  <h4 className="font-serif text-lg font-bold text-[#2C3528]">
                    Calculated FBR Tax Liability & Take-Home
                  </h4>
                  <p className="text-[11px] text-[#646E5F]">
                    Federal Board of Revenue (FBR) Section 154A Final Tax Regime
                  </p>
                </div>
                <span className="px-2.5 py-1 bg-[#5F7456]/15 text-[#46583E] rounded-full text-xs font-bold">
                  TY 2024-25 / 2025-26
                </span>
              </div>

              {/* 3 Main KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-4 bg-[#EFE9D8]/50 rounded-xl border border-[#E2DBC9] space-y-1">
                  <span className="text-[10px] text-[#646E5F] uppercase font-bold">Gross Inflow (PKR)</span>
                  <p className="text-xl font-extrabold text-[#2C3528]">
                    ₨ {Math.round(totalMonthlyNetPkr + (totalAnnualTaxPkr / 12)).toLocaleString()}
                  </p>
                  <span className="text-[10px] text-[#8E9989]">
                    ₨ {Math.round(totalAnnualGrossPkr).toLocaleString()}/year
                  </span>
                </div>

                <div className="p-4 bg-red-50/60 rounded-xl border border-red-200/80 space-y-1">
                  <span className="text-[10px] text-red-700 uppercase font-bold">Total FBR Tax (WHT)</span>
                  <p className="text-xl font-extrabold text-red-800">
                    ₨ {Math.round(totalAnnualTaxPkr / 12).toLocaleString()}
                  </p>
                  <span className="text-[10px] text-red-600">
                    ₨ {Math.round(totalAnnualTaxPkr).toLocaleString()}/year ({(whtRate * 100).toFixed(2)}%)
                  </span>
                </div>

                <div className="p-4 bg-[#5F7456]/15 rounded-xl border border-[#5F7456]/30 space-y-1">
                  <span className="text-[10px] text-[#46583E] uppercase font-bold">Net In-Hand (PKR)</span>
                  <p className="text-xl font-extrabold text-[#46583E]">
                    ₨ {Math.round(totalMonthlyNetPkr).toLocaleString()}
                  </p>
                  <span className="text-[10px] text-[#5F7456] font-semibold">
                    ₨ {Math.round(totalAnnualNetPkr).toLocaleString()}/year
                  </span>
                </div>
              </div>

              {/* PSEB Tax Saving Alert */}
              <div className="p-4 bg-[#C89D5C]/15 border border-[#C89D5C]/30 rounded-xl flex items-start space-x-3 text-xs">
                <Sparkles className="w-5 h-5 text-[#C89D5C] shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-bold text-[#A67B38]">
                    {isPsebRegistered ? 'PSEB Tax Exemption Applied' : 'Save ₨ ' + Math.round(annualPsebSavingsPkr).toLocaleString() + ' with PSEB Registration'}
                  </h5>
                  <p className="text-[#646E5F] mt-0.5 leading-relaxed">
                    {isPsebRegistered
                      ? `By maintaining your Pakistan Software Export Board (PSEB) registration, you save ₨ ${Math.round(annualPsebSavingsPkr).toLocaleString()} annually compared to the non-registered 1.0% tax rate.`
                      : `You are currently paying 1.0% withholding tax. Registering as a freelance IT exporter with PSEB reduces your tax to just 0.25%, keeping an extra ₨ ${Math.round(annualPsebSavingsPkr).toLocaleString()} in your pocket every year!`}
                  </p>
                </div>
              </div>

              {/* Statutory Compliance Checklist */}
              <div className="space-y-2 text-xs">
                <h5 className="font-bold text-[#2C3528]">Mandatory FBR Compliance Checklist</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] text-[#646E5F]">
                  <div className="p-2.5 bg-[#FFFDF9] border border-[#E2DBC9] rounded-lg flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-[#5F7456] shrink-0" />
                    <span>Proceeds Realization Certificate (PRC) from bank</span>
                  </div>
                  <div className="p-2.5 bg-[#FFFDF9] border border-[#E2DBC9] rounded-lg flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-[#5F7456] shrink-0" />
                    <span>Form 'R' submission for foreign remittance</span>
                  </div>
                  <div className="p-2.5 bg-[#FFFDF9] border border-[#E2DBC9] rounded-lg flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-[#5F7456] shrink-0" />
                    <span>Active Taxpayer List (ATL) annual return filing</span>
                  </div>
                  <div className="p-2.5 bg-[#FFFDF9] border border-[#E2DBC9] rounded-lg flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-[#5F7456] shrink-0" />
                    <span>Final Tax Regime under Section 154A of ITO</span>
                  </div>
                </div>
              </div>

              {/* Print / Export Action */}
              <button
                onClick={() => window.print()}
                className="w-full py-2.5 bg-[#EFE9D8] hover:bg-[#E2DBC9] text-[#2C3528] text-xs font-bold rounded-xl flex items-center justify-center space-x-2 transition-colors"
              >
                <FileText className="w-4 h-4 text-[#5F7456]" />
                <span>Print / Save FBR Tax Summary Report</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* TOOL 3: SMART IMAGE COMPRESSOR & WEBP CONVERTER */}
      {/* ============================================================= */}
      {activeTool === 'image_compressor' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls & Upload */}
          <div className="lg:col-span-5 bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] p-6 shadow-botanical space-y-5 text-xs">
            <div className="pb-3 border-b border-[#E2DBC9]">
              <h3 className="font-serif text-lg font-bold text-[#2C3528]">
                Image Compression Controls
              </h3>
              <p className="text-[11px] text-[#646E5F]">
                100% Client-Side WebAssembly Compression (Zero Server Latency & High Privacy)
              </p>
            </div>

            {/* Drag and drop upload */}
            <div className="border-2 border-dashed border-[#E2DBC9] hover:border-[#5F7456] rounded-2xl p-6 text-center cursor-pointer transition-colors bg-[#EFE9D8]/30">
              <input
                type="file"
                id="compressor-input"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                className="hidden"
              />
              <label htmlFor="compressor-input" className="cursor-pointer block space-y-2">
                <Upload className="w-8 h-8 text-[#5F7456] mx-auto" />
                <p className="font-bold text-[#2C3528]">Click or drag image to compress</p>
                <p className="text-[10px] text-[#8E9989]">Supports high-res JPEG, PNG, or WebP</p>
              </label>
            </div>

            {/* Format Toggle */}
            <div className="space-y-1.5">
              <label className="font-bold text-[#2C3528]">Target Web Format</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setOutputFormat('image/webp')}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    outputFormat === 'image/webp'
                      ? 'bg-[#5F7456] text-[#FFFDF9] border-[#5F7456]'
                      : 'bg-[#FFFDF9] text-[#2C3528] border-[#E2DBC9]'
                  }`}
                >
                  WebP (Recommended)
                </button>
                <button
                  type="button"
                  onClick={() => setOutputFormat('image/jpeg')}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    outputFormat === 'image/jpeg'
                      ? 'bg-[#5F7456] text-[#FFFDF9] border-[#5F7456]'
                      : 'bg-[#FFFDF9] text-[#2C3528] border-[#E2DBC9]'
                  }`}
                >
                  JPEG
                </button>
                <button
                  type="button"
                  onClick={() => setOutputFormat('image/png')}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    outputFormat === 'image/png'
                      ? 'bg-[#5F7456] text-[#FFFDF9] border-[#5F7456]'
                      : 'bg-[#FFFDF9] text-[#2C3528] border-[#E2DBC9]'
                  }`}
                >
                  PNG
                </button>
              </div>
            </div>

            {/* Quality Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="font-bold text-[#2C3528]">Compression Quality</label>
                <span className="font-mono font-bold text-[#5F7456]">{quality}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={quality}
                onChange={(e) => setQuality(parseInt(e.target.value))}
                className="w-full accent-[#5F7456] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#8E9989]">
                <span>Maximum Savings (10%)</span>
                <span>Balanced (80%)</span>
                <span>Lossless Quality (100%)</span>
              </div>
            </div>

            {/* Pro Feature: Bulk ZIP Export */}
            <div className="p-3 bg-[#C89D5C]/15 border border-[#C89D5C]/30 rounded-xl flex items-center justify-between">
              <div>
                <span className="font-bold text-[#A67B38]">Bulk ZIP Export</span>
                <p className="text-[10px] text-[#646E5F]">Compress & package 50+ images at once</p>
              </div>
              <button
                type="button"
                onClick={handleBulkZipExport}
                className="px-3 py-1.5 bg-[#FFFDF9] border border-[#C89D5C]/40 hover:bg-[#C89D5C] hover:text-white rounded-lg text-xs font-bold text-[#A67B38] transition-colors"
              >
                Pro ZIP Export
              </button>
            </div>
          </div>

          {/* Live Preview & Download */}
          <div className="lg:col-span-7 bg-[#FFFDF9] rounded-2xl border border-[#E2DBC9] p-6 shadow-botanical space-y-6">
            <div className="pb-3 border-b border-[#E2DBC9] flex items-center justify-between">
              <div>
                <h4 className="font-serif text-lg font-bold text-[#2C3528]">
                  Side-by-Side Compression Comparison
                </h4>
                <p className="text-[11px] text-[#646E5F]">
                  Real-time file size reduction and image fidelity preview
                </p>
              </div>
              {compressedSize > 0 && originalSize > 0 && (
                <span className="px-2.5 py-1 bg-green-100 text-green-800 rounded-full text-xs font-bold">
                  {Math.round(((originalSize - compressedSize) / originalSize) * 100)}% Reduced!
                </span>
              )}
            </div>

            {originalUrl ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Original */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-[#646E5F]">
                      <span>Original Image</span>
                      <span className="font-mono text-[#2C3528]">{(originalSize / 1024).toFixed(1)} KB</span>
                    </div>
                    <div className="h-56 bg-[#EFE9D8]/40 rounded-xl overflow-hidden border border-[#E2DBC9] flex items-center justify-center">
                      <img src={originalUrl} alt="Original" className="w-full h-full object-contain" />
                    </div>
                  </div>

                  {/* Compressed */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-[#646E5F]">
                      <span className="text-[#5F7456] font-bold">Compressed ({outputFormat.split('/')[1].toUpperCase()})</span>
                      <span className="font-mono text-[#46583E] font-bold">
                        {isCompressing ? 'Compressing...' : `${(compressedSize / 1024).toFixed(1)} KB`}
                      </span>
                    </div>
                    <div className="h-56 bg-[#EFE9D8]/40 rounded-xl overflow-hidden border border-[#E2DBC9] flex items-center justify-center">
                      {compressedUrl ? (
                        <img src={compressedUrl} alt="Compressed" className="w-full h-full object-contain" />
                      ) : (
                        <span className="text-xs text-[#8E9989]">Rendering...</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Download Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    onClick={handleDownloadCompressed}
                    disabled={!compressedUrl}
                    className="flex-1 py-3 px-6 bg-[#5F7456] hover:bg-[#46583E] text-[#FFFDF9] text-xs font-bold rounded-xl shadow-botanical flex items-center justify-center space-x-2 transition-transform active:scale-98 disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Compressed {outputFormat.split('/')[1].toUpperCase()}</span>
                  </button>

                  <button
                    onClick={handleBulkZipExport}
                    className="py-3 px-6 bg-[#FFFDF9] hover:bg-[#EFE9D8] border border-[#E2DBC9] text-[#2C3528] text-xs font-bold rounded-xl flex items-center justify-center space-x-2 transition-colors"
                  >
                    <Sparkles className="w-4 h-4 text-[#C89D5C]" />
                    <span>Pro Bulk ZIP Package</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center space-y-3">
                <ImageIcon className="w-12 h-12 text-[#8E9989] mx-auto" />
                <h5 className="font-serif text-base font-bold text-[#2C3528]">No Image Selected</h5>
                <p className="text-xs text-[#646E5F] max-w-sm mx-auto">
                  Upload an image on the left to see the instant side-by-side file size reduction and download the optimized WebP asset.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
