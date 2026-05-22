/*
  # Create fuel_bills table

  1. New Table
    - `fuel_bills` - Fuel billing records with pump, fuel type, liters, pricing, and payment details

  2. Columns
    - id (uuid, primary key)
    - bill_number (text) - Starting from 0000
    - date (date)
    - petrol_pump_name (text) - Name of the petrol pump
    - fuel_type (text) - "diesel" or "petrol"
    - total_liters (numeric) - Total liters of fuel
    - per_liter_price (numeric) - Price per liter
    - fuel_amount (numeric) - Auto-calculated: total_liters * per_liter_price
    - vehicle_number (text) - Vehicle/loaner number
    - notes (text) - Additional notes
    - total_amount (numeric) - Total bill amount
    - payment_amount (numeric) - Amount paid
    - pending_amount (numeric) - Amount pending
    - created_at (timestamptz)

  3. Security
    - Enable RLS on fuel_bills
    - Add anon + authenticated policies for all CRUD operations
*/

CREATE TABLE IF NOT EXISTS fuel_bills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_number text NOT NULL,
  date date DEFAULT CURRENT_DATE,
  petrol_pump_name text DEFAULT '',
  fuel_type text DEFAULT 'diesel',
  total_liters numeric DEFAULT 0,
  per_liter_price numeric DEFAULT 0,
  fuel_amount numeric DEFAULT 0,
  vehicle_number text DEFAULT '',
  notes text DEFAULT '',
  total_amount numeric DEFAULT 0,
  payment_amount numeric DEFAULT 0,
  pending_amount numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE fuel_bills ENABLE ROW LEVEL SECURITY;

-- Anon policies
CREATE POLICY "Anon users can read fuel_bills"
  ON fuel_bills FOR SELECT TO anon USING (true);

CREATE POLICY "Anon users can insert fuel_bills"
  ON fuel_bills FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Anon users can update fuel_bills"
  ON fuel_bills FOR UPDATE TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Anon users can delete fuel_bills"
  ON fuel_bills FOR DELETE TO anon USING (true);

-- Authenticated policies
CREATE POLICY "Authenticated users can read fuel_bills"
  ON fuel_bills FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert fuel_bills"
  ON fuel_bills FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update fuel_bills"
  ON fuel_bills FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can delete fuel_bills"
  ON fuel_bills FOR DELETE TO authenticated USING (true);
