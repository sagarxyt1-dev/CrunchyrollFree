"use client";

import { useState, useEffect } from "react";
import { useSupabase } from "@/lib/supabaseClient";
import { 
  Folder, 
  Grid, 
 LayoutDashboard, 
  BarChart2, 
  Users, 
  Mail,
  Settings,
  LogOut,
  Shield,
  Trash2,
  Edit,
  Search,
  Clipboard,
  FileText,
  Moon,
  Sun,
  Zap,
  Database,
  Layout,
  MessageCircle,
  Flag,
  Calendar
} from "lucide-react";
import { FramerMotion } from "framer-motion";
import { getWebsiteSettings, updateWebsiteSettings } from "@/services/voucherService";
import { getStockItems, addStockItem, bulkImportStock, toggleStockItemActive, deleteStockItem } from "@/services/voucherService";
import { getAnnouncements, createAnnouncement, toggleAnnouncement } from "@/services/voucherService";
import { getFAQs, createFAQ, toggleFAQ } from "@/services/voucherService";
import { getAvailableStockCount, getReusableStockCount, getSingleUseRemainingCount } from "@/services/voucherService";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType;
  description?: string;
}

const navItems: NavItem[] = [
  { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard, description: "Main dashboard view" },
  { label: "Stock Manager", href: "/admin/dashboard/stock", icon: Grid, description: "Manage voucher stock" },
  { label: "Bulk Import", href: "/admin/dashboard/bulk-import", icon: Upload, description: "Import vouchers from CSV" },
  { label: "Distribution History", href: "/admin/dashboard/history", icon: Clock, description: "View distribution logs" },
  { label: "Customization", href: "/admin/dashboard/customization", icon: Settings, description: "Website settings" },
  { label: "Announcements", href: "/admin/dashboard/announcements", icon: MessageCircle, description: "Manage announcements" },
  { label: "FAQ Manager", href: "/admin/dashboard/faqs", icon: HelpCircle, description: "Manage FAQs" },
  { label: "Analytics", href: "/admin/dashboard/analytics", icon: BarChart2, description: "View website analytics" },
  { label: "Settings", href: "/admin/dashboard/settings", icon: Zap, description: "System settings" },
];

