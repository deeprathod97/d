import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { IndianRupee, Printer, Pencil, Trash2, X, CheckCircle, Calculator } from 'lucide-react';

interface Employee {
  id: string;
  name: string;
  work_name: string;
  salary: number;
}

interface SalaryPayment {
  id: string;
  employee_id: string;
  employee_name: string;
  month: string;
  basic_salary: number;
  days_present: number;
  days_absent: number;
  days_half_day: number;
  total_advance_deduction: number;
  net_salary: number;
  pay_amount: number;
  payment_date: string;
  notes: string;
}

interface AdvanceRecord {
  id: string;
  employee_id: string;
  employee_name: string;
  date: string;
  amount: number;
  notes: string;
}

interface AttendanceRecord {
  id: string;
  employee_id: string;
  employee_name: string;
  date: string;
  status: 'present' | 'absent' | 'half_day';
  notes: string;
}

const COMPANY_LOGO = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgYsSJBdfMbp8INQVweoz67W9awWv6rkIKJR_UQqf84nnP4z0EjOavdL5q58jJTEbmL1A-Yv2TjEjcHp6BEO0f0jodup8OKvugQMn4DJAwmJ7UodjvSBuoWKYcKHjUDy07f17ObzH6Mc7xDRBa7PqSDNsiJQ7gZ_1MH0yqjYozuqvOfzeHjxWmKGOKtOReB/s320/WhatsApp_Image_2026-03-08_at_8.07.12_PM-removebg-preview.png';

const MONTHS_LIST = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function getMonthLabel(month: string) {
  const [y, m] = month.split('-').map(Number);
  return `${MONTHS_LIST[m - 1]} ${y}`;
}

