import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { StorefrontView } from './views/StorefrontView';
import { AppsView } from './views/AppsView';
import { ProPricingView } from './views/ProPricingView';
import { AdminView } from './views/AdminView';
import { CheckoutModal } from './components/CheckoutModal';
import { DeploymentGuideModal } from './components/DeploymentGuideModal';

export const AppContent: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<string>('store');
  const [currency, setCurrency] = useState<'PKR' | 'USD'>('PKR');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [checkoutPlan, setCheckoutPlan] = useState<string>('pro_monthly');
  const [isDocsOpen, setIsDocsOpen] = useState<boolean>(false);

  const handleOpenCheckout = (planId: string = 'pro_monthly') => {
    setCheckoutPlan(planId);
    setIsCheckoutOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F3E8] text-[#2C3528]">
      {/* Top Navigation */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        currency={currency}
        setCurrency={setCurrency}
        onOpenCheckout={handleOpenCheckout}
        onOpenDocs={() => setIsDocsOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentTab === 'store' && (
          <StorefrontView
            currency={currency}
            onOpenCheckout={handleOpenCheckout}
            setCurrentTab={setCurrentTab}
          />
        )}

        {currentTab === 'apps' && (
          <AppsView
            onOpenCheckout={handleOpenCheckout}
            currency={currency}
          />
        )}

        {currentTab === 'pro' && (
          <ProPricingView
            onOpenCheckout={handleOpenCheckout}
            currency={currency}
          />
        )}

        {currentTab === 'admin' && (
          <AdminView
            currency={currency}
          />
        )}
      </main>

      {/* Botanical Footer */}
      <Footer
        setCurrentTab={setCurrentTab}
        onOpenCheckout={() => handleOpenCheckout('pro_monthly')}
        onOpenDocs={() => setIsDocsOpen(true)}
      />

      {/* Pakistani Local Transfer & Gateway Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        defaultPlan={checkoutPlan}
      />

      {/* Cloudflare Free Tier ($0/mo) Deployment & Operations Manual Modal */}
      <DeploymentGuideModal
        isOpen={isDocsOpen}
        onClose={() => setIsDocsOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
