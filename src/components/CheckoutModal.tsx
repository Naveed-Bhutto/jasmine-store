import React, { useState } from 'react';
import {
  X,
  CreditCard,
  Copy,
  Check,
  Upload,
  ShieldCheck,
  Smartphone,
  Building,
  CheckCircle,
  AlertCircle,
  FileText,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultPlan?: string;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  defaultPlan = 'pro_monthly',
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'raast_bank' | 'jazzcash_easypaisa'>('raast_bank');
  const [selectedPlan, setSelectedPlan] = useState<string>(defaultPlan);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'raast' | 'bank_transfer' | 'nayapay' | 'sadapay' | 'jazzcash' | 'easypaisa'>('raast');
  const [transactionId, setTransactionId] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<any | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Pricing definitions in PKR
  const plans: Record<string, { title: string; price: number; interval: string }> = {
    pro_monthly: { title: 'Pro Monthly', price: 1499, interval: 'month' },
    pro_annual: { title: 'Pro Annual (Save 44%)', price: 9999, interval: 'year' },
    pro_lifetime: { title: 'Pro Lifetime VIP', price: 14999, interval: 'one-time' },
  };

  const currentPrice = plans[selectedPlan]?.price || 1499;

  // Copy helper
  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Image file handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setReceiptFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setReceiptPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit manual transfer or gateway
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName || !email || !phone || !transactionId) {
      setErrorMessage('Please fill in your Full Name, Email, Phone, and Transaction ID (TID).');
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('fullName', fullName);
      formData.append('email', email);
      formData.append('phone', phone);
      formData.append('planId', selectedPlan);
      formData.append('amountPkr', currentPrice.toString());
      formData.append('paymentMethod', paymentMethod);
      formData.append('transactionId', transactionId);
      if (receiptFile) {
        formData.append('receipt', receiptFile);
      }

      const res = await fetch('/api/checkout/manual', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Submission failed');
      }

      setSubmissionSuccess(data.receipt);
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#5F7456', '#C89D5C', '#EFE9D8'],
      });
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred during submission.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="relative w-full max-w-2xl bg-[#FFFDF9] rounded-2xl shadow-botanical-lg border border-[#E2DBC9] overflow-hidden my-8">
        {/* Header */}
        <div className="p-6 bg-[#EFE9D8]/60 border-b border-[#E2DBC9] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-[#5F7456] text-[#FFFDF9] rounded-xl shadow-sm">
              <CreditCard className="w-5 h-5 text-[#C89D5C]" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-[#2C3528]">
                Pakistani Local Checkout & Pro Access
              </h3>
              <p className="text-xs text-[#646E5F]">
                Zero-fee instant transfer via Raast, NayaPay, SadaPay, Bank, or Mobile Wallet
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

        {submissionSuccess ? (
          /* Submission Confirmation Card */
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-[#5F7456]/15 text-[#5F7456] rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h4 className="font-serif text-2xl font-bold text-[#2C3528]">
              Payment Receipt Received!
            </h4>
            <p className="text-xs text-[#646E5F] max-w-md mx-auto leading-relaxed">
              Your submission has been securely registered in Cloudflare D1 and your receipt uploaded to R2.
              Status is currently <strong className="text-[#C89D5C] uppercase">Pending Manual Verification</strong>.
            </p>

            <div className="p-4 bg-[#EFE9D8]/50 border border-[#E2DBC9] rounded-xl text-left max-w-md mx-auto text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#646E5F]">Receipt ID:</span>
                <span className="font-mono font-semibold text-[#2C3528]">{submissionSuccess.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#646E5F]">Transaction ID (TID):</span>
                <span className="font-mono font-bold text-[#5F7456]">{submissionSuccess.transaction_id || submissionSuccess.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#646E5F]">Selected Plan:</span>
                <span className="font-semibold text-[#2C3528] capitalize">{plans[submissionSuccess.plan_id || selectedPlan]?.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#646E5F]">Amount Paid:</span>
                <span className="font-bold text-[#46583E]">₨ {submissionSuccess.amount_pkr || currentPrice}</span>
              </div>
            </div>

            <div className="p-3 bg-[#5F7456]/10 text-[#46583E] rounded-lg text-xs max-w-md mx-auto flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-[#5F7456] shrink-0" />
              <span>Admin reviews and matches receipts within 15–30 minutes during Pakistan business hours (9 AM – 11 PM PKT).</span>
            </div>

            <button
              onClick={() => {
                setSubmissionSuccess(null);
                onClose();
              }}
              className="px-6 py-2.5 bg-[#5F7456] hover:bg-[#46583E] text-[#FFFDF9] text-xs font-bold rounded-xl shadow-sm transition-all"
            >
              Done & Return to Store
            </button>
          </div>
        ) : (
          /* Checkout Form */
          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
            {/* Error banner */}
            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Plan Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#646E5F] mb-2">
                1. Select Jasmine Store Pro Plan
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {Object.entries(plans).map(([key, plan]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedPlan(key)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      selectedPlan === key
                        ? 'border-[#5F7456] bg-[#5F7456]/10 shadow-sm'
                        : 'border-[#E2DBC9] bg-[#FFFDF9] hover:border-[#8E9989]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#2C3528]">{plan.title}</span>
                      {selectedPlan === key && <Check className="w-4 h-4 text-[#5F7456]" />}
                    </div>
                    <div className="mt-1">
                      <span className="text-base font-extrabold text-[#46583E]">₨ {plan.price.toLocaleString()}</span>
                      <span className="text-[10px] text-[#646E5F]">/{plan.interval}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Method Tabs */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#646E5F] mb-2">
                2. Choose Pakistani Payment Method
              </label>
              <div className="flex border-b border-[#E2DBC9] mb-4 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setActiveTab('raast_bank')}
                  className={`py-2 px-4 border-b-2 transition-colors flex items-center space-x-1.5 ${
                    activeTab === 'raast_bank'
                      ? 'border-[#5F7456] text-[#5F7456]'
                      : 'border-transparent text-[#646E5F] hover:text-[#2C3528]'
                  }`}
                >
                  <Building className="w-4 h-4" />
                  <span>Raast / NayaPay / SadaPay / Bank Transfer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('jazzcash_easypaisa')}
                  className={`py-2 px-4 border-b-2 transition-colors flex items-center space-x-1.5 ${
                    activeTab === 'jazzcash_easypaisa'
                      ? 'border-[#5F7456] text-[#5F7456]'
                      : 'border-transparent text-[#646E5F] hover:text-[#2C3528]'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                  <span>JazzCash / EasyPaisa</span>
                </button>
              </div>

              {/* Account Details Box */}
              {activeTab === 'raast_bank' ? (
                <div className="p-4 bg-[#EFE9D8]/50 border border-[#E2DBC9] rounded-xl space-y-3 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-[#E2DBC9]">
                    <div>
                      <span className="font-semibold text-[#2C3528]">State Bank Raast Instant ID:</span>
                      <p className="font-mono text-sm text-[#46583E] font-bold">03001234567</p>
                      <span className="text-[10px] text-[#646E5F]">Title: Jasmine Store Official (Zero Transfer Fee)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard('03001234567', 'raast')}
                      className="px-2.5 py-1 bg-[#FFFDF9] border border-[#E2DBC9] hover:bg-[#EFE9D8] rounded text-[11px] font-medium flex items-center space-x-1"
                    >
                      {copiedField === 'raast' ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedField === 'raast' ? 'Copied' : 'Copy Raast'}</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-[#2C3528]">Bank Alfalah Islamic IBAN:</span>
                      <p className="font-mono text-xs text-[#46583E] font-bold">PK36ALFH0001001001234567</p>
                      <span className="text-[10px] text-[#646E5F]">Account Title: Jasmine Store PK (Pvt) Ltd</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard('PK36ALFH0001001001234567', 'iban')}
                      className="px-2.5 py-1 bg-[#FFFDF9] border border-[#E2DBC9] hover:bg-[#EFE9D8] rounded text-[11px] font-medium flex items-center space-x-1"
                    >
                      {copiedField === 'iban' ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedField === 'iban' ? 'Copied' : 'Copy IBAN'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-[#EFE9D8]/50 border border-[#E2DBC9] rounded-xl space-y-3 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-[#E2DBC9]">
                    <div>
                      <span className="font-semibold text-[#2C3528]">JazzCash Merchant / Wallet:</span>
                      <p className="font-mono text-sm text-[#46583E] font-bold">03001234567</p>
                      <span className="text-[10px] text-[#646E5F]">Title: Jasmine Store Official</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard('03001234567', 'jc')}
                      className="px-2.5 py-1 bg-[#FFFDF9] border border-[#E2DBC9] hover:bg-[#EFE9D8] rounded text-[11px] font-medium flex items-center space-x-1"
                    >
                      {copiedField === 'jc' ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedField === 'jc' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-[#2C3528]">EasyPaisa Merchant / Wallet:</span>
                      <p className="font-mono text-sm text-[#46583E] font-bold">03451234567</p>
                      <span className="text-[10px] text-[#646E5F]">Title: Jasmine Store PK</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard('03451234567', 'ep')}
                      className="px-2.5 py-1 bg-[#FFFDF9] border border-[#E2DBC9] hover:bg-[#EFE9D8] rounded text-[11px] font-medium flex items-center space-x-1"
                    >
                      {copiedField === 'ep' ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedField === 'ep' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* User Details & TID Form */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#646E5F] mb-2">
                3. Enter Verification & Transaction Details
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[#2C3528] font-medium mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tariq Mansoor"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#E2DBC9] bg-[#FFFDF9] focus:outline-none focus:border-[#5F7456]"
                  />
                </div>
                <div>
                  <label className="block text-[#2C3528] font-medium mb-1">Account / Pro Email</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. tariq.freelancer@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#E2DBC9] bg-[#FFFDF9] focus:outline-none focus:border-[#5F7456]"
                  />
                </div>
                <div>
                  <label className="block text-[#2C3528] font-medium mb-1">Sender Mobile / WhatsApp</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 0301-4455667"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#E2DBC9] bg-[#FFFDF9] focus:outline-none focus:border-[#5F7456]"
                  />
                </div>
                <div>
                  <label className="block text-[#2C3528] font-medium mb-1">Transaction ID (TID / Ref No.)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. RST-99281034 or JC-44110293"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#E2DBC9] bg-[#FFFDF9] font-mono focus:outline-none focus:border-[#5F7456]"
                  />
                </div>
              </div>
            </div>

            {/* Screenshot Upload for Cloudflare R2 */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#646E5F] mb-1">
                4. Upload Receipt Screenshot (Saved to Cloudflare R2)
              </label>
              <p className="text-[11px] text-[#646E5F] mb-2">
                Attach a screenshot from your banking app or SMS for rapid approval.
              </p>
              <div className="border-2 border-dashed border-[#E2DBC9] hover:border-[#5F7456] rounded-xl p-4 text-center cursor-pointer transition-colors bg-[#EFE9D8]/20">
                <input
                  type="file"
                  id="receipt-file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label htmlFor="receipt-file" className="cursor-pointer block">
                  {receiptPreview ? (
                    <div className="flex items-center justify-center space-x-3">
                      <img
                        src={receiptPreview}
                        alt="Preview"
                        className="w-16 h-16 object-cover rounded-lg border border-[#E2DBC9]"
                      />
                      <div className="text-left text-xs">
                        <p className="font-semibold text-[#2C3528]">Receipt Image Attached</p>
                        <p className="text-[10px] text-[#5F7456]">Click to choose a different screenshot</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Upload className="w-6 h-6 text-[#5F7456] mx-auto" />
                      <p className="text-xs font-semibold text-[#2C3528]">
                        Click to browse or drag & drop payment screenshot
                      </p>
                      <p className="text-[10px] text-[#8E9989]">PNG, JPG, WebP up to 10MB</p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 bg-[#5F7456] hover:bg-[#46583E] text-[#FFFDF9] font-bold rounded-xl shadow-botanical flex items-center justify-center space-x-2 transition-all transform active:scale-98 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <span>Uploading to R2 & Registering in D1...</span>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5 text-[#C89D5C]" />
                    <span>Submit Payment of ₨ {currentPrice.toLocaleString()} for Verification</span>
                  </>
                )}
              </button>
              <p className="text-[10px] text-center text-[#646E5F] mt-2">
                Protected by 256-bit Edge Encryption • Instant activation upon TID confirmation
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
