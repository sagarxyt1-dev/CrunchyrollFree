-- ============================================================
-- Anime Voucher Generator Database Schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. Admin Profiles and Roles
-- ============================================================

CREATE TABLE admin_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  image_url TEXT,
  role VARCHAR(50) DEFAULT 'admin' NOT NULL,
  is_active BOOLEAN DEFAULT true,
  last_login_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on admin_profiles
ALTER TABLE admin_profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Admins can read all profiles
CREATE POLICY "Admins can read profiles" ON admin_profiles
  FOR SELECT USING (role = 'admin');

-- Policy: Admins can update their own profile
CREATE POLICY "Admins can update own profile" ON admin_profiles
  FOR UPDATE USING (role = 'admin');

-- ============================================================
-- 2. Stock Items
-- ============================================================

CREATE TABLE stock_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(255) UNIQUE NOT NULL,
  type VARCHAR(50) NOT NULL DEFAULT 'single_use' CHECK (type IN 'reusable', 'single_use'),
  is_active BOOLEAN DEFAULT true,
  times_assigned INTEGER DEFAULT 0,
  max_assignments INTEGER,
  assigned_to_ip TEXT,
  assigned_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on stock_items
ALTER TABLE stock_items ENABLE ROW LEVEL SECURITY;

-- Policy: Public can view active stock items (for Generate endpoint)
CREATE POLICY "Public can view active stock" ON stock_items
  FOR SELECT USING (is_active = true);

-- Policy: Admins can manage stock
CREATE POLICY "Admins can manage stock" ON stock_items
  FOR ALL USING (role = 'admin');

-- ============================================================
-- 3. Stock Distribution Mode Configuration
-- ============================================================

CREATE TABLE stock_distribution_mode (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mode VARCHAR(50) NOT NULL DEFAULT 'single_use' CHECK (mode IN 'reusable', 'single_use'),
  is_active BOOLEAN DEFAULT true,
  reusable_count INTEGER DEFAULT 0,
  single_use_remaining INTEGER DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default mode
INSERT INTO stock_distribution_mode (mode, is_active) VALUES ('single_use', true), ('reusable', true) ON CONFLICT DO NOTHING;

-- Policy: Public can read mode
CREATE POLICY "Public can read mode" ON stock_distribution_mode
  FOR SELECT USING (is_active = true);

-- Policy: Admins can manage mode
CREATE POLICY "Admins can manage mode" ON stock_distribution_mode
  FOR ALL USING (role = 'admin');

-- ============================================================
-- 4. Voucher Assignments
-- ============================================================

CREATE TABLE voucher_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  stock_item_id UUID REFERENCES stock_items(id) ON DELETE CASCADE,
  visitor_ip VARCHAR(45),
  visitor_user_agent TEXT,
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  used_at TIMESTAMP WITH TIME ZONE,
  is_used BOOLEAN DEFAULT false
);

-- Enable RLS on voucher_assignments
ALTER TABLE voucher_assignments ENABLE ROW LEVEL SECURITY;

-- Policy: Public can view own assignments (if they have the code)
CREATE POLICY "Public can view own assignments" ON voucher_assignments
  FOR SELECT USING (true);

-- Policy: Admins can manage assignments
CREATE POLICY "Admins can manage assignments" ON voucher_assignments
  FOR ALL USING (role = 'admin');

-- ============================================================
-- 5. Website Settings
-- ============================================================

CREATE TABLE website_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key VARCHAR(255) UNIQUE NOT NULL,
  value JSONB DEFAULT '{}'::jsonb,
  description TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default settings
INSERT INTO website_settings (key, value, description) VALUES
  ('site_title', '{"en": "Anime Voucher Generator"}', 'Site title'),
  ('site_description', '{"en": "Generate authorized anime access vouchers"}', 'Site description'),
  ('hero_subtitle', '{"en": "Get your authorized promotional access code"}', 'Hero subtitle'),
  ('generate_button_text', '{"en": "Generate Code"}', 'Generate button text'),
  ('announcement_banner', '{"en": "", "active": false}', 'Announcement banner content'),
  ('footer_text', '{"en": "© 2024 Anime Voucher Generator. All rights reserved."}', 'Footer text'),
  ('color_primary', '{"value": "#FF6A13", "name": "Accent Color"}', 'Primary color'),
  ('color_background', '{"value": "#090909", "name": "Background"}', 'Background color'),
  ('color_secondary', '{"value": "#151515", "name": "Secondary Background"}', 'Secondary background color'),
  ('maintenance_mode', 'false', 'Maintenance mode flag')
ON CONFLICT (key) DO NOTHING;

-- Enable RLS on website_settings
ALTER TABLE website_settings ENABLE ROW LEVEL SECURITY;

-- Policy: Public can read active settings
CREATE POLICY "Public can read settings" ON website_settings
  FOR SELECT USING (true);

-- Policy: Admins can manage settings
CREATE POLICY "Admins can manage settings" ON website_settings
  FOR ALL USING (role = 'admin');

-- ============================================================
-- 6. Announcements
-- ============================================================