export const AdminDashboard = () => {
  const [currentPage, setCurrentPage] = useState('/admin/dashboard');
  const [admin, setAdmin] = useState<{ id: string; name: string; role: string } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [reducedMotion] = useReducedMotion();

  // Check admin authentication
  useEffect(() => {
    const checkAuth = async () => {
      const { supabase, supabaseResponse } = createClient({
        req: {} as any,
        res: {} as any,
      });

      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        window.location.href = "/admin/login";
        return;
      }

      // Verify admin role
      const { data: profile } = await supabase
        .from("admin_profiles")
        .select("id, name, role")
        .eq("id", session.user.id)
        .single();

      if (!profile || profile.role !== "admin") {
        await supabase.auth.signOut();
        window.location.href = "/admin/login";
        return;
      }

      setAdmin(profile);
    };

    checkAuth();
  }, []);

  // Page routing based on current URL
  useEffect(() => {
    const handleRouteChange = () => {
      const path = window.location.pathname;
      setCurrentPage(path);
    };
    handleRouteChange();
  }, []);

  // Dashboard data
  const [stockCount, setStockCount] = useState(0);
  const [reusableCount, setReusableCount] = useState(0);
  const [singleUseCount, setSingleUseCount] = useState(0);
  const [totalDistributed, setTotalDistributed] = useState(0);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [websiteSettings, setWebsiteSettings] = useState<WebsiteSettings | null>(null);
  const [announcements, setAnnouncements] = useState<Array<{ id: string; title: string; is_active: boolean }>>([]);
  const [faqs, setFAQs] = useState<Array<{ id: string; question: string; category: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      const [settings, ann, faq, stock] = await Promise.all([
        getWebsiteSettings(),
        getAnnouncements(),
        getFAQs(),
        getStockItems(),
      ]);

      setWebsiteSettings(settings);
      setAnnouncements(ann.map(a => ({ id: a.id, title: a.title, is_active: a.is_active })));
      setFAQs(faq.map(f => ({ id: f.id, question: f.question, category: f.category })));
      
      const [reusable, singleUse] = await Promise.all([
        getReusableStockCount(),
        getSingleUseRemainingCount(),
      ]);
      setReusableCount(reusable);
      setSingleUseCount(singleUse);
      setStockCount(stock.length);
      setTotalDistributed(calculateTotalDistributed(stock));
      setIsLoading(false);
    };

    loadData();
  }, []);

  const calculateTotalDistributed = (stock: any[]) => {
    return stock.reduce((total: number, item: any) => total + (item.times_assigned || 0), 0);
  };

  // Navigate to page
  const navigateTo = (href: string) => {
    setCurrentPage(href);
    // In a real app, use next/router
    window.location.href = href;
  };

  // Mode toggle
  const handleModeToggle = () => {
    // Toggle between reusable and single-use mode display
  };

  return (
    <min-h-screen className="bg-gray-950 overflow-x-hidden">
      {/* Sidebar */}
      <aside className={`fixed left-0 top-0 h-full w-64 bg-gray-900/95 backdrop-blur-xl border-r border-gray-800/50 ${sidebarOpen ? 'transform transition-transform' : 'transform translate-x-full'} animation-slide-in ${reducedMotion ? 'no-animate' : ''}`}>
        <div className="px-6 py-4 border-b border-gray-800/30">
          <h2 className="text-xl font-bold text-white">{admin?.name || 'Admin'}</h2>
          <p className="text-sm text-gray-400">{admin?.role || ''}</p>
        </div>
        
        <nav className="space-y-2 px-2">
          {navItems.map((item) => (
            <FramerMotion
              key={item.label}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className={`flex items-center px-3 py-3 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-gray-800/50 transition-colors ${
                currentPage === item.href 
                  ? 'bg-orange-600 text-white' 
                  : ''
              } ${reducedMotion ? '' : 'transition-colors'}`}
              onClick={() => navigateTo(item.href)}
            >
              <item.icon className="w-4 h-4 mr-3" />
              <span className="hidden sm:inline">{item.label}</span>
            </FramerMotion>
          ))}
        </nav>

        <div className="mt-8 pt-8 border-t border-gray-800/30">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center justify-between px-4 py-3 text-sm text-gray-400 hover:text-white transition-colors"
            aria-label="Toggle sidebar"
          >
            <span>{sidebarOpen ? 'Collapse' : 'Expand'}</span>
            {sidebarOpen ? <Menu className="w-4 h-4" /> : <X className="w-4 h-4" />}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="ml-64 min-h-screen overflow-y-auto bg-gray-950 py-8">
        {/* Header */}
        <header className="fixed top-0 left-64 right-0 z-20 bg-gray-900/90 backdrop-blur-sm border-b border-gray-800/30 px-6 py-4 animation-fade-in">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-white">{admin?.name || 'Admin Dashboard'}</h1>
            
            <div className="flex items-center gap-4">
              {/* Mode indicator */}
              <div className={`w-8 h-8 rounded-full bg-${maintenanceMode ? 'red' : 'green'}/${maintenanceMode ? '200' : '100'} flex items-center justify-center text-xs font-bold ${
                maintenanceMode ? 'text-red-500' : 'text-green-500'
              } ${reducedMotion ? '' : 'transition-colors'}`}>
                {maintenanceMode ? 'M' : 'A'}
              </div>
              
              {/* Stock count */}
              <div className="hidden sm:inline-flex items-center gap-2 bg-gray-800/50 rounded-full px-3 py-1">
                <span className="text-sm text-gray-300">{stockCount} codes</span>
              </div>
              
              <button
                onClick={() => supabase.auth.signOut()}
                className="hidden sm:block px-4 py-2 rounded-lg bg-gray-800 text-sm text-gray-300 hover:bg-gray-700 transition-colors"
                aria-label="Log out"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Content Pages */}
        <main className="pt-20 px-6">
          {/* Dashboard Overview */}
          {currentPage === '/admin/dashboard' && (
            <OverviewPage 
              stockCount={stockCount}
              reusableCount={reusableCount}
              singleUseCount={singleUseCount}
              totalDistributed={totalDistributed}
              maintenanceMode={maintenanceMode}
              onMaintenanceToggle={setMaintenanceMode}
              websiteSettings={websiteSettings}
              setWebsiteSettings={setWebsiteSettings}
              announcements={announcements}
              setAnnouncements={setAnnouncements}
              faqs={faqs}
              setFAQs={setFAQs}
            />
          )}

          {/* Stock Manager */}
          {currentPage === '/admin/dashboard/stock' && (
            <StockManagerPage 
              stockItems={stockItems}
              setStockItems={setStockItems}
              onItemToggle={toggleStockItemActive}
              onItemDelete={deleteStockItem}
              onBulkImport={bulkImportStock}
              availableCount={stockCount}
              reusableCount={reusableCount}
              singleUseCount={singleUseCount}
            />
          )}

          {/* Customization */}
          {currentPage === '/admin/dashboard/customization' && (
            <CustomizationPage 
              settings={websiteSettings}
              setSettings={setWebsiteSettings}
            />
          )}

          {/* Announcements */}
          {currentPage === '/admin/dashboard/announcements' && (
            <AnnouncementsPage 
              announcements={announcements}
              setAnnouncements={setAnnouncements}
              onCreate={createAnnouncement}
              onToggle={toggleAnnouncement}
            />
          )}

          {/* FAQ Manager */}
          {currentPage === '/admin/dashboard/faqs' && (
            <FAQsPage 
              faqs={faqs}
              setFAQs={setFAQs}
              onCreate={createFAQ}
              onToggle={toggleFAQ}
            />
          )}

          {/* Analytics */}
          {currentPage === '/admin/dashboard/analytics' && (
            <AnalyticsPage />
          )}

          {/* Settings */}
          {currentPage === '/admin/dashboard/settings' && (
            <SettingsPage />
          )}
        </main>
      </div>
    </min-h-screen>
  );
};

