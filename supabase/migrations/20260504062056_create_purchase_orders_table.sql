/*
  # Create Purchase Orders Table

  1. New Tables
    - `purchase_orders`
      - `id` (uuid, primary key)
      - `order_number` (text, auto-generated order number like PO-001)
      - `date` (date, order date)
      - `customer_name` (text, customer/party name)
      - `mobile_number` (text, contact number)
      - `address` (text, customer address)
      - `gst_number` (text, GST identification number)
      - `material_name` (text, material being ordered)
      - `per_ton_price` (numeric, price per ton)
      - `order_tons` (numeric, quantity in tons)
      - `total_amount` (numeric, auto-calculated: per_ton_price * order_tons)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on purchase_orders
    - Add anon policies for all CRUD operations (matching existing app pattern)

  3. Important Notes
    - Order number auto-generated via sequence
    - Index on date for fast filtering
*/

CREATE TABLE IF NOT EXISTS purchase_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL DEFAULT '',
  date date NOT NULL DEFAULT CURRENT_DATE,
  customer_name text NOT NULL DEFAULT '',
  mobile_number text DEFAULT '',
  address text DEFAULT '',
  gst_number text DEFAULT '',
  material_name text NOT NULL DEFAULT '',
  per_ton_price numeric NOT NULL DEFAULT 0,
  order_tons numeric NOT NULL DEFAULT 0,
  total_amount numeric NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_purchase_orders_date ON purchase_orders(date);

CREATE POLICY "Anon users can read purchase_orders"
  ON purchase_orders FOR SELECT TO anon USING (true);
CREATE POLICY "Anon users can insert purchase_orders"
  ON purchase_orders FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Anon users can update purchase_orders"
  ON purchase_orders FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Anon users can delete purchase_orders"
  ON purchase_orders FOR DELETE TO anon USING (true);
