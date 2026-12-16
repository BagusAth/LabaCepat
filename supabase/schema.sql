-- LabaCepat Database Schema (PostgreSQL / Supabase)
-- Jalankan file ini di Supabase SQL Editor sebelum menjalankan seed.sql

-- 1. Inisialisasi Ekstensi UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Pembuatan Tabel Stores
CREATE TABLE IF NOT EXISTS stores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  store_name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  whatsapp_number TEXT NOT NULL,
  description TEXT,
  is_demo BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Pembuatan Tabel Products
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT DEFAULT 'Minuman',
  packaging_cost NUMERIC(12, 2) DEFAULT 0,
  overhead_cost NUMERIC(12, 2) DEFAULT 0,
  hpp_total NUMERIC(12, 2) NOT NULL,
  price_dinein NUMERIC(12, 2) NOT NULL,
  delivery_commission_pct NUMERIC(5, 2) DEFAULT 20.00,
  price_delivery NUMERIC(12, 2) NOT NULL,
  margin_dinein_pct NUMERIC(5, 2) NOT NULL,
  margin_delivery_pct NUMERIC(5, 2) NOT NULL,
  is_published BOOLEAN DEFAULT FALSE,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Pembuatan Tabel Ingredients
CREATE TABLE IF NOT EXISTS ingredients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  purchase_price NUMERIC(12, 2) NOT NULL,
  purchase_qty NUMERIC(12, 3) NOT NULL,
  purchase_unit TEXT NOT NULL,
  usage_qty NUMERIC(12, 3) NOT NULL,
  usage_unit TEXT NOT NULL,
  cost_per_portion NUMERIC(12, 2) NOT NULL
);

-- 5. Pembuatan Tabel Transactions
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  quantity INTEGER DEFAULT 1,
  amount NUMERIC(12, 2) NOT NULL,
  estimated_profit NUMERIC(12, 2) DEFAULT 0,
  source TEXT DEFAULT 'manual' CHECK (source IN ('ai', 'manual')),
  raw_input_text TEXT,
  transaction_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Optimasi Index Kinerja Query
CREATE INDEX IF NOT EXISTS idx_stores_slug ON stores(slug);
CREATE INDEX IF NOT EXISTS idx_products_store_id ON products(store_id);
CREATE INDEX IF NOT EXISTS idx_ingredients_product_id ON ingredients(product_id);
CREATE INDEX IF NOT EXISTS idx_transactions_store_date ON transactions(store_id, transaction_date DESC);

-- 7. Konfigurasi Row Level Security (RLS)
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Policy Stores: Publik dapat membaca data toko untuk halaman katalog
DROP POLICY IF EXISTS "Public stores are viewable by everyone" ON stores;
CREATE POLICY "Public stores are viewable by everyone"
ON stores FOR SELECT USING (true);

DROP POLICY IF EXISTS "Owners can update their store" ON stores;
CREATE POLICY "Owners can update their store"
ON stores FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Owners can insert their store" ON stores;
CREATE POLICY "Owners can insert their store"
ON stores FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy Products: Publik dapat melihat produk terpublikasi, pemilik dapat mengelola semua
DROP POLICY IF EXISTS "Public can view published products" ON products;
CREATE POLICY "Public can view published products"
ON products FOR SELECT USING (is_published = true);

DROP POLICY IF EXISTS "Owners can view all their products" ON products;
CREATE POLICY "Owners can view all their products"
ON products FOR SELECT USING (
  store_id IN (SELECT id FROM stores WHERE user_id = auth.uid())
);

DROP POLICY IF EXISTS "Owners can manage their products" ON products;
CREATE POLICY "Owners can manage their products"
ON products FOR ALL USING (
  store_id IN (SELECT id FROM stores WHERE user_id = auth.uid())
);

-- Policy Ingredients: Pemilik toko dapat mengelola bahan
DROP POLICY IF EXISTS "Owners can manage ingredients" ON ingredients;
CREATE POLICY "Owners can manage ingredients"
ON ingredients FOR ALL USING (
  product_id IN (
    SELECT p.id FROM products p
    JOIN stores s ON p.store_id = s.id
    WHERE s.user_id = auth.uid()
  )
);

-- Policy Transactions: Pemilik toko memiliki akses penuh data keuangan
DROP POLICY IF EXISTS "Owners can manage transactions" ON transactions;
CREATE POLICY "Owners can manage transactions"
ON transactions FOR ALL USING (
  store_id IN (SELECT id FROM stores WHERE user_id = auth.uid())
);