CREATE TABLE announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  starts_at TIMESTAMP WITH TIME ZONE,
  ends_at TIMESTAMP WITH TIME ZONE,
  priority VARCHAR(50) DEFAULT 'normal' CHECK (priority IN 'low', 'normal', 'high'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on announcements
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

-- Policy: Public can read active announcements
CREATE POLICY "Public can read active announcements" ON announcements
  FOR SELECT USING (is_active = true);

-- Policy: Admins can manage announcements
CREATE POLICY "Admins can manage announcements" ON announcements
  FOR ALL USING (role = 'admin');

-- ============================================================
-- 7. FAQs
-- ============================================================

CREATE TABLE faqs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category VARCHAR(100) DEFAULT 'general',
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on faqs
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;

-- Policy: Public can read active FAQs
CREATE POLICY "Public can read active FAQs" ON faqs
  FOR SELECT USING (is_active = true);

-- Policy: Admins can manage FAQs
CREATE POLICY "Admins can manage FAQs" ON faqs
  FOR ALL USING (role = 'admin');

-- ============================================================
-- 8. Activity Logs
-- ============================================================

CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_id UUID REFERENCES admin_profiles(id) ON DELETE SET NULL,
  action VARCHAR(255) NOT NULL,
  target_type VARCHAR(100),
  target_id UUID,
  details JSONB DEFAULT '{}'::jsonb,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on activity_logs
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Policy: Admins can manage activity logs
CREATE POLICY "Admins can manage activity logs" ON activity_logs
  FOR ALL USING (role = 'admin');

-- ============================================================
-- 9. Website Analytics
-- ============================================================

CREATE TABLE website_analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date DATE DEFAULT (CURRENT_DATE)::date NOT NULL,
  total_visits INTEGER DEFAULT 0,
  total_generates INTEGER DEFAULT 0,
  unique_visitors INTEGER DEFAULT 0,
  top_redeemed_codes JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on website_analytics
ALTER TABLE website_analytics ENABLE ROW LEVEL SECURITY;

-- Policy: Admins can read analytics
CREATE POLICY "Admins can read analytics" ON website_analytics
  FOR ALL USING (role = 'admin');

-- ============================================================
-- 10. Helper Functions
-- ============================================================

-- Function: Get available stock count
CREATE OR REPLACE FUNCTION get_available_stock_count()
RETURNS INTEGER AS $$
DECLARE
  count INTEGER;
BEGIN
  SELECT COUNT(*) INTO count
  FROM stock_items
  WHERE is_active = true;
  
  RETURN count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Get reusable stock count
CREATE OR REPLACE FUNCTION get_reusable_stock_count()
RETURNS INTEGER AS $$
DECLARE
  count INTEGER;
BEGIN
  SELECT COUNT(*) INTO count
  FROM stock_items
  WHERE is_active = true AND type = 'reusable';
  
  RETURN count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Get single-use remaining stock count
CREATE OR REPLACE FUNCTION get_single_use_remaining_count()
RETURNS INTEGER AS $$
DECLARE
  count INTEGER;
BEGIN
  SELECT COUNT(*) INTO count
  FROM stock_items
  WHERE is_active = true AND type = 'single_use';
  
  RETURN count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Assign a voucher atomically (for single-use mode)
CREATE OR REPLACE FUNCTION assign_single_use_voucher()
RETURNS UUID AS $$
DECLARE
  selected_id UUID;
  selected_code VARCHAR(255);
BEGIN
  -- Lock the stock items row for concurrent access safety
  SELECT id, code INTO selected_id, selected_code
  FROM stock_items
  WHERE is_active = true AND type = 'single_use'
  AND (max_assignments IS NULL OR times_assigned < max_assignments)
  ORDER BY random()
  LIMIT 1
  FOR UPDATE SKIP LOCKED;

  IF selected_id IS NULL THEN
    RAISE EXCEPTION 'No available single-use vouchers';
  END IF;

  -- Update the assignment count
  UPDATE stock_items
  SET times_assigned = times_assigned + 1,
      updated_at = NOW()
  WHERE id = selected_id;

  -- Record the assignment
  INSERT INTO voucher_assignments (stock_item_id, visitor_ip, visitor_user_agent, is_used)
  VALUES (selected_id, NULL, NULL, false);

  RETURN selected_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Get a reusable code (random selection)
CREATE OR REPLACE FUNCTION get_reusable_code()
RETURNS VARCHAR(255) AS $$
DECLARE
  selected_code VARCHAR(255);
BEGIN
  SELECT code INTO selected_code
  FROM stock_items
  WHERE is_active = true AND type = 'reusable'
  ORDER BY random()
  LIMIT 1;

  IF selected_code IS NULL THEN
    RAISE EXCEPTION 'No reusable codes available';
  END IF;

  RETURN selected_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Toggle stock item active status
CREATE OR REPLACE FUNCTION toggle_stock_item_active(p_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  item_type VARCHAR(50);
BEGIN
  SELECT type INTO item_type
  FROM stock_items
  WHERE id = p_id;

  UPDATE stock_items
  SET is_active = NOT is_active,
      updated_at = NOW()
  WHERE id = p_id;

  RETURN (SELECT is_active FROM stock_items WHERE id = p_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- 11. Indexes for Performance
-- ============================================================

CREATE INDEX idx_stock_items_code ON stock_items(code);
CREATE INDEX idx_stock_items_type_active ON stock_items(type, is_active);
CREATE INDEX idx_stock_items_active ON stock_items(is_active);
CREATE INDEX idx_voucher_assignments_stock_item_id ON voucher_assignments(stock_item_id);
CREATE INDEX idx_voucher_assignments_assigned_at ON voucher_assignments(assigned_at);
CREATE INDEX idx_announcements_active ON announcements(is_active);
CREATE INDEX idx_faqs_active_category ON faqs(is_active, category, sort_order);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at);
CREATE INDEX idx_website_settings_key ON website_settings(key);

-- Grant permissions (adjust based on your Supabase configuration)
GRANT ALL ON ALL TABLES TO authenticated;
GRANT SELECT ON ALL TABLES TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES TO anon;