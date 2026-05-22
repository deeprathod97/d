/*
  # Create stone_bills table

  1. New Table
    - `stone_bills` - Stone billing records with party, material, truck, royalty, weight, and payment details

  2. Columns
    - id (uuid, primary key)
    - bill_number (text) - Starting from 00000
    - bill_type (text) - "sale" or "purchase"
    - date (date)
    - party_id (uuid, nullable) - Reference to parties table
    - party_name (text)
    - party_mobile (text)
    - party_address (text)
    - material_id (uuid, nullable) - Reference to materials table
    - material_name (text)
    - material_rate (numeric) - Price per unit (bhav)
    - truck_id (uuid, nullable) - Reference to trucks table
    - truck_number (text)
    - royalty_number (text)
    - royalty_ton (numeric)
    - gross_weight_kg (numeric) - Gross weight in KG
    - tare_weight_kg (numeric) - Tare weight in KG
    - net_weight_ton (numeric) - Net weight in TON (auto-calculated)
    - royalty_amount (numeric)
    - total_amount (numeric)
    - payment_amount (numeric) - Amount paid
    - pending_amount (numeric) - Amount pending
    - created_at (timestamptz)

  3. Security
    - Enable RLS on stone_bills
    - Add anon + authenticated policies for all CRUD operations
*/

CREATE TABLE IF NOT EXISTS stone_bills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_number text NOT NULL,
  bill_type text DEFAULT 'sale',
  date date DEFAULT CURRENT_DATE,
  party_id uuid,
  party_name text DEFAULT '',
  party_mobile text DEFAULT '',
  party_address text DEFAULT '',
  material_id uuid,
  material_name text DEFAULT '',
  material_rate numeric DEFAULT 0,
  truck_id uuid,
  truck_number text DEFAULT '',
  royalty_number text DEFAULT '',
  royalty_ton numeric DEFAULT 0,
  gross_weight_kg numeric DEFAULT 0,
  tare_weight_kg numeric DEFAULT 0,
  net_weight_ton numeric DEFAULT 0,
  royalty_amount numeric DEFAULT 0,
  total_amount numeric DEFAULT 0,
  payment_amount numeric DEFAULT 0,
  pending_amount numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE stone_bills ENABLE ROW LEVEL SECURITY;

-- Anon policies
CREATE POLICY "Anon users can read stone_bills"
  ON stone_bills FOR SELECT TO anon USING (true);

CREATE POLICY "Anon users can insert stone_bills"
  ON stone_bills FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Anon users can update stone_bills"
  ON stone_bills FOR UPDATE TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Anon users can delete stone_bills"
  ON stone_bills FOR DELETE TO anon USING (true);

-- Authenticated policies
CREATE POLICY "Authenticated users can read stone_bills"
  ON stone_bills FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert stone_bills"
  ON stone_bills FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update stone_bills"
  ON stone_bills FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can delete stone_bills"
  ON stone_bills FOR DELETE TO authenticated USING (true);
