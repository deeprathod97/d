/*
  # Create Carting Tables

  1. New Tables
    - `carting_bills`
      - `id` (uuid, primary key)
      - `bill_number` (text, auto-generated starting 00000)
      - `bill_type` (text, 'sale' or 'purchase')
      - `date` (date)
      - `site_id` (uuid, FK to sites)
      - `site_name` (text, denormalized)
      - `truck_id` (uuid, FK to trucks)
      - `truck_number` (text, denormalized)
      - `material_name` (text, carting material)
      - `load_party` (text, loading party name)
      - `bhadu_per_ton` (numeric, bhadu rate per ton)
      - `royalty_number` (text)
      - `royalty_ton` (numeric)
      - `gross_weight_kg` (numeric)
      - `tare_weight_kg` (numeric)
      - `net_weight_ton` (numeric, auto-calculated)
      - `royalty_amount` (numeric)
      - `total_amount` (numeric)
      - `payment_amount` (numeric, default 0)
      - `pending_amount` (numeric, default 0)
      - `created_at` (timestamp)

    - `carting_materials`
      - `id` (uuid, primary key)
      - `material_name` (text)
      - `load_party_name` (text, loading party)
      - `location` (text)
      - `per_km_price` (numeric, price per kilometer)
      - `total_km` (numeric, total kilometers)
      - `total_carting_bhadu` (numeric, auto-calculated: per_km_price * total_km)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Add anon policies for all CRUD operations

  3. Important Notes
    - Indexes on date and bill_number for fast filtering
    - net_weight_ton = (gross_weight_kg - tare_weight_kg) / 1000
    - total_amount = net_weight_ton * bhadu_per_ton + royalty_amount
*/

CREATE TABLE IF NOT EXISTS carting_bills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_number text NOT NULL DEFAULT '00000',
  bill_type text NOT NULL DEFAULT 'sale' CHECK (bill_type IN ('sale', 'purchase')),
  date date NOT NULL DEFAULT CURRENT_DATE,
  site_id uuid,
  site_name text DEFAULT '',
  truck_id uuid,
  truck_number text DEFAULT '',
  material_name text DEFAULT '',
  load_party text DEFAULT '',
  bhadu_per_ton numeric NOT NULL DEFAULT 0,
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

CREATE TABLE IF NOT EXISTS carting_materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  material_name text NOT NULL DEFAULT '',
  load_party_name text DEFAULT '',
  location text DEFAULT '',
  per_km_price numeric DEFAULT 0,
  total_km numeric DEFAULT 0,
  total_carting_bhadu numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE carting_bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE carting_materials ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_carting_bills_date ON carting_bills(date);
CREATE INDEX IF NOT EXISTS idx_carting_bills_bill_number ON carting_bills(bill_number);

CREATE POLICY "Anon users can read carting_bills"
  ON carting_bills FOR SELECT TO anon USING (true);
CREATE POLICY "Anon users can insert carting_bills"
  ON carting_bills FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Anon users can update carting_bills"
  ON carting_bills FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Anon users can delete carting_bills"
  ON carting_bills FOR DELETE TO anon USING (true);

CREATE POLICY "Anon users can read carting_materials"
  ON carting_materials FOR SELECT TO anon USING (true);
CREATE POLICY "Anon users can insert carting_materials"
  ON carting_materials FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Anon users can update carting_materials"
  ON carting_materials FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Anon users can delete carting_materials"
  ON carting_materials FOR DELETE TO anon USING (true);
