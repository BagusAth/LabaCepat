-- LabaCepat Seed Data: Akun Demo "Kedai Kopi Senja"
-- Prasyarat: User demo@labacepat.id sudah terdaftar di auth.users (atau dibuat via Supabase Auth Dashboard / API).
-- Script ini idempotent: aman dijalankan ulang untuk mereset data toko demo.

DO $$
DECLARE
  v_user_id UUID;
  v_store_id UUID;
  v_kopi_id UUID;
  v_matcha_id UUID;
  v_croissant_id UUID;
  v_lychee_id UUID;
  v_choco_id UUID;
BEGIN
  SELECT id INTO v_user_id FROM auth.users WHERE email = 'demo@labacepat.id' LIMIT 1;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User demo@labacepat.id belum ditemukan di auth.users. Buat user terlebih dahulu di Authentication -> Users.';
  END IF;

  -- Upsert toko demo
  INSERT INTO stores (user_id, store_name, slug, whatsapp_number, description, is_demo)
  VALUES (
    v_user_id,
    'Kedai Kopi Senja',
    'kopi-senja',
    '6281234567890',
    'Kopi susu gula aren, matcha premium, dan pastry hangat setiap hari.',
    TRUE
  )
  ON CONFLICT (slug) DO UPDATE SET
    store_name = EXCLUDED.store_name,
    whatsapp_number = EXCLUDED.whatsapp_number,
    description = EXCLUDED.description,
    is_demo = TRUE
  RETURNING id INTO v_store_id;

  -- Bersihkan data lama toko demo agar seed konsisten
  DELETE FROM transactions WHERE store_id = v_store_id;
  DELETE FROM products WHERE store_id = v_store_id;

  -- 1. Es Kopi Susu Gula Aren (Aman - 58.9%)
  INSERT INTO products (
    store_id, name, category, packaging_cost, overhead_cost, hpp_total,
    price_dinein, delivery_commission_pct, price_delivery,
    margin_dinein_pct, margin_delivery_pct, is_published
  ) VALUES (
    v_store_id, 'Es Kopi Susu Gula Aren', 'Minuman', 1230, 800, 7400,
    18000, 25.00, 24500,
    58.89, 44.80, TRUE
  ) RETURNING id INTO v_kopi_id;

  INSERT INTO ingredients (product_id, name, purchase_price, purchase_qty, purchase_unit, usage_qty, usage_unit, cost_per_portion) VALUES
    (v_kopi_id, 'Espresso Blend', 120000, 1, 'kg', 18, 'gram', 2160),
    (v_kopi_id, 'Susu Fresh Milk', 18000, 1, 'liter', 120, 'ml', 2160),
    (v_kopi_id, 'Gula Aren Cair', 35000, 1, 'liter', 30, 'ml', 1050);

  -- 2. Matcha Latte Premium (Aman - 53.6%)
  INSERT INTO products (
    store_id, name, category, packaging_cost, overhead_cost, hpp_total,
    price_dinein, delivery_commission_pct, price_delivery,
    margin_dinein_pct, margin_delivery_pct, is_published
  ) VALUES (
    v_store_id, 'Matcha Latte Premium', 'Minuman', 1200, 800, 10200,
    22000, 25.00, 29500,
    53.64, 40.42, TRUE
  ) RETURNING id INTO v_matcha_id;

  INSERT INTO ingredients (product_id, name, purchase_price, purchase_qty, purchase_unit, usage_qty, usage_unit, cost_per_portion) VALUES
    (v_matcha_id, 'Bubuk Matcha Ceremonial', 350000, 1, 'kg', 15, 'gram', 5250),
    (v_matcha_id, 'Susu Fresh Milk', 18000, 1, 'liter', 150, 'ml', 2700),
    (v_matcha_id, 'Simple Syrup', 25000, 1, 'liter', 10, 'ml', 250);

  -- 3. Croissant Butter (Waspada - 25.0%)
  INSERT INTO products (
    store_id, name, category, packaging_cost, overhead_cost, hpp_total,
    price_dinein, delivery_commission_pct, price_delivery,
    margin_dinein_pct, margin_delivery_pct, is_published
  ) VALUES (
    v_store_id, 'Croissant Butter', 'Makanan', 1000, 1000, 13500,
    18000, 25.00, 21000,
    25.00, 10.71, TRUE
  ) RETURNING id INTO v_croissant_id;

  INSERT INTO ingredients (product_id, name, purchase_price, purchase_qty, purchase_unit, usage_qty, usage_unit, cost_per_portion) VALUES
    (v_croissant_id, 'Frozen Butter Croissant Dough', 115000, 10, 'pcs', 1, 'pcs', 11500);

  -- 4. Lychee Tea Segar (Aman - 61.3%)
  INSERT INTO products (
    store_id, name, category, packaging_cost, overhead_cost, hpp_total,
    price_dinein, delivery_commission_pct, price_delivery,
    margin_dinein_pct, margin_delivery_pct, is_published
  ) VALUES (
    v_store_id, 'Lychee Tea Segar', 'Minuman', 1100, 600, 5800,
    15000, 25.00, 20000,
    61.33, 46.00, TRUE
  ) RETURNING id INTO v_lychee_id;

  INSERT INTO ingredients (product_id, name, purchase_price, purchase_qty, purchase_unit, usage_qty, usage_unit, cost_per_portion) VALUES
    (v_lychee_id, 'Teh Hitam Seduh', 30000, 1, 'liter', 150, 'ml', 1500),
    (v_lychee_id, 'Sirup Lychee & Buah Kaleng', 45000, 1, 'liter', 58, 'ml', 2600);

  -- 5. Choco Hazelnut Blend (Bahaya - 11.3% - Draft)
  INSERT INTO products (
    store_id, name, category, packaging_cost, overhead_cost, hpp_total,
    price_dinein, delivery_commission_pct, price_delivery,
    margin_dinein_pct, margin_delivery_pct, is_published
  ) VALUES (
    v_store_id, 'Choco Hazelnut Blend', 'Minuman', 1200, 800, 14200,
    16000, 25.00, 18000,
    11.25, -5.56, FALSE
  ) RETURNING id INTO v_choco_id;

  INSERT INTO ingredients (product_id, name, purchase_price, purchase_qty, purchase_unit, usage_qty, usage_unit, cost_per_portion) VALUES
    (v_choco_id, 'Pasta Cokelat Hazelnut Premium', 160000, 1, 'kg', 55, 'gram', 8800),
    (v_choco_id, 'Susu Fresh Milk', 18000, 1, 'liter', 180, 'ml', 3240),
    (v_choco_id, 'Whipped Cream', 16000, 1, 'liter', 10, 'ml', 160);

  -- Transaksi 7 Hari Terakhir (H-6 s.d. H-0)
  -- H-6
  INSERT INTO transactions (store_id, product_id, type, category, description, quantity, amount, estimated_profit, source, transaction_date) VALUES
    (v_store_id, v_kopi_id, 'income', 'Penjualan Menu', 'Penjualan Es Kopi Susu Gula Aren', 12, 216000, 127200, 'ai', CURRENT_DATE - INTERVAL '6 days'),
    (v_store_id, NULL, 'expense', 'Bahan Baku', 'Beli Susu Fresh Milk 10 Liter', 10, 180000, -180000, 'manual', CURRENT_DATE - INTERVAL '6 days');

  -- H-5
  INSERT INTO transactions (store_id, product_id, type, category, description, quantity, amount, estimated_profit, source, transaction_date) VALUES
    (v_store_id, v_kopi_id, 'income', 'Penjualan Menu', 'Penjualan Es Kopi Susu Gula Aren', 10, 180000, 106000, 'ai', CURRENT_DATE - INTERVAL '5 days'),
    (v_store_id, v_matcha_id, 'income', 'Penjualan Menu', 'Penjualan Matcha Latte Premium', 5, 110000, 59000, 'ai', CURRENT_DATE - INTERVAL '5 days'),
    (v_store_id, v_croissant_id, 'income', 'Penjualan Menu', 'Penjualan Croissant Butter', 2, 20000, -7000, 'manual', CURRENT_DATE - INTERVAL '5 days'),
    (v_store_id, NULL, 'expense', 'Operasional', 'Es Batu Kristal 5 pack', 5, 35000, -35000, 'ai', CURRENT_DATE - INTERVAL '5 days');

  -- H-4
  INSERT INTO transactions (store_id, product_id, type, category, description, quantity, amount, estimated_profit, source, transaction_date) VALUES
    (v_store_id, v_lychee_id, 'income', 'Penjualan Menu', 'Penjualan Lychee Tea Segar', 5, 75000, 46000, 'ai', CURRENT_DATE - INTERVAL '4 days'),
    (v_store_id, v_kopi_id, 'income', 'Penjualan Menu', 'Penjualan Es Kopi Susu Gula Aren', 5, 90000, 53000, 'ai', CURRENT_DATE - INTERVAL '4 days'),
    (v_store_id, v_matcha_id, 'income', 'Penjualan Menu', 'Penjualan Matcha Latte Premium', 1, 30000, 19800, 'manual', CURRENT_DATE - INTERVAL '4 days'),
    (v_store_id, NULL, 'expense', 'Bahan Baku', 'Beli Gula Aren Organik 5 kg', 5, 150000, -150000, 'manual', CURRENT_DATE - INTERVAL '4 days');

  -- H-3
  INSERT INTO transactions (store_id, product_id, type, category, description, quantity, amount, estimated_profit, source, transaction_date) VALUES
    (v_store_id, v_kopi_id, 'income', 'Penjualan Menu', 'Penjualan Es Kopi Susu Gula Aren', 15, 270000, 159000, 'ai', CURRENT_DATE - INTERVAL '3 days'),
    (v_store_id, v_croissant_id, 'income', 'Penjualan Menu', 'Penjualan Croissant Butter', 5, 62000, -5500, 'ai', CURRENT_DATE - INTERVAL '3 days'),
    (v_store_id, v_matcha_id, 'income', 'Penjualan Menu', 'Penjualan Matcha Latte Premium', 4, 88000, 47200, 'ai', CURRENT_DATE - INTERVAL '3 days'),
    (v_store_id, NULL, 'expense', 'Operasional', 'Cup Plastik + Sedotan 200 pcs', 1, 85000, -85000, 'manual', CURRENT_DATE - INTERVAL '3 days');

  -- H-2
  INSERT INTO transactions (store_id, product_id, type, category, description, quantity, amount, estimated_profit, source, transaction_date) VALUES
    (v_store_id, v_kopi_id, 'income', 'Penjualan Menu', 'Penjualan Es Kopi Susu Gula Aren', 10, 180000, 106000, 'ai', CURRENT_DATE - INTERVAL '2 days'),
    (v_store_id, v_lychee_id, 'income', 'Penjualan Menu', 'Penjualan Lychee Tea Segar', 6, 90000, 55200, 'ai', CURRENT_DATE - INTERVAL '2 days'),
    (v_store_id, NULL, 'expense', 'Utilitas', 'Pembayaran Token Listrik Operasional', 1, 200000, -200000, 'manual', CURRENT_DATE - INTERVAL '2 days');

  -- H-1
  INSERT INTO transactions (store_id, product_id, type, category, description, quantity, amount, estimated_profit, source, transaction_date) VALUES
    (v_store_id, v_kopi_id, 'income', 'Penjualan Menu', 'Penjualan Es Kopi Susu Gula Aren', 12, 216000, 127200, 'ai', CURRENT_DATE - INTERVAL '1 day'),
    (v_store_id, v_matcha_id, 'income', 'Penjualan Menu', 'Penjualan Matcha Latte Premium', 5, 110000, 59000, 'ai', CURRENT_DATE - INTERVAL '1 day'),
    (v_store_id, v_croissant_id, 'income', 'Penjualan Menu', 'Penjualan Croissant Butter', 3, 54000, 13500, 'ai', CURRENT_DATE - INTERVAL '1 day'),
    (v_store_id, NULL, 'expense', 'Bahan Baku', 'Beli Roast Beans House Blend 1 kg', 1, 120000, -120000, 'manual', CURRENT_DATE - INTERVAL '1 day');

  -- H-0 (Hari Ini)
  INSERT INTO transactions (store_id, product_id, type, category, description, quantity, amount, estimated_profit, source, transaction_date) VALUES
    (v_store_id, v_kopi_id, 'income', 'Penjualan Menu', 'Penjualan Es Kopi Susu Gula Aren', 16, 288000, 169600, 'ai', CURRENT_DATE),
    (v_store_id, NULL, 'expense', 'Bahan Baku', 'Beli Sirup Lychee', 1, 45000, -45000, 'manual', CURRENT_DATE);
END $$;
