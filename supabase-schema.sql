-- =====================================================
-- FENRO DATABASE SCHEMA
-- Multi-tenant SaaS platform for website hosting
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- PROFILES TABLE
-- Extends Supabase auth.users with additional profile info
-- Note: This table may already exist from Supabase auth setup
-- =====================================================

-- Create profiles table only if it doesn't exist
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist, then recreate them
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

-- Policies for profiles
CREATE POLICY "Users can view own profile" 
  ON public.profiles FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
  ON public.profiles FOR UPDATE 
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" 
  ON public.profiles FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- =====================================================
-- WEBSITES TABLE
-- Stores information about each website/store
-- =====================================================
CREATE TABLE IF NOT EXISTS public.websites (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  domain TEXT UNIQUE,
  owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  settings JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.websites ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- WEBSITE_MEMBERS TABLE
-- Junction table for website team members with roles
-- =====================================================
DO $$ BEGIN
    CREATE TYPE member_role AS ENUM ('owner', 'admin', 'editor', 'viewer');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS public.website_members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  website_id UUID REFERENCES public.websites(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  role member_role NOT NULL DEFAULT 'viewer',
  invited_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(website_id, user_id)
);

-- Enable Row Level Security
ALTER TABLE public.website_members ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- PRODUCTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  website_id UUID REFERENCES public.websites(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  stock INTEGER DEFAULT 0,
  category TEXT,
  status TEXT DEFAULT 'active',
  images JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- CUSTOMERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  website_id UUID REFERENCES public.websites(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  total_spent DECIMAL(10, 2) DEFAULT 0,
  order_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(website_id, email)
);

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- ORDERS TABLE
-- =====================================================
DO $$ BEGIN
    CREATE TYPE order_status AS ENUM ('pending', 'processing', 'shipped', 'delivered', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS public.orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  website_id UUID REFERENCES public.websites(id) ON DELETE CASCADE NOT NULL,
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  order_number TEXT NOT NULL,
  status order_status DEFAULT 'pending',
  total DECIMAL(10, 2) NOT NULL,
  items JSONB DEFAULT '[]'::jsonb,
  shipping_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(website_id, order_number)
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- ROW LEVEL SECURITY POLICIES
-- =====================================================

-- Helper functions (SECURITY DEFINER) to avoid recursive RLS evaluation
-- Drop before (re)creating to keep the script idempotent
DROP FUNCTION IF EXISTS public.has_role(uuid, text[]);
DROP FUNCTION IF EXISTS public.is_member(uuid);

-- Returns true if the current user has any of the given roles for the website
CREATE OR REPLACE FUNCTION public.has_role(site_id uuid, roles text[])
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.website_members wm
    WHERE wm.website_id = site_id
      AND wm.user_id = auth.uid()
      AND wm.role = ANY (roles)
  );
$$;

-- Returns true if the current user is a member of the website (any role)
CREATE OR REPLACE FUNCTION public.is_member(site_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public AS $$
  SELECT public.has_role(site_id, ARRAY['owner','admin','editor','viewer']::text[]);
$$;

-- Allow frontend roles to use the helper functions
GRANT EXECUTE ON FUNCTION public.has_role(uuid, text[]) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.is_member(uuid) TO authenticated, anon;

-- Websites: Users can view websites they own
DROP POLICY IF EXISTS "Users can view their websites" ON public.websites;
CREATE POLICY "Users can view their websites" 
  ON public.websites FOR SELECT 
  USING (owner_id = auth.uid());

-- Websites: Users can view websites they are members of (via helper fn)
DROP POLICY IF EXISTS "Users can view member websites" ON public.websites;
CREATE POLICY "Users can view member websites" 
  ON public.websites FOR SELECT 
  USING (public.is_member(id));

-- Websites: Only owners can insert websites
DROP POLICY IF EXISTS "Users can create websites" ON public.websites;
CREATE POLICY "Users can create websites" 
  ON public.websites FOR INSERT 
  WITH CHECK (owner_id = auth.uid());

-- Websites: Owners and admins can update (via helper fn)
DROP POLICY IF EXISTS "Owners can update websites" ON public.websites;
DROP POLICY IF EXISTS "Admins can update websites" ON public.websites;
CREATE POLICY "Owners can update websites" 
  ON public.websites FOR UPDATE 
  USING (public.has_role(id, ARRAY['owner']::text[]));
CREATE POLICY "Admins can update websites" 
  ON public.websites FOR UPDATE 
  USING (public.has_role(id, ARRAY['admin']::text[]));

-- Websites: Only owners can delete
DROP POLICY IF EXISTS "Only owners can delete websites" ON public.websites;
CREATE POLICY "Only owners can delete websites" 
  ON public.websites FOR DELETE 
  USING (owner_id = auth.uid());

-- Website Members: Members and admins/owners can view (via helper fn)
DROP POLICY IF EXISTS "Owners can view website members" ON public.website_members;
DROP POLICY IF EXISTS "Members can view website members" ON public.website_members;
CREATE POLICY "Members can view website members" 
  ON public.website_members FOR SELECT 
  USING (user_id = auth.uid() OR public.has_role(website_id, ARRAY['owner','admin']::text[]));

-- Website Members: Owners and admins can add members
DROP POLICY IF EXISTS "Owners can add members" ON public.website_members;
DROP POLICY IF EXISTS "Admins can add members" ON public.website_members;
CREATE POLICY "Owners can add members" 
  ON public.website_members FOR INSERT 
  WITH CHECK (public.has_role(website_id, ARRAY['owner']::text[]));
CREATE POLICY "Admins can add members" 
  ON public.website_members FOR INSERT 
  WITH CHECK (public.has_role(website_id, ARRAY['admin']::text[]));

-- Website Members: Owners can remove members
DROP POLICY IF EXISTS "Owners can remove members" ON public.website_members;
CREATE POLICY "Owners can remove members" 
  ON public.website_members FOR DELETE 
  USING (public.has_role(website_id, ARRAY['owner']::text[]));

-- Website Members: Admins can remove members (except owners)
DROP POLICY IF EXISTS "Admins can remove members" ON public.website_members;
CREATE POLICY "Admins can remove members" 
  ON public.website_members FOR DELETE 
  USING (public.has_role(website_id, ARRAY['admin']::text[])
    AND website_members.role != 'owner');

-- Products: View for all members; write for owner/admin/editor
DROP POLICY IF EXISTS "Owners can manage products" ON public.products;
DROP POLICY IF EXISTS "Admins and editors can manage products" ON public.products;
CREATE POLICY "Members can view products" 
  ON public.products FOR SELECT 
  USING (public.is_member(website_id));
CREATE POLICY "Owners/Admins/Editors manage products" 
  ON public.products FOR ALL 
  USING (public.has_role(website_id, ARRAY['owner','admin','editor']::text[]));

-- Customers: View for all members; write for owner/admin/editor
DROP POLICY IF EXISTS "Owners can manage customers" ON public.customers;
DROP POLICY IF EXISTS "Admins and editors can manage customers" ON public.customers;
CREATE POLICY "Members can view customers" 
  ON public.customers FOR SELECT 
  USING (public.is_member(website_id));
CREATE POLICY "Owners/Admins/Editors manage customers" 
  ON public.customers FOR ALL 
  USING (public.has_role(website_id, ARRAY['owner','admin','editor']::text[]));

-- Orders: View for all members; write for owner/admin/editor
DROP POLICY IF EXISTS "Owners can manage orders" ON public.orders;
DROP POLICY IF EXISTS "Admins and editors can manage orders" ON public.orders;
CREATE POLICY "Members can view orders" 
  ON public.orders FOR SELECT 
  USING (public.is_member(website_id));
CREATE POLICY "Owners/Admins/Editors manage orders" 
  ON public.orders FOR ALL 
  USING (public.has_role(website_id, ARRAY['owner','admin','editor']::text[]));

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Function to automatically create a profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup (drop first if exists)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc'::text, NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at (drop first if they exist)
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE PROCEDURE public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_websites_updated_at ON public.websites;
CREATE TRIGGER update_websites_updated_at BEFORE UPDATE ON public.websites
  FOR EACH ROW EXECUTE PROCEDURE public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_products_updated_at ON public.products;
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE PROCEDURE public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_customers_updated_at ON public.customers;
CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE PROCEDURE public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_orders_updated_at ON public.orders;
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE PROCEDURE public.update_updated_at_column();

-- =====================================================
-- INDEXES for better performance
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_websites_owner_id ON public.websites(owner_id);
CREATE INDEX IF NOT EXISTS idx_website_members_website_id ON public.website_members(website_id);
CREATE INDEX IF NOT EXISTS idx_website_members_user_id ON public.website_members(user_id);
CREATE INDEX IF NOT EXISTS idx_products_website_id ON public.products(website_id);
CREATE INDEX IF NOT EXISTS idx_customers_website_id ON public.customers(website_id);
CREATE INDEX IF NOT EXISTS idx_orders_website_id ON public.orders(website_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON public.orders(customer_id);



