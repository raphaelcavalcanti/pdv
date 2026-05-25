-- RPM PDV: Unified Database Schema
-- This file contains the complete, consolidated schema for the application.

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABLES

-- CATEGORIES
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- PRODUCTS
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(12,2) NOT NULL DEFAULT 0,
    purchase_price DECIMAL(12,2) DEFAULT 0,
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    min_stock INTEGER DEFAULT 5,
    category TEXT DEFAULT 'Geral',
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- PROFILES
DROP TABLE IF EXISTS public.users;
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID UNIQUE,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'comum' CHECK (role IN ('admin', 'comum')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- CUSTOMERS
CREATE TABLE IF NOT EXISTS public.customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    address TEXT,
    last_purchase TEXT,
    ltv DECIMAL(12,2) DEFAULT 0,
    debt_balance DECIMAL(12,2) DEFAULT 0,
    image_url TEXT,
    transactions JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TRANSACTIONS (Unified for Sales and Payments)
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type TEXT NOT NULL CHECK (type IN ('venda', 'pagamento')),
    amount DECIMAL(12,2) NOT NULL DEFAULT 0,
    profit DECIMAL(12,2) DEFAULT 0,
    payment_method TEXT CHECK (payment_method IN ('pix', 'dinheiro', 'credito', 'debito', 'outro')),
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'canceled')),
    is_debt BOOLEAN DEFAULT FALSE,
    customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    items_json JSONB DEFAULT '[]'::jsonb, -- Snapshot of items
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. INITIAL DATA
-- User authentication is now handled by Supabase Auth.
-- Profiles are maintained separately to store app-specific metadata.

-- 4. SECURITY (RLS)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- 5. POLICIES (Allowing anon for unauthenticated client access as requested by app pattern)
-- Products
DROP POLICY IF EXISTS "Allow all for authenticated" ON public.products;
CREATE POLICY "Allow all" ON public.products FOR ALL TO anon, authenticated USING (true);

-- Profiles
DROP POLICY IF EXISTS "Allow all for authenticated" ON public.profiles;
CREATE POLICY "Allow all" ON public.profiles FOR ALL TO anon, authenticated USING (true);

-- Customers
DROP POLICY IF EXISTS "Allow all for authenticated" ON public.customers;
CREATE POLICY "Allow all" ON public.customers FOR ALL TO anon, authenticated USING (true);

-- Transactions
DROP POLICY IF EXISTS "Allow all for authenticated" ON public.transactions;
CREATE POLICY "Allow all" ON public.transactions FOR ALL TO anon, authenticated USING (true);

-- 6. INDEXES
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'Geral';
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_transactions_customer_id ON public.transactions(customer_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON public.transactions(created_at);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_auth_user_id ON public.profiles(auth_user_id);
CREATE INDEX IF NOT EXISTS idx_customers_name ON public.customers(name);
