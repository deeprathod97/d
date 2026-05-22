/*
  # Create TM (Transit Mixer) and Concrete Grade tables, and RMC Bills table

  1. New Tables
    - `tms` - Transit Mixer vehicles (tm_number, code_number, wheels)
    - `concrete_grades` - Concrete grade types with prices (M5, M7.5, M10, M20, M25, M30, M35, M40)
    - `rmc_bills` - Ready Mix Concrete bills with site, grade, TM, quantity, carting bhada

  2. Security
    - Enable RLS on all tables
    - Add permissive policies for authenticated users (single-user app)
*/

-- TM (Transit Mixer) table
CREATE TABLE IF NOT EXISTS tms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tm_number text NOT NULL,
  code_number text DEFAULT '',
  wheels integer DEFAULT 6,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE tms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can manage tms"
  ON tms FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Concrete Grades table
CREATE TABLE IF NOT EXISTS concrete_grades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  grade_name text NOT NULL,
  price_per_mqb numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE concrete_grades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can manage concrete_grades"
  ON concrete_grades FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RMC Bills table
CREATE TABLE IF NOT EXISTS rmc_bills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_number text NOT NULL,
  site_id uuid,
  site_name text DEFAULT '',
  site_number text DEFAULT '',
  site_location text DEFAULT '',
  site_incharge text DEFAULT '',
  concrete_grade_id uuid,
  grade_name text DEFAULT '',
  grade_price_per_mqb numeric DEFAULT 0,
  tm_id uuid,
  tm_number text DEFAULT '',
  carting_bhada numeric DEFAULT 0,
  quantity_mqb numeric DEFAULT 0,
  total_amount numeric DEFAULT 0,
  payment_amount numeric DEFAULT 0,
  pending_amount numeric DEFAULT 0,
  date date DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE rmc_bills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can manage rmc_bills"
  ON rmc_bills FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Seed concrete grades
INSERT INTO concrete_grades (grade_name, price_per_mqb) VALUES
  ('M5', 2500),
  ('M7.5', 3100),
  ('M10', 3350),
  ('M20', 3900),
  ('M25', 4700),
  ('M30', 5000),
  ('M35', 6100),
  ('M40', 6500)
ON CONFLICT DO NOTHING;