function getDaysInMonth(month: string) {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

export default function EmployeeSalary() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [payments, setPayments] = useState<SalaryPayment[]>([]);
  const [advances, setAdvances] = useState<AdvanceRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const today = new Date();
  const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [paymentDate, setPaymentDate] = useState(today.toISOString().split('T')[0]);
  const [payNotes, setPayNotes] = useState('');
  const [payAmount, setPayAmount] = useState(0);

  // Calculated fields
  const [calculatedData, setCalculatedData] = useState({
    basic_salary: 0,
    days_present: 0,
    days_absent: 0,
    days_half_day: 0,
    total_advance_deduction: 0,
    net_salary: 0,
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    pay_amount: 0,
    notes: '',
  });

  // Filter
  const [filterMonth, setFilterMonth] = useState(currentMonth);
  const [filterEmployee, setFilterEmployee] = useState('');

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    const [empRes, payRes, advRes, attRes] = await Promise.all([
      supabase.from('employees').select('*').order('name'),
      supabase.from('employee_salary_payments').select('*').order('month', { ascending: false }),
      supabase.from('employee_advances').select('*').order('date', { ascending: false }),
      supabase.from('employee_attendance').select('*').order('date', { ascending: false }),
    ]);
    setEmployees(empRes.data || []);
    setPayments(payRes.data || []);
    setAdvances(advRes.data || []);
    setAttendance(attRes.data || []);
    setLoading(false);
  }

  // Calculate salary when employee or month changes
  useEffect(() => {
    if (!selectedEmployee || !selectedMonth) {
      setCalculatedData({ basic_salary: 0, days_present: 0, days_absent: 0, days_half_day: 0, total_advance_deduction: 0, net_salary: 0 });
      return;
    }

    const emp = employees.find(e => e.id === selectedEmployee);
    const basicSalary = Number(emp?.salary || 0);

    // Attendance for the month
    const monthAttendance = attendance.filter(r => {
      if (r.employee_id !== selectedEmployee) return false;
      return r.date.startsWith(selectedMonth);
    });

    const daysPresent = monthAttendance.filter(r => r.status === 'present').length;
    const daysAbsent = monthAttendance.filter(r => r.status === 'absent').length;
    const daysHalfDay = monthAttendance.filter(r => r.status === 'half_day').length;

    // Advances for the month
    const monthAdvances = advances.filter(r => {
      if (r.employee_id !== selectedEmployee) return false;
      return r.date.startsWith(selectedMonth);
    });
    const totalAdvanceDeduction = monthAdvances.reduce((sum, r) => sum + Number(r.amount), 0);

    // Net salary calculation
    const totalDaysInMonth = getDaysInMonth(selectedMonth);
    const perDaySalary = totalDaysInMonth > 0 ? basicSalary / totalDaysInMonth : 0;
    const earnedSalary = (perDaySalary * daysPresent) + (perDaySalary * 0.5 * daysHalfDay);
    const netSalary = earnedSalary - totalAdvanceDeduction;

    setCalculatedData({
      basic_salary: basicSalary,
      days_present: daysPresent,
      days_absent: daysAbsent,
      days_half_day: daysHalfDay,
      total_advance_deduction: totalAdvanceDeduction,
      net_salary: Math.round(netSalary),
    });
    setPayAmount(Math.round(netSalary));
  }, [selectedEmployee, selectedMonth, employees, attendance, advances]);

  async function handlePaySubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!selectedEmployee || !selectedMonth) return;

    const emp = employees.find(e => e.id === selectedEmployee);
    const row = {
      employee_id: selectedEmployee,
      employee_name: emp?.name || '',
      month: selectedMonth,
      basic_salary: calculatedData.basic_salary,
      days_present: calculatedData.days_present,
      days_absent: calculatedData.days_absent,
      days_half_day: calculatedData.days_half_day,
      total_advance_deduction: calculatedData.total_advance_deduction,
      net_salary: calculatedData.net_salary,
      pay_amount: payAmount,
      payment_date: paymentDate,
      notes: payNotes,
    };

    await supabase.from('employee_salary_payments').upsert(row, { onConflict: 'employee_id,month' });
    setSelectedEmployee('');
    setPayNotes('');
    setPayAmount(0);
    fetchAll();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this salary payment?')) return;
    await supabase.from('employee_salary_payments').delete().eq('id', id);
    fetchAll();
  }

  function startEdit(p: SalaryPayment) {
    setEditingId(p.id);
    setEditForm({ pay_amount: Number(p.pay_amount), notes: p.notes });
  }

  async function saveEdit(p: SalaryPayment) {
    await supabase.from('employee_salary_payments').update({
      pay_amount: editForm.pay_amount,
      notes: editForm.notes,
    }).eq('id', p.id);
    setEditingId(null);
    fetchAll();
  }

  // Filtered payments
  const filteredPayments = payments.filter(p => {
    if (filterMonth && p.month !== filterMonth) return false;
    if (filterEmployee && p.employee_id !== filterEmployee) return false;
    return true;
  });

  const totalNetSalary = filteredPayments.reduce((s, p) => s + Number(p.net_salary), 0);
  const totalPayAmount = filteredPayments.reduce((s, p) => s + Number(p.pay_amount), 0);
  const totalPending = filteredPayments.reduce((s, p) => s + (Number(p.net_salary) - Number(p.pay_amount)), 0);

  // Month options (last 12 months)
  const monthOptions = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    monthOptions.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }

  // Print salary slip
  function handlePrintSlip(p: SalaryPayment) {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const totalDays = getDaysInMonth(p.month);
    const perDay = totalDays > 0 ? Number(p.basic_salary) / totalDays : 0;
    const earnedFromPresent = perDay * p.days_present;
    const earnedFromHalfDay = perDay * 0.5 * p.days_half_day;
    const totalEarned = earnedFromPresent + earnedFromHalfDay;

    printWindow.document.write(`<!DOCTYPE html><html><head><title>Salary Slip - ${p.employee_name}</title>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: Arial, sans-serif; width: 210mm; margin: 0 auto; padding: 10mm; }
      .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 10px; }
      .header img { width: 60px; height: 60px; }
      .header h1 { font-size: 20px; margin: 5px 0; }
      .header p { font-size: 11px; color: #555; }
      .report-title { text-align: center; font-size: 16px; font-weight: bold; margin: 10px 0; border: 1px solid #333; padding: 5px; }
      .info { display: flex; justify-content: space-between; margin: 10px 0; font-size: 13px; }
      table { width: 100%; border-collapse: collapse; margin: 10px 0; }
      table th, table td { border: 1px solid #333; padding: 6px 10px; font-size: 12px; }
      table th { background: #f0f0f0; text-align: left; }
      .amount { text-align: right; }
      .total-row td { font-weight: bold; background: #f9f9f9; }
      .footer { margin-top: 20px; display: flex; justify-content: space-between; font-size: 12px; }
      @media print { body { margin: 0; padding: 10mm; } }
    </style></head><body>
    <div class="header">
      <img src="${COMPANY_LOGO}" alt="Logo" />
      <h1>D ROCK SAND PVT LTD</h1>
      <p>SAYLA | GST: 24NTF192Q7GM1Z</p>
    </div>
    <div class="report-title">SALARY SLIP</div>
    <div class="info">
      <div><strong>Employee:</strong> ${p.employee_name}</div>
      <div><strong>Month:</strong> ${getMonthLabel(p.month)}</div>
      <div><strong>Payment Date:</strong> ${p.payment_date}</div>
    </div>
    <table>
      <thead><tr>
        <th>Description</th>
        <th class="amount">Amount (Rs.)</th>
      </tr></thead>
      <tbody>
        <tr><td>Basic Salary (Monthly)</td><td class="amount">${Number(p.basic_salary).toLocaleString('en-IN')}</td></tr>
        <tr><td>Days in Month</td><td class="amount">${totalDays}</td></tr>
        <tr><td>Days Present</td><td class="amount">${p.days_present}</td></tr>
        <tr><td>Days Absent</td><td class="amount">${p.days_absent}</td></tr>
        <tr><td>Half Days</td><td class="amount">${p.days_half_day}</td></tr>
        <tr><td>Per Day Salary</td><td class="amount">${perDay.toFixed(2)}</td></tr>
        <tr><td>Earned from Present Days (${p.days_present} x ${perDay.toFixed(2)})</td><td class="amount">${earnedFromPresent.toFixed(2)}</td></tr>
        <tr><td>Earned from Half Days (${p.days_half_day} x ${(perDay * 0.5).toFixed(2)})</td><td class="amount">${earnedFromHalfDay.toFixed(2)}</td></tr>
        <tr><td><strong>Total Earned Salary</strong></td><td class="amount"><strong>${totalEarned.toFixed(2)}</td></strong></tr>
        <tr><td>Less: Advance Deduction</td><td class="amount" style="color:#dc2626">- ${Number(p.total_advance_deduction).toLocaleString('en-IN')}</td></tr>
        <tr class="total-row"><td><strong>Net Salary</strong></td><td class="amount"><strong>${Number(p.net_salary).toLocaleString('en-IN')}</strong></td></tr>
        <tr class="total-row"><td><strong>Amount Paid</strong></td><td class="amount"><strong>${Number(p.pay_amount).toLocaleString('en-IN')}</strong></td></tr>
        ${Number(p.net_salary) - Number(p.pay_amount) > 0 ? `<tr><td>Pending Amount</td><td class="amount" style="color:#dc2626">${(Number(p.net_salary) - Number(p.pay_amount)).toLocaleString('en-IN')}</td></tr>` : ''}
      </tbody>
    </table>
    ${p.notes ? `<p style="font-size:12px;margin-top:8px"><strong>Notes:</strong> ${p.notes}</p>` : ''}
    <div class="footer">
      <div>Employee Signature: _________________</div>
      <div>Authorized Signature: _________________</div>
    </div>
    <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    printWindow.document.close();
  }

  // Print all salary report
  function handlePrintReport() {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const emp = filterEmployee ? employees.find(e => e.id === filterEmployee) : null;
    const empLabel = emp ? emp.name : 'All Employees';

    const rows = filteredPayments.map((p, i) => `
      <tr>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:center">${i + 1}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${p.employee_name}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:center">${getMonthLabel(p.month)}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:right">${Number(p.basic_salary).toLocaleString('en-IN')}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:center">${p.days_present}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:center">${p.days_absent}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:center">${p.days_half_day}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:right">${Number(p.total_advance_deduction).toLocaleString('en-IN')}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:right;font-weight:bold">${Number(p.net_salary).toLocaleString('en-IN')}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:right;font-weight:bold;color:#16a34a">${Number(p.pay_amount).toLocaleString('en-IN')}</td>
      </tr>
    `).join('');

    printWindow.document.write(`<!DOCTYPE html><html><head><title>Salary Report</title>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: Arial, sans-serif; width: 210mm; margin: 0 auto; padding: 10mm; }
      .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 10px; }
      .header img { width: 60px; height: 60px; }
      .header h1 { font-size: 20px; margin: 5px 0; }
      .header p { font-size: 11px; color: #555; }
      .report-title { text-align: center; font-size: 16px; font-weight: bold; margin: 10px 0; border: 1px solid #333; padding: 5px; }
      .summary { display: flex; justify-content: center; gap: 30px; margin: 10px 0; font-size: 13px; }
      .summary span { font-weight: bold; }
      table { width: 100%; border-collapse: collapse; margin: 10px 0; }
      table th { background: #f0f0f0; border: 1px solid #333; padding: 6px 8px; font-size: 11px; text-align: left; }
      .total-row td { font-weight: bold; background: #f9f9f9; }
      @media print { body { margin: 0; padding: 10mm; } }
    </style></head><body>
    <div class="header">
      <img src="${COMPANY_LOGO}" alt="Logo" />
      <h1>D ROCK SAND PVT LTD</h1>
      <p>SAYLA | GST: 24NTF192Q7GM1Z</p>
    </div>
    <div class="report-title">EMPLOYEE SALARY REPORT</div>
    <div style="text-align:center;font-size:13px;margin-bottom:8px;color:#555">
      Month: ${getMonthLabel(filterMonth)} | Employee: ${empLabel}
    </div>
    <div class="summary">
      <div>Total Net Salary: <span style="color:#333">Rs. ${totalNetSalary.toLocaleString('en-IN')}</span></div>
      <div>Total Paid: <span style="color:#16a34a">Rs. ${totalPayAmount.toLocaleString('en-IN')}</span></div>
      <div>Total Pending: <span style="color:#dc2626">Rs. ${totalPending.toLocaleString('en-IN')}</span></div>
    </div>
    <table>
      <thead><tr>
        <th style="text-align:center">#</th>
        <th>Employee</th>
        <th style="text-align:center">Month</th>
        <th style="text-align:right">Basic</th>
        <th style="text-align:center">P</th>
        <th style="text-align:center">A</th>
        <th style="text-align:center">HD</th>
        <th style="text-align:right">Adv.Ded.</th>
        <th style="text-align:right">Net</th>
        <th style="text-align:right">Paid</th>
      </tr></thead>
      <tbody>
        ${rows}
        <tr class="total-row">
          <td colspan="3" style="padding:6px 8px;border:1px solid #333;text-align:right">TOTAL</td>
          <td style="padding:6px 8px;border:1px solid #333;text-align:right">${filteredPayments.reduce((s,p) => s + Number(p.basic_salary), 0).toLocaleString('en-IN')}</td>
          <td style="padding:6px 8px;border:1px solid #333;text-align:center">${filteredPayments.reduce((s,p) => s + p.days_present, 0)}</td>
          <td style="padding:6px 8px;border:1px solid #333;text-align:center">${filteredPayments.reduce((s,p) => s + p.days_absent, 0)}</td>
          <td style="padding:6px 8px;border:1px solid #333;text-align:center">${filteredPayments.reduce((s,p) => s + p.days_half_day, 0)}</td>
          <td style="padding:6px 8px;border:1px solid #333;text-align:right">${filteredPayments.reduce((s,p) => s + Number(p.total_advance_deduction), 0).toLocaleString('en-IN')}</td>
          <td style="padding:6px 8px;border:1px solid #333;text-align:right">${totalNetSalary.toLocaleString('en-IN')}</td>
          <td style="padding:6px 8px;border:1px solid #333;text-align:right">${totalPayAmount.toLocaleString('en-IN')}</td>
        </tr>
      </tbody>
    </table>
    <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    printWindow.document.close();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-teal-100 rounded-lg"><IndianRupee className="text-teal-700" size={24} /></div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Employee Salary</h2>
            <p className="text-sm text-slate-500">Calculate, pay, and manage employee salaries</p>
          </div>
        </div>
        <button onClick={handlePrintReport} disabled={filteredPayments.length === 0}
          className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
          <Printer size={18} /> Print Report
        </button>
      </div>

      {/* Pay Salary Form */}
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Calculator size={20} className="text-teal-700" />
          <h3 className="text-lg font-semibold text-slate-700">Calculate & Pay Salary</h3>
        </div>
        <form onSubmit={handlePaySubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Select Employee</label>
              <select value={selectedEmployee} onChange={e => setSelectedEmployee(e.target.value)} required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none">
                <option value="">Select Employee</option>
                {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Month</label>
              <select value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none">
                {monthOptions.map(m => <option key={m} value={m}>{getMonthLabel(m)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Payment Date</label>
              <input type="date" value={paymentDate} onChange={e => setPaymentDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Notes</label>
              <input type="text" value={payNotes} onChange={e => setPayNotes(e.target.value)} placeholder="Optional"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" />
            </div>
          </div>

          {/* Calculation Breakdown */}
          {selectedEmployee && (
            <div className="bg-slate-50 rounded-lg border border-slate-200 p-4 space-y-3">
              <h4 className="text-sm font-bold text-slate-700">Salary Calculation - {getMonthLabel(selectedMonth)}</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-white rounded-lg border border-slate-200 p-3">
                  <p className="text-xs text-slate-500">Basic Salary</p>
                  <p className="text-lg font-bold text-slate-800">Rs. {calculatedData.basic_salary.toLocaleString('en-IN')}</p>
                </div>
                <div className="bg-white rounded-lg border border-green-200 p-3">
                  <p className="text-xs text-green-600">Days Present</p>
                  <p className="text-lg font-bold text-green-700">{calculatedData.days_present}</p>
                </div>
                <div className="bg-white rounded-lg border border-red-200 p-3">
                  <p className="text-xs text-red-600">Days Absent</p>
                  <p className="text-lg font-bold text-red-700">{calculatedData.days_absent}</p>
                </div>
                <div className="bg-white rounded-lg border border-blue-200 p-3">
                  <p className="text-xs text-blue-600">Half Days</p>
                  <p className="text-lg font-bold text-blue-700">{calculatedData.days_half_day}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-white rounded-lg border border-amber-200 p-3">
                  <p className="text-xs text-amber-600">Advance Deduction</p>
                  <p className="text-lg font-bold text-amber-700">Rs. {calculatedData.total_advance_deduction.toLocaleString('en-IN')}</p>
                </div>
                <div className="bg-white rounded-lg border border-teal-200 p-3">
                  <p className="text-xs text-teal-600">Net Salary (Payable)</p>
                  <p className="text-lg font-bold text-teal-700">Rs. {calculatedData.net_salary.toLocaleString('en-IN')}</p>
                </div>
                <div className="bg-white rounded-lg border border-green-200 p-3">
                  <label className="text-xs text-green-600 font-medium block mb-1">Pay Amount</label>
                  <input type="number" min="0" value={payAmount} onChange={e => setPayAmount(Number(e.target.value))}
                    className="w-full px-2 py-1.5 border border-green-300 rounded-lg text-lg font-bold text-green-700 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none" />
                </div>
                <div className="flex items-end">
                  <button type="submit"
                    className="w-full px-4 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium shadow-sm">
                    Pay Rs. {payAmount.toLocaleString('en-IN')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-700">Filter Salary Records</h3>
          <button onClick={() => { setFilterMonth(currentMonth); setFilterEmployee(''); }}
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors">
            <X size={14} /> Reset
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Month</label>
            <select value={filterMonth} onChange={e => setFilterMonth(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none">
              {monthOptions.map(m => <option key={m} value={m}>{getMonthLabel(m)}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Employee</label>
            <select value={filterEmployee} onChange={e => setFilterEmployee(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none">
              <option value="">All Employees</option>
              {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Dashboard Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-teal-200 p-4">
          <div className="flex items-center gap-2 mb-1"><IndianRupee size={16} className="text-teal-600" /><p className="text-sm text-teal-600 font-medium">Total Net Salary</p></div>
          <p className="text-2xl font-bold text-teal-700">Rs. {totalNetSalary.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-green-200 p-4">
          <div className="flex items-center gap-2 mb-1"><CheckCircle size={16} className="text-green-600" /><p className="text-sm text-green-600 font-medium">Total Paid</p></div>
          <p className="text-2xl font-bold text-green-700">Rs. {totalPayAmount.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-red-200 p-4">
          <div className="flex items-center gap-2 mb-1"><IndianRupee size={16} className="text-red-600" /><p className="text-sm text-red-600 font-medium">Total Pending</p></div>
          <p className="text-2xl font-bold text-red-700">Rs. {totalPending.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Salary Payments List */}
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="font-semibold text-slate-700">Salary Payments - {getMonthLabel(filterMonth)}</h3>
          <span className="text-sm text-slate-500">{filteredPayments.length} records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-center px-2 py-3 text-xs font-semibold text-slate-600">#</th>
                <th className="text-left px-2 py-3 text-xs font-semibold text-slate-600">Employee</th>
                <th className="text-center px-2 py-3 text-xs font-semibold text-slate-600">Month</th>
                <th className="text-right px-2 py-3 text-xs font-semibold text-slate-600">Basic</th>
                <th className="text-center px-2 py-3 text-xs font-semibold text-slate-600">P</th>
                <th className="text-center px-2 py-3 text-xs font-semibold text-slate-600">A</th>
                <th className="text-center px-2 py-3 text-xs font-semibold text-slate-600">HD</th>
                <th className="text-right px-2 py-3 text-xs font-semibold text-slate-600">Adv.Ded.</th>
                <th className="text-right px-2 py-3 text-xs font-semibold text-slate-600">Net</th>
                <th className="text-right px-2 py-3 text-xs font-semibold text-slate-600">Paid</th>
                <th className="text-right px-2 py-3 text-xs font-semibold text-slate-600">Pending</th>
                <th className="text-center px-2 py-3 text-xs font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={12} className="text-center py-8 text-slate-400">Loading...</td></tr>
              ) : filteredPayments.length === 0 ? (
                <tr><td colSpan={12} className="text-center py-8 text-slate-400">No salary payments found</td></tr>
              ) : filteredPayments.map((p, i) => {
                const pending = Number(p.net_salary) - Number(p.pay_amount);
                return (
                  <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="px-2 py-2.5 text-sm text-slate-500 text-center">{i + 1}</td>
                    <td className="px-2 py-2.5 text-sm font-medium text-slate-800">{p.employee_name}</td>
                    <td className="px-2 py-2.5 text-sm text-slate-600 text-center">{getMonthLabel(p.month)}</td>
                    <td className="px-2 py-2.5 text-sm text-slate-700 text-right">Rs. {Number(p.basic_salary).toLocaleString('en-IN')}</td>
                    <td className="px-2 py-2.5 text-sm text-green-700 text-center font-medium">{p.days_present}</td>
                    <td className="px-2 py-2.5 text-sm text-red-700 text-center font-medium">{p.days_absent}</td>
                    <td className="px-2 py-2.5 text-sm text-blue-700 text-center font-medium">{p.days_half_day}</td>
                    <td className="px-2 py-2.5 text-sm text-amber-700 text-right">Rs. {Number(p.total_advance_deduction).toLocaleString('en-IN')}</td>
                    <td className="px-2 py-2.5 text-sm font-bold text-teal-700 text-right">Rs. {Number(p.net_salary).toLocaleString('en-IN')}</td>
                    <td className="px-2 py-2.5 text-sm text-right">
                      {editingId === p.id ? (
                        <input type="number" min="0" value={editForm.pay_amount}
                          onChange={e => setEditForm({ ...editForm, pay_amount: Number(e.target.value) })}
                          className="px-2 py-1 border border-slate-300 rounded text-sm w-24 text-right" />
                      ) : (
                        <span className="font-medium text-green-700">Rs. {Number(p.pay_amount).toLocaleString('en-IN')}</span>
                      )}
                    </td>
                    <td className="px-2 py-2.5 text-sm text-right">
                      <span className={`font-medium ${pending > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        Rs. {pending.toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td className="px-2 py-2.5">
                      <div className="flex items-center justify-center gap-1">
                        {editingId === p.id ? (
                          <>
                            <button onClick={() => saveEdit(p)} className="p-1 text-green-600 hover:bg-green-50 rounded" title="Save"><CheckCircle size={14} /></button>
                            <button onClick={() => setEditingId(null)} className="p-1 text-slate-500 hover:bg-slate-100 rounded" title="Cancel"><X size={14} /></button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => handlePrintSlip(p)} className="p-1 text-teal-600 hover:bg-teal-50 rounded" title="Print Slip"><Printer size={14} /></button>
                            <button onClick={() => startEdit(p)} className="p-1 text-blue-600 hover:bg-blue-50 rounded" title="Edit Pay Amount"><Pencil size={14} /></button>
                            <button onClick={() => handleDelete(p.id)} className="p-1 text-red-600 hover:bg-red-50 rounded" title="Delete"><Trash2 size={14} /></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredPayments.length > 0 && (
                <tr className="bg-slate-50 border-t-2 border-slate-300">
                  <td colSpan={3} className="px-2 py-3 text-sm font-bold text-slate-800 text-right">TOTAL</td>
                  <td className="px-2 py-3 text-sm font-bold text-slate-700 text-right">Rs. {filteredPayments.reduce((s,p) => s + Number(p.basic_salary), 0).toLocaleString('en-IN')}</td>
                  <td className="px-2 py-3 text-sm font-bold text-green-700 text-center">{filteredPayments.reduce((s,p) => s + p.days_present, 0)}</td>
                  <td className="px-2 py-3 text-sm font-bold text-red-700 text-center">{filteredPayments.reduce((s,p) => s + p.days_absent, 0)}</td>
                  <td className="px-2 py-3 text-sm font-bold text-blue-700 text-center">{filteredPayments.reduce((s,p) => s + p.days_half_day, 0)}</td>
                  <td className="px-2 py-3 text-sm font-bold text-amber-700 text-right">Rs. {filteredPayments.reduce((s,p) => s + Number(p.total_advance_deduction), 0).toLocaleString('en-IN')}</td>
                  <td className="px-2 py-3 text-sm font-bold text-teal-700 text-right">Rs. {totalNetSalary.toLocaleString('en-IN')}</td>
                  <td className="px-2 py-3 text-sm font-bold text-green-700 text-right">Rs. {totalPayAmount.toLocaleString('en-IN')}</td>
                  <td className="px-2 py-3 text-sm font-bold text-red-600 text-right">Rs. {totalPending.toLocaleString('en-IN')}</td>
                  <td></td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
