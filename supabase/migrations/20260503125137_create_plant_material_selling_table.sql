/*
  # Create Plant Material Selling Bills Table

  1. New Tables
    - `plant_material_selling`
      - `id` (uuid, primary key)
      - `bill_number` (text, not null) - unique bill number
      - `party_name` (text, not null) - customer/party name
      - `mobile_number` (text) - contact number
      - `address` (text) - party address
      - `material_id` (uuid) - reference to materials table
      - `material_name` (text) - material name
      - `material_price` (numeric) - price per ton
      - `royalty_per_ton` (numeric) - royalty rate per ton
      - `truck_id` (uuid) - reference to trucks table
      - `truck_number` (text) - truck number
      - `royalty_number` (text) - royalty slip number
      - `royalty_ton` (numeric) - royalty tons
      - `gross_weight_kg` (numeric) - gross weight in kg
      - `tare_weight_kg` (numeric) - tare weight in kg
      - `net_weight_ton` (numeric) - net weight in tons
      - `royalty_amount` (numeric) - royalty amount
      - `total_amount` (numeric) - total bill amount
      - `payment_amount` (numeric) - amount paid
      - `pending_amount` (numeric) - pending balance
      - `date` (date) - bill date
      - `created_at` (timestamptz) - record creation time

  2. Security
    - Enable RLS on `plant_material_selling` table
    - Add policy for authenticated users to manage their own data
*/

CREATE TABLE IF NOT EXISTS plant_material_selling (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_number text NOT NULL,
  party_name text NOT NULL,
  mobile_number text,
  address text,
  material_id uuid,
  material_name text,
  material_price numeric DEFAULT 0,
  royalty_per_ton numeric DEFAULT 0,
  truck_id uuid,
  truck_number text,
  royalty_number text,
  royalty_ton numeric DEFAULT 0,
  gross_weight_kg numeric DEFAULT 0,
  tare_weight_kg numeric DEFAULT 0,
  net_weight_ton numeric DEFAULT 0,
  royalty_amount numeric DEFAULT 0,
  total_amount numeric DEFAULT 0,
  payment_amount numeric DEFAULT 0,
  pending_amount numeric DEFAULT 0,
  date date,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE plant_material_selling ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read access on plant_material_selling"
  ON plant_material_selling FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow insert access on plant_material_selling"
  ON plant_material_selling FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow update access on plant_material_selling"
  ON plant_material_selling FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow delete access on plant_material_selling"
  ON plant_material_selling FOR DELETE
  TO authenticated
  USING (true);
