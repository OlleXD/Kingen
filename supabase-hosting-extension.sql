-- =====================================================
-- FENRO HOSTING EXTENSION - ADD TO EXISTING SCHEMA
-- Run this AFTER your existing schema is already set up
-- =====================================================

-- Add new columns to existing websites table
ALTER TABLE public.websites 
ADD COLUMN IF NOT EXISTS deployment_type TEXT CHECK (deployment_type IN ('zip', 'github', 'template')),
ADD COLUMN IF NOT EXISTS github_repo_url TEXT,
ADD COLUMN IF NOT EXISTS vercel_project_id TEXT,
ADD COLUMN IF NOT EXISTS vercel_deployment_url TEXT,
ADD COLUMN IF NOT EXISTS vercel_access_token TEXT,
ADD COLUMN IF NOT EXISTS deployment_status TEXT DEFAULT 'pending' CHECK (deployment_status IN ('pending', 'deploying', 'live', 'error')),
ADD COLUMN IF NOT EXISTS project_files JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS fenro_shop_id TEXT UNIQUE DEFAULT substring(md5(random()::text) from 1 for 12);

-- =====================================================
-- DEPLOYMENTS TABLE
-- Track deployment history for each website
-- =====================================================
CREATE TABLE IF NOT EXISTS public.deployments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  website_id UUID REFERENCES public.websites(id) ON DELETE CASCADE NOT NULL,
  vercel_deployment_id TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'queued', 'building', 'ready', 'error', 'cancelled')),
  logs TEXT,
  error_message TEXT,
  deployment_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE public.deployments ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- WEBSITE_ORDERS TABLE
-- Store orders from customer purchases on user websites
-- =====================================================
DO $$ BEGIN
    CREATE TYPE website_order_status AS ENUM ('pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS public.website_orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  website_id UUID REFERENCES public.websites(id) ON DELETE CASCADE NOT NULL,
  order_number TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_name TEXT,
  customer_phone TEXT,
  shipping_address JSONB,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal DECIMAL(10, 2) NOT NULL,
  shipping_cost DECIMAL(10, 2) DEFAULT 0,
  tax DECIMAL(10, 2) DEFAULT 0,
  total DECIMAL(10, 2) NOT NULL,
  status website_order_status DEFAULT 'pending',
  payment_method TEXT,
  payment_id TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(website_id, order_number)
);

ALTER TABLE public.website_orders ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- WEBSITE_ANALYTICS TABLE
-- Track daily analytics for each website
-- =====================================================
CREATE TABLE IF NOT EXISTS public.website_analytics (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  website_id UUID REFERENCES public.websites(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  page_views INTEGER DEFAULT 0,
  unique_visitors INTEGER DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  revenue DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(website_id, date)
);

ALTER TABLE public.website_analytics ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- ROW LEVEL SECURITY POLICIES FOR NEW TABLES
-- =====================================================

-- Deployments: View for all members; system creates
CREATE POLICY "Members can view deployments" 
  ON public.deployments FOR SELECT 
  USING (public.is_member(website_id));

CREATE POLICY "System can manage deployments" 
  ON public.deployments FOR ALL 
  USING (public.has_role(website_id, ARRAY['owner','admin']::text[]));

-- Website Orders: View for all members; write for owner/admin/editor
CREATE POLICY "Members can view website orders" 
  ON public.website_orders FOR SELECT 
  USING (public.is_member(website_id));

CREATE POLICY "Owners/Admins/Editors manage website orders" 
  ON public.website_orders FOR ALL 
  USING (public.has_role(website_id, ARRAY['owner','admin','editor']::text[]));

-- Website Analytics: View for all members; write for owner/admin
CREATE POLICY "Members can view analytics" 
  ON public.website_analytics FOR SELECT 
  USING (public.is_member(website_id));

CREATE POLICY "Owners/Admins manage analytics" 
  ON public.website_analytics FOR ALL 
  USING (public.has_role(website_id, ARRAY['owner','admin']::text[]));

-- =====================================================
-- TRIGGERS FOR NEW TABLES
-- =====================================================

-- Function to update updated_at timestamp (should already exist)
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc'::text, NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_website_orders_updated_at ON public.website_orders;
CREATE TRIGGER update_website_orders_updated_at BEFORE UPDATE ON public.website_orders
  FOR EACH ROW EXECUTE PROCEDURE public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_website_analytics_updated_at ON public.website_analytics;
CREATE TRIGGER update_website_analytics_updated_at BEFORE UPDATE ON public.website_analytics
  FOR EACH ROW EXECUTE PROCEDURE public.update_updated_at_column();

-- =====================================================
-- INDEXES FOR NEW TABLES
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_websites_fenro_shop_id ON public.websites(fenro_shop_id);
CREATE INDEX IF NOT EXISTS idx_deployments_website_id ON public.deployments(website_id);
CREATE INDEX IF NOT EXISTS idx_website_orders_website_id ON public.website_orders(website_id);
CREATE INDEX IF NOT EXISTS idx_website_analytics_website_id ON public.website_analytics(website_id);
CREATE INDEX IF NOT EXISTS idx_website_analytics_date ON public.website_analytics(date);

-- =====================================================
-- GRANT PERMISSIONS FOR NEW TABLES
-- =====================================================
GRANT EXECUTE ON FUNCTION public.has_role(uuid, text[]) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.is_member(uuid) TO authenticated, anon;
