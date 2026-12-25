"use client";

import { useState, useEffect } from "react";
import { Generate, Info, Mail, Shield, Users, Settings, Heart, LogOut } from "lucide-react";
import { FramerMotion } from "framer-motion";
import { createClient } from "@/lib/supabaseClient";
import { getWebsiteSettings, updateWebsiteSettings } from "@/services/voucherService";
import { getStockItems, addStockItem, bulkImportStock, getAvailableStockCount, getReusableStockCount, getSingleUseRemainingCount } from "@/services/voucherService";
import { getAnnouncements, createAnnouncement, toggleAnnouncement } from "@/services/voucherService";
import { getFAQs, createFAQ, toggleFAQ } from "@/services/voucherService";

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  is_active: boolean;
  sort_order: number;
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  is_active: boolean;
  priority: string;
}

export const HomePage = () => {
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [stockCount, setStockCount] = useState(0);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [faqs, setFAQs] = useState<FAQ[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [showCode, setShowCode] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [mode, setMode] = useState<'reusable' | 'single_use'>('single_use');
  const [reducedMotion] = useReducedMotion();

  // Fetch data on mount
  useEffect(() => {
    const loadData = async () => {
      const [s, si, sc, a, f] = await Promise.all([
        getWebsiteSettings(),
        getStockItems(),
        getAvailableStockCount(),
        getAnnouncements(),
        getFAQs(),
      ]);
      setSettings(s);
      setStockItems(si);
      setStockCount(sc);
      setAnnouncements(a);
      setFAQs(f);
    };
    loadData();
  }, []);

  // Handle Generate button click
  const handleGenerate = async (ip: string) => {
    setIsGenerating(true);
    setGeneratedCode(null);
    setShowCode(false);
    setCopySuccess(false);

    // Actually make the request immediately
    const result = await generateVoucher(ip, mode);

    if (result.success && result.code) {
      setGeneratedCode(result.code);
      setShowCode(true);
    }

    setIsGenerating(false);
  };

  // Handle copy to clipboard
  const handleCopy = async () => {
    if (!generatedCode) return;

    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopySuccess(true);

      // Reset after 2 seconds
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = generatedCode;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopySuccess(true);

      setTimeout(() => setCopySuccess(false), 2000);
    }
  };

  // Mode toggle handler
  const handleModeToggle = async () => {
    setMode(prev => prev === 'single_use' ? 'reusable' : 'single_use');
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      {/* Floating particles background */}
      <div className="floating-particles" style={{ reducedMotion: 'no-animate' }}>
        {/* Particles would be rendered here via CSS or inline SVGs */}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-12">
        {/* Announcement Banner */}
        {settings && settings.announcement_banner && (
          <div className="fixed top-0 left-0 right-0 z-50 bg-orange-600/20 border-b border-orange-600/50 backdrop-blur-sm text-orange-400 text-sm font-medium px-6 py-3 animation-slide-in">
            {settings.announcement_banner}
          </div>
        )}

        {/* Hero Section */}
        <header className="text-center mb-12 animate-fade-in" style={{ transitionDelay: reducedMotion ? '0ms' : '0ms' }}>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-6 gradient-text">
            CRUNCHYROLL
          </h1>
          
          <p className="text-xl md:text-2xl text-text-secondary max-w-2xl mx-auto mb-8 leading-relaxed">
            {settings?.hero_subtitle || 'Get your authorized promotional access code'}
          </p>

          {/* Mode Toggle */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={handleModeToggle}
              className="px-6 py-3 rounded-full transition-colors bg-orange-600 text-black shadow-orange-glow hover:bg-orange-500"
              aria-label="Toggle generation mode"
            >
              {mode === 'single_use' ? 'Single-Use Vouchers' : 'Reusable Demo Codes'}
            </button>
          </div>

          {/* Generate Button */}
          <FramerMotion
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="relative group inline-flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 bg-orange-600 text-black hover:neon-glow"
          >
            <Generate className="w-6 h-6" />
            <span>
              {isGenerating ? 'Generating...' : 'Generate Code'}
            </span>
          </FramerMotion>

          {/* Stock Indicator */}
          {settings && (
            <p className="mt-4 text-sm text-text-secondary">
              {mode === 'single_use' 
                ? `Remaining: ${stockCount} vouchers` 
                : `Available: ${stockCount} codes`}
            </p>
          )}

          {/* How it Works Section */}
          <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto text-left">
            <div className="p-6 rounded-2xl glassmorphism neon-glow animate-fade-in" style={{ transitionDelay: reducedMotion ? '0ms' : '200ms' }}>
              <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center mb-4">
                <Info className="w-6 h-6 text-orange-400" />
              </div>
              <h3 className="font-semibold text-orange-400 mb-2">How It Works</h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                1. Click Generate\n2. Server validates availability\n3. Code assigned randomly\n4. Result displayed instantly
              </p>
            </div>

            <div className="p-6 rounded-2xl glassmorphism neon-glow animate-fade-in" style={{ transitionDelay: reducedMotion ? '0ms' : '400ms' }}>
              <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center mb-4">
                <Heart className="w-6 h-6 text-green-400" />
              </div>
              <h3 className="font-semibold text-green-400 mb-2">Authorized Distribution</h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                All codes are authorized promotional vouchers distributed by administrators. No personal data collected.
              </p>
            </div>

            <div className="p-6 rounded-2xl glassmorphism neon-glow animate-fade-in" style={{ transitionDelay: reducedMotion ? '0ms' : '600ms' }}>
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="font-semibold text-blue-400 mb-2">Secure & Private</h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                Your IP is logged for rate limiting only. No personal information is stored or distributed.
              </p>
            </div>
          </div>

          {/* FAQ Section */}
          <div class="mt-12 animate-fade-in" style={{ transitionDelay: reducedMotion ? '0ms' : '800ms' }}>
            <h3 className="text-xl font-bold mb-6">Frequently Asked Questions</h3>
            <div className="space-y-4">
              {faqs.map((faq) => (
                <div key={faq.id} className="border-b pb-4 last:border-0">
                  <button
                    className="w-full text-left justify-between items-center py-3 rounded hover:bg-gray-800 transition-colors"
                    onClick={() => {}}
                  >
                    <span className="font-medium">{faq.question}</span>
                    <svg className="w-4 h-4 transform rotate-180 text-gray-400 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path className="stroke-width-2" strokeLinecap="round" strokeLinejoin="round" d="M19 14l-4 4m0 0l-4-4m4 4V4m6 6l-4-4m0 0l-4 4m4-4V12M5 19a2 2 0 01-2-2V5a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2H7z" />
                    </svg>
                  </button>
                  <p className="mt-2 text-sm text-text-secondary line-clamp-3">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Contact & Support */}
          <div class="mt-12 pt-8 border-t border-gray-800/30 animate-fade-in" style={{ transitionDelay: reducedMotion ? '0ms' : '1000ms' }}>
            <h3 className="text-xl font-bold mb-4">Contact & Support</h3>
            <p className="text-text-secondary mb-6">If you have any issues or questions, please reach out:</p>
            <div className="space-y-3">
              <a href="mailto:support@anime-voucher.example.com" className="hover:text-orange-400 transition-colors">
                support@anime-voucher.example.com
              </a>
              <div className="flex items-center gap-2 text-sm text-text-secondary">
                <Info className="w-3 h-3" />
                <span>Check our Terms of Service</span>
              </div>
            </div>
          </div>
        </header>

        {/* Footer */}
        <footer className="mt-auto pt-12 border-t border-gray-800/30 text-center text-sm text-text-secondary">
          <p>{settings?.footer_text || '© 2024 Anime Voucher Generator. All rights reserved.'}</p>
          <div className="mt-4 text-xs text-text-secondary">
            <a href="#/" className="hover:text-orange-400 transition-colors">Privacy Policy</a>
            <span> |</span>
            <a href="#/" className="hover:text-orange-400 transition-colors">Disclaimer</a>
          </div>
        </footer>
      </div>
    </div>
  );
};

// WebsiteSettings interface needed locally
interface WebsiteSettings {
  site_title: string;
  hero_subtitle: string;
  announcement_banner: string;
  footer_text: string;
  color_primary: string;
  color_background: string;
  color_secondary: string;
  maintenance_mode: boolean;
}
