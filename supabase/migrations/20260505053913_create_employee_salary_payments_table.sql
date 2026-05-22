/*
  # Create Employee Salary Payments Table

  1. New Tables
    - `employee_salary_payments`
      - `id` (uuid, primary key)
      - `employee_id` (uuid, FK to employees)
      - `employee_name` (text, denormalized for easy queries)
      - `month` (text, salary month e.g. "2026-05")
      - `basic_salary` (numeric, employee's monthly salary)
      - `days_present` (integer, number of present days)
      - `days_absent` (integer, number of absent days)
      - `days_half_day` (integer, number of half day)
      - `total_advance_deduction` (numeric, total advances deducted)
      - `net_salary` (numeric, final payable amount after deductions)
      - `pay_amount` (numeric, actual amount paid)
      - `payment_date` (date, when payment was made)
      - `notes` (text, optional notes)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on employee_salary_payments
    - Add anon policies for all CRUD operations (matching existing app pattern)

  3. Important Notes
    - Unique constraint on (employee_id, month) to prevent duplicate salary entries
    - Indexes on employee_id and month for fast filtering
    - Net salary = (basic_salary / total_days_in_month) * days_present + (basic_salary / total_days_in_month / 2) * days_half_day - total_advance_deduction
*/

CREATE TABLE IF NOT EXISTS employee_salary_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  employee_name text NOT NULL DEFAULT '',
  month text NOT NULL DEFAULT '',
  basic_salary numeric NOT NULL DEFAULT 0,
  days_present integer NOT NULL DEFAULT 0,
  days_absent integer NOT NULL DEFAULT 0,
  days_half_day integer NOT NULL DEFAULT 0,
  total_advance_deduction numeric NOT NULL DEFAULT 0,
  net_salary numeric NOT NULL DEFAULT 0,
  pay_amount numeric NOT NULL DEFAULT 0,
  payment_date date NOT NULL DEFAULT CURRENT_DATE,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  UNIQUE(employee_id, month)
);

ALTER TABLE employee_salary_payments ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_salary_payments_employee_id ON employee_salary_payments(employee_id);
CREATE INDEX IF NOT EXISTS idx_salary_payments_month ON employee_salary_payments(month);

-- Anon policies for employee_salary_payments
CREATE POLICY "Anon users can read employee_salary_payments"
  ON employee_salary_payments FOR SELECT TO anon USING (true);
CREATE POLICY "Anon users can insert employee_salary_payments"
  ON employee_salary_payments FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Anon users can update employee_salary_payments"
  ON employee_salary_payments FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Anon users can delete employee_salary_payments"
  ON employee_salary_payments FOR DELETE TO anon USING (true);
