/*
  # Create Employee Management Tables

  1. New Tables
    - `employees`
      - `id` (uuid, primary key)
      - `name` (text, employee name)
      - `mobile_number` (text, contact number)
      - `address` (text, employee address)
      - `work_name` (text, job title / work type)
      - `salary` (numeric, monthly salary)
      - `created_at` (timestamp)

    - `employee_attendance`
      - `id` (uuid, primary key)
      - `employee_id` (uuid, FK to employees)
      - `employee_name` (text, denormalized for easy queries)
      - `date` (date, attendance date)
      - `status` (text, 'present' | 'absent' | 'half_day')
      - `notes` (text, optional notes)
      - `created_at` (timestamp)

    - `employee_advances`
      - `id` (uuid, primary key)
      - `employee_id` (uuid, FK to employees)
      - `employee_name` (text, denormalized for easy queries)
      - `date` (date, advance date)
      - `amount` (numeric, advance amount)
      - `notes` (text, optional notes)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all 3 tables
    - Add anon policies for all CRUD operations (matching existing app pattern)

  3. Important Notes
    - Unique constraint on employee_attendance (employee_id, date) to prevent duplicate entries
    - Indexes on employee_id and date for fast filtering
*/

CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  mobile_number text DEFAULT '',
  address text DEFAULT '',
  work_name text DEFAULT '',
  salary numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS employee_attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  employee_name text NOT NULL DEFAULT '',
  date date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'absent', 'half_day')),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  UNIQUE(employee_id, date)
);

CREATE TABLE IF NOT EXISTS employee_advances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  employee_name text NOT NULL DEFAULT '',
  date date NOT NULL DEFAULT CURRENT_DATE,
  amount numeric NOT NULL DEFAULT 0,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_advances ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_attendance_employee_id ON employee_attendance(employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON employee_attendance(date);
CREATE INDEX IF NOT EXISTS idx_advances_employee_id ON employee_advances(employee_id);
CREATE INDEX IF NOT EXISTS idx_advances_date ON employee_advances(date);

-- Anon policies for employees
CREATE POLICY "Anon users can read employees"
  ON employees FOR SELECT TO anon USING (true);
CREATE POLICY "Anon users can insert employees"
  ON employees FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Anon users can update employees"
  ON employees FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Anon users can delete employees"
  ON employees FOR DELETE TO anon USING (true);

-- Anon policies for employee_attendance
CREATE POLICY "Anon users can read employee_attendance"
  ON employee_attendance FOR SELECT TO anon USING (true);
CREATE POLICY "Anon users can insert employee_attendance"
  ON employee_attendance FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Anon users can update employee_attendance"
  ON employee_attendance FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Anon users can delete employee_attendance"
  ON employee_attendance FOR DELETE TO anon USING (true);

-- Anon policies for employee_advances
CREATE POLICY "Anon users can read employee_advances"
  ON employee_advances FOR SELECT TO anon USING (true);
CREATE POLICY "Anon users can insert employee_advances"
  ON employee_advances FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Anon users can update employee_advances"
  ON employee_advances FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Anon users can delete employee_advances"
  ON employee_advances FOR DELETE TO anon USING (true);
