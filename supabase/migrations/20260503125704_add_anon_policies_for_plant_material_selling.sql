/*
  # Add anon access policies for plant_material_selling

  1. Security Changes
    - Add SELECT policy for anon role on plant_material_selling
    - Add INSERT policy for anon role on plant_material_selling
    - Add UPDATE policy for anon role on plant_material_selling
    - Add DELETE policy for anon role on plant_material_selling

  2. Important Notes
    - These policies match the existing pattern used by kapashi_bills and other tables
    - The app uses the Supabase anon key for client-side access
    - Without anon policies, the table is completely inaccessible from the frontend
*/

CREATE POLICY "Anon users can read plant_material_selling"
  ON plant_material_selling FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anon users can insert plant_material_selling"
  ON plant_material_selling FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anon users can update plant_material_selling"
  ON plant_material_selling FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anon users can delete plant_material_selling"
  ON plant_material_selling FOR DELETE
  TO anon
  USING (true);
