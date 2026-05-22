/*
  # Add location column to carting_bills

  1. Modified Tables
    - `carting_bills`
      - Added `location` (text) column to store the carting location

  2. Security
    - No changes to RLS policies
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'carting_bills' AND column_name = 'location'
  ) THEN
    ALTER TABLE carting_bills ADD COLUMN location text DEFAULT '';
  END IF;
END $$;
