/*
  # Add anon RLS policies for tms, concrete_grades, and rmc_bills

  1. Problem
    - The `tms`, `concrete_grades`, and `rmc_bills` tables only have policies for `authenticated` users
    - The app uses the `anon` key (no auth), so all operations fail with RLS errors

  2. Fix
    - Add separate SELECT, INSERT, UPDATE, DELETE policies for `anon` role on all three tables
    - This matches the pattern used by all other tables in the database (kapashi_bills, materials, trucks, etc.)
*/

-- tms: anon policies
CREATE POLICY "Anon users can read tms"
  ON tms FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anon users can insert tms"
  ON tms FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anon users can update tms"
  ON tms FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anon users can delete tms"
  ON tms FOR DELETE
  TO anon
  USING (true);

-- concrete_grades: anon policies
CREATE POLICY "Anon users can read concrete_grades"
  ON concrete_grades FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anon users can insert concrete_grades"
  ON concrete_grades FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anon users can update concrete_grades"
  ON concrete_grades FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anon users can delete concrete_grades"
  ON concrete_grades FOR DELETE
  TO anon
  USING (true);

-- rmc_bills: anon policies
CREATE POLICY "Anon users can read rmc_bills"
  ON rmc_bills FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anon users can insert rmc_bills"
  ON rmc_bills FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anon users can update rmc_bills"
  ON rmc_bills FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anon users can delete rmc_bills"
  ON rmc_bills FOR DELETE
  TO anon
  USING (true);