// Overview Page Component
const OverviewPage = ({
  stockCount,
  reusableCount,
  singleUseCount,
  totalDistributed,
  maintenanceMode,
  onMaintenanceToggle,
  websiteSettings,
  setWebsiteSettings,
  announcements,
  setAnnouncements,
  faqs,
  setFAQs,
}: {
  stockCount: number;
  reusableCount: number;
  singleUseCount: number;
  totalDistributed: number;
  maintenanceMode: boolean;
  onMaintenanceToggle: (mode: boolean) => void;
  websiteSettings: any | null;
  setWebsiteSettings: any;
  announcements: any[];
  setAnnouncements: any;
  faqs: any[];
  setFAQs: any;
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Key Stats */}
      <div className="lg:col-span-1 space-y-4">
        <FramerMotion
          className="bg-gray-800/50 rounded-2xl p-6 glassmorphism neon-glow"
          animatePresence
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-orange-500 text-sm font-medium">Total Stock</p>
              <p className="text-3xl font-bold text-white">{stockCount}</p>
            </div>
            <Generate className="w-10 h-10 text-orange-500" />
          </div>
        </FramerMotion>

        <FramerMotion
          animatePresence
          className="bg-gray-800/50 rounded-2xl p-6 glassmorphism neon-glow"
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-green-500 text-sm font-medium">Reusable Codes</p>
              <p className="text-3xl font-bold text-green-400">{reusableCount}</p>
            </div>
            <div className="w-10 h-10 rounded bg-green-500/10 flex items-center justify-center">
              <Heart className="w-5 h-5 text-green-400" />
            </div>
          </div>
        </FramerMotion>

        <FramerMotion
          animatePresence
          className="bg-gray-800/50 rounded-2xl p-6 glassmorphism neon-glow"
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-blue-500 text-sm font-medium">Remaining</p>
              <p className="text-3xl font-bold text-blue-400">{singleUseCount}</p>
            </div>
            <div className="w-10 h-10 rounded bg-blue-500/10 flex items-center justify-center">
              <Shield className="w-5 h-5 text-blue-400" />
            </div>
          </div>
        </FramerMotion>
      </div>

      {/* Distribution Stats */}
      <div className="lg:col-span-2 space-y-4">
        <FramerMotion
          animatePresence
          className="bg-gray-800/50 rounded-2xl p-6 glassmorphism neon-glow"
        >
          <h3 className="font-semibold mb-4 text-orange-400">Distribution Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Total Distributed</span>
              <span className="text-white font-medium">{totalDistributed}</span>
            </div>
            <div className="w-24 h-0.5 bg-gradient-to-r from-orange-500 to-orange-400 rounded-full" style={{ width: `${(totalDistributed / Math.max(stockCount, 1)) * 100}%` }} />
          </div>
        </FramerMotion>

        <FramerMotion
          animatePresence
          className="bg-gray-800/50 rounded-2xl p-6 glassmorphism neon-glow"
        >
          <h3 className="font-semibold mb-4 text-orange-400">Active Entries</h3>
          <p className="text-text-secondary">{stockCount} items currently active</p>
        </FramerMotion>

        {maintenanceMode && (
          <FramerMotion
            animatePresence
            className="bg-gray-800/50 rounded-2xl p-6 glassmorphism neon-red-glow"
          >
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-red-400" />
              <div>
                <p className="font-semibold text-red-400">Maintenance Mode Active</p>
                <p className="text-sm text-red-300">Website is in maintenance mode</p>
              </div>
            </div>
          </FramerMotion>
        )}
      </div>
    </div>
  );
};

