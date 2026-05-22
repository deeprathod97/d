/*
  # Create petrol_pumps table

  1. New Table
    - `petrol_pumps` - Petrol pump master data with name, mobile, address

  2. Columns
    - id (uuid, primary key)
    - pump_name (text) - Name of the petrol pump
    - mobile_number (text) - Contact number
    - address (text) - Address of the petrol pump
    - created_at (timestamptz)

  3. Security
    - Enable RLS on petrol_pumps
    - Add anon + authenticated policies for all CRUD operations
*/

CREATE TABLE IF NOT EXISTS petrol_pumps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pump_name text NOT NULL,
  mobile_number text DEFAULT '',
  address text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE petrol_pumps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anon users can read petrol_pumps"
  ON petrol_pumps FOR SELECT TO anon USING (true);

CREATE POLICY "Anon users can insert petrol_pumps"
  ON petrol_pumps FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Anon users can update petrol_pumps"
  ON petrol_pumps FOR UPDATE TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Anon users can delete petrol_pumps"
  ON petrol_pumps FOR DELETE TO anon USING (true);

CREATE POLICY "Authenticated users can read petrol_pumps"
  ON petrol_pumps FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert petrol_pumps"
  ON petrol_pumps FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update petrol_pumps"
  ON petrol_pumps FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can delete petrol_pumps"
  ON petrol_pumps FOR DELETE TO authenticated USING (true);