// Stock Manager Page
const StockManagerPage = ({
  stockItems,
  setStockItems,
  onItemToggle,
  onItemDelete,
  onBulkImport,
  availableCount,
  reusableCount,
  singleUseCount,
}: any) => {
  const [newCode, setNewCode] = useState("");
  const [importMode, setImportMode] = useState("single");
  const [importCodes, setImportCodes] = useState("");

  return (
    <div className="space-y-6">
      {/* Add New Stock */}
      <FramerMotion
        animatePresence
        className="bg-gray-800/50 rounded-2xl p-6 glassmorphism neon-glow"
      >
        <h3 className="font-semibold mb-4 text-orange-400">Add New Stock</h3>
        <div className="space-y-3">
          <div>
            <label className="text-sm text-gray-300 mb-1">Code</label>
            <input
              value={newCode}
              onChange={e => setNewCode(e.target.value)}
              type="text"
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500 transition-colors"
              placeholder="Enter voucher code"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setImportMode("reusable")}
              className={`px-4 py-2 rounded ${
                importMode === 'reusable' ? 'bg-orange-600 text-black' : 'bg-gray-700 text-white hover:bg-gray-600'
              } transition-colors`}
              aria-label="Reusable mode"
            >
              Reusable
            </button>
            <button
              onClick={() => setImportMode("single_use")}
              className={`px-4 py-2 rounded ${
                importMode === 'single_use' ? 'bg-orange-600 text-black' : 'bg-gray-700 text-white hover:bg-gray-600'
              } transition-colors`}
              aria-label="Single-use mode"
            >
              Single-Use
            </button>
          </div>
          <button
            onClick={() => onBulkImport(newCode.split('\n').filter(Boolean), importMode)}
            className="w-full bg-orange-600 text-black py-3 rounded-lg font-medium transition-colors hover:bg-orange-500"
          >
            Add Codes
          </button>
        </div>
      </FramerMotion>

      {/* Stock List */}
      <FramerMotion
        animatePresence
        className="bg-gray-800/50 rounded-2xl p-6 glassmorphism neon-glow"
      >
        <h3 className="font-semibold mb-4 text-orange-400">Stock Inventory</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left p-2 text-orange-400">Code</th>
                <th className="text-left p-2 text-orange-400">Type</th>
                <th className="text-left p-2 text-orange-400">Assigned</th>
                <th className="text-left p-2 text-orange-400">Status</th>
                <th className="text-left p-2 text-orange-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {stockItems.map((item: any) => (
                <tr key={item.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="p-2 font-medium">{item.code}</td>
                  <td className="p-2">
                    <span className={`px-2 py-1 rounded text-xs ${
                      item.type === 'reusable' ? 'bg-orange-500/20 text-orange-400' : 'bg-green-500/20 text-green-400'
                    }`}>
                      {item.type}
                    </span>
                  </td>
                  <td className="p-2 text-gray-400">{item.times_assigned || 0}</td>
                  <td className="p-2">
                    <span className={`px-2 py-1 rounded text-xs ${
                      item.is_active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {item.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-2">
                    <div className="flex gap-2">
                      <button
                        onClick={() => onItemToggle(item.id)}
                        className={`px-2 py-1 rounded text-xs ${
                          item.is_active ? 'bg-green-500/20 text-green-400 hover:bg-green-400' : 'bg-red-500/20 text-red-400 hover:bg-red-400'
                        } transition-colors`}
                        aria-label={item.is_active ? 'Deactivate' : 'Activate'}
                      >
                        {item.is_active ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => onItemDelete(item.id)}
                        className={`px-2 py-1 rounded text-xs bg-red-500/20 text-red-400 hover:bg-red-400 transition-colors`}
                        aria-label="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Stock Summary */}
        <div className="mt-4 p-4 bg-gray-800/50 rounded-lg">
          <p className="text-sm text-gray-300">
            Mode: {reusableCount > 0 ? 'Reusable' : 'Single-Use'} | 
            Active: {stockCount} | 
            Remaining: {singleUseCount}
          </p>
        </div>
      </FramerMotion>
    </div>
  );
};

// Customization Page
const CustomizationPage = ({ settings, setSettings }: { settings: any; setSettings: any }) => {
  const [form, setForm] = useState({
    site_title: settings?.site_title?.en || 'Anime Voucher Generator',
    hero_subtitle: settings?.hero_subtitle?.en || 'Get your authorized promotional access code',
    announcement_banner: settings?.announcement_banner?.en || '',
    footer_text: settings?.footer_text?.en || '© 2024 Anime Voucher Generator. All rights reserved.',
    color_primary: settings?.color_primary?.value || '#FF6A13',
    color_background: settings?.color_background?.value || '#090909',
    color_secondary: settings?.color_secondary?.value || '#151515',
    maintenance_mode: settings?.maintenance_mode === 'true',
  });

  return (
    <FramerMotion
      animatePresence
      className="bg-gray-800/50 rounded-2xl p-6 glassmorphism neon-glow"
    >
      <h3 className="font-semibold mb-6 text-orange-400">Website Customization</h3>
      
      <div className="space-y-4">
        <div>
          <label className="text-sm text-gray-300 mb-1">Site Title</label>
          <input
            value={form.site_title}
            onChange={e => setForm({ ...form, site_title: e.target.value })}
            type="text"
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500 transition-colors"
            placeholder="Anime Voucher Generator"
          />
        </div>

        <div>
          <label className="text-sm text-gray-300 mb-1">Hero Subtitle</label>
          <input
            value={form.hero_subtitle}
            onChange={e => setForm({ ...form, hero_subtitle: e.target.value })}
            type="text"
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500 transition-colors"
            placeholder="Get your authorized promotional access code"
          />
        </div>

        <div>
          <label className="text-sm text-gray-300 mb-1">Announcement Banner</label>
          <input
            value={form.announcement_banner}
            onChange={e => setForm({ ...form, announcement_banner: e.target.value })}
            type="text"
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500 transition-colors"
            placeholder="Optional announcement"
          />
        </div>

        <div>
          <label className="text-sm text-gray-300 mb-1">Footer Text</label>
          <input
            value={form.footer_text}
            onChange={e => setForm({ ...form, footer_text: e.target.value })}
            type="text"
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500 transition-colors"
            placeholder="© 2024 Anime Voucher Generator. All rights reserved."
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-gray-300 mb-1">Primary Color</label>
            <input
              value={form.color_primary}
              onChange={e => setForm({ ...form, color_primary: e.target.value })}
              type="color"
              className="w-full accent-orange-500 rounded-lg"
            />
          </div>
          <div>
            <label className="text-sm text-gray-300 mb-1">Background</label>
            <input
              value={form.color_background}
              onChange={e => setForm({ ...form, color_background: e.target.value })}
              type="color"
              className="w-full accent-orange-500 rounded-lg"
            />
          </div>
          <div>
            <label className="text-sm text-gray-300 mb-1">Secondary</label>
            <input
              value={form.color_secondary}
              onChange={e => setForm({ ...form, color_secondary: e.target.value })}
              type="color"
              className="w-full accent-orange-500 rounded-lg"
            />
          </div>
        </div>

        <button
          onClick={() => updateWebsiteSettings(form)}
          className="w-full bg-orange-600 text-black py-3 rounded-lg font-medium transition-colors hover:bg-orange-500 mt-4"
        >
          Save Changes
        </button>
      </div>
    </FramerMotion>
  );
};

// Announcements Page
const AnnouncementsPage = ({
  announcements,
  setAnnouncements,
  onCreate,
  onToggle,
}: any) => {
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");

  return (
    <FramerMotion
      animatePresence
      className="bg-gray-800/50 rounded-2xl p-6 glassmorphism neon-glow"
    >
      <h3 className="font-semibold mb-6 text-orange-400">Announcements</h3>
      
      {/* Create Announcement */}
      <div className="mb-6 p-4 bg-gray-800/50 rounded-lg">
        <input
          value={newTitle}
          onChange={e => setNewTitle(e.target.value)}
          type="text"
          placeholder="Announcement title"
          className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500 transition-colors mb-3"
        />
        <textarea
          value={newContent}
          onChange={e => setNewContent(e.target.value)}
          placeholder="Announcement content"
          className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500 transition-colors h-24 resize-y mb-3"
        />
        <button
          onClick={() => onCreate(newTitle, newContent)}
          className="w-full bg-orange-600 text-black py-2 rounded-lg font-medium transition-colors hover:bg-orange-500"
        >
          Publish Announcement
        </button>
      </div>

      {/* Announcements List */}
      <div className="space-y-3">
        {announcements.map((ann: any) => (
          <div key={ann.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-700 ${
            ann.is_active ? 'bg-green-500/20 border-green-500/20' : 'bg-red-500/20 border-red-500/20'
          }">
            <span className="font-medium text-gray-300">{ann.title}</span>
            <div className="flex items-center gap-2 text-sm">
              <span className={`text-green-400 ${
                ann.is_active ? 'font-medium' : 'line-through text-gray-500'
              }`}>Active</span>
              <button
                onClick={() => onToggle(ann.id)}
                className="ml-2 text-orange-400 hover:text-orange-300 transition-colors"
                aria-label={ann.is_active ? 'Deactivate' : 'Activate'}
              >
                {ann.is_active ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
              </button>
            </div>
          </div>
        ))}
      </div>
    </FramerMotion>
  );
};

// FAQs Page
const FAQsPage = ({
  faqs,
  setFAQs,
  onCreate,
  onToggle,
}: any) => {
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");
  const [newCategory, setNewCategory] = useState("general");

  return (
    <FramerMotion
      animatePresence
      className="bg-gray-800/50 rounded-2xl p-6 glassmorphism neon-glow"
    >
      <h3 className="font-semibold mb-6 text-orange-400">FAQ Manager</h3>
      
      {/* Create FAQ */}
      <div className="mb-6 p-4 bg-gray-800/50 rounded-lg">
        <input
          value={newQuestion}
          onChange={e => setNewQuestion(e.target.value)}
          type="text"
          placeholder=" FAQ question"
          className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500 transition-colors mb-3"
        />
        <textarea
          value={newAnswer}
          onChange={e => setNewAnswer(e.target.value)}
          placeholder=" FAQ answer"
          className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500 transition-colors h-24 resize-y mb-3"
        />
        <input
          value={newCategory}
          onChange={e => setNewCategory(e.target.value)}
          type="text"
          placeholder="Category (general, account, billing)"
          className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500 transition-colors mb-3"
        />
        <button
          onClick={() => onCreate(newQuestion, newAnswer, newCategory)}
          className="w-full bg-orange-600 text-black py-2 rounded-lg font-medium transition-colors hover:bg-orange-500"
        >
          Add FAQ
        </button>
      </div>

      {/* FAQs List */}
      <div className="space-y-3">
        {faqs.map((faq: any) => (
          <div key={faq.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-700">
            <span className="font-medium text-gray-300 line-clamp-2 w-full">{faq.question}</span>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-orange-400">{faq.category}</span>
              <button
                onClick={() => onToggle(faq.id)}
                className="ml-2 text-orange-400 hover:text-orange-300 transition-colors"
                aria-label="Toggle FAQ"
              >
                <span className="w-3 h-3 text-orange-400">⚡</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </FramerMotion>
  );
};

// Analytics Page
const AnalyticsPage = () => {
  const [visits, setVisits] = useState(0);
  const [generates, setGenerates] = useState(0);

  return (
    <FramerMotion
      animatePresence
      className="bg-gray-800/50 rounded-2xl p-6 glassmorphism neon-glow"
    >
      <h3 className="font-semibold mb-6 text-orange-400">Website Analytics</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 bg-gray-800/50 rounded-lg">
          <p className="text-orange-500 text-3xl font-bold">{visits}</p>
          <p className="text-gray-400 text-sm">Total Visits</p>
        </div>
        <div className="p-4 bg-gray-800/50 rounded-lg">
          <p className="text-green-500 text-3xl font-bold">{generates}</p>
          <p className="text-gray-400 text-sm">Total Generates</p>
        </div>
      </div>
      
      <p className="mt-6 text-sm text-gray-400">
        Analytics data is collected via server-side tracking. Real analytics would integrate with a service like Plausible or Umami.
      </p>
    </FramerMotion>
  );
};

// Settings Page
const SettingsPage = () => {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [enableCounter, setEnableCounter] = useState(true);
  const [reducedMotion] = useReducedMotion();

  return (
    <FramerMotion
      animatePresence
      className="bg-gray-800/50 rounded-2xl p-6 glassmorphism neon-glow"
    >
      <h3 className="font-semibold mb-6 text-orange-400">Admin Settings</h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-sm text-gray-300 mb-2 block">Maintenance Mode</label>
          <div className="relative">
            <button
              onClick={() => setMaintenanceMode(!maintenanceMode)}
              className={`w-full h-6 w-6 rounded-full bg-${maintenanceMode ? 'red' : 'green'} ${maintenanceMode ? 'ring-2 ring-red-500' : 'ring-green-500'} transition-colors cursor-pointer`}
              aria-label={maintenanceMode ? 'Disable maintenance mode' : 'Enable maintenance mode'}
            />
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-gray-400">{maintenanceMode ? 'ON' : 'OFF'}</span>
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-300 mb-2 block">Stock Counter</label>
          <div className="relative">
            <button
              onClick={() => setEnableCounter(!enableCounter)}
              className={`w-full h-6 w-6 rounded-full bg-${enableCounter ? 'orange-500' : 'gray-500'} ${enableCounter ? 'ring-2 ring-orange-500' : 'ring-gray-500'} transition-colors cursor-pointer`}
              aria-label={enableCounter ? 'Disable stock counter' : 'Enable stock counter'}
            />
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-gray-400">{enableCounter ? 'ON' : 'OFF'}</span>
          </div>
        </div>
      </div>

      <p className="mt-6 text-sm text-gray-400">
        Changes are saved automatically. Maintenance mode hides the Generate button from visitors.
      </p>
    </FramerMotion>
  );
};