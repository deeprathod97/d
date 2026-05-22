import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Wallet, Printer, Pencil, Trash2, X, CheckCircle } from 'lucide-react';

interface Employee {
  id: string;
  name: string;
  work_name: string;
}

interface AdvanceRecord {
  id: string;
  employee_id: string;
  employee_name: string;
  date: string;
  amount: number;
  notes: string;
}

const COMPANY_LOGO = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgYsSJBdfMbp8INQVweoz67W9awWv6rkIKJR_UQqf84nnP4z0EjOavdL5q58jJTEbmL1A-Yv2TjEjcHp6BEO0f0jodup8OKvugQMn4DJAwmJ7UodjvSBuoWKYcKHjUDy07f17ObzH6Mc7xDRBa7PqSDNsiJQ7gZ_1MH0yqjYozuqvOfzeHjxWmKGOKtOReB/s320/WhatsApp_Image_2026-03-08_at_8.07.12_PM-removebg-preview.png';

export default function EmployeeAdvance() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [records, setRecords] = useState<AdvanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [amount, setAmount] = useState(0);
  const [notes, setNotes] = useState('');
  const [filterEmployee, setFilterEmployee] = useState('');
  const [filterStartDate, setFilterStartDate] = useState(today);
  const [filterEndDate, setFilterEndDate] = useState(today);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ amount: 0, notes: '' });

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    const [empRes, advRes] = await Promise.all([
      supabase.from('employees').select('*').order('name'),
      supabase.from('employee_advances').select('*').order('date', { ascending: false }),
    ]);
    setEmployees(empRes.data || []);
    setRecords(advRes.data || []);
    setLoading(false);
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!selectedEmployee || amount <= 0) return;
    const emp = employees.find(e => e.id === selectedEmployee);
    const row = {
      employee_id: selectedEmployee,
      employee_name: emp?.name || '',
      date: selectedDate,
      amount,
      notes,
    };
    await supabase.from('employee_advances').insert(row);
    setSelectedEmployee('');
    setAmount(0);
    setNotes('');
    fetchAll();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this advance record?')) return;
    await supabase.from('employee_advances').delete().eq('id', id);
    fetchAll();
  }

  function startEdit(r: AdvanceRecord) {
    setEditingId(r.id);
    setEditForm({ amount: Number(r.amount), notes: r.notes });
  }

  async function saveEdit(r: AdvanceRecord) {
    await supabase.from('employee_advances').update({ amount: editForm.amount, notes: editForm.notes }).eq('id', r.id);
    setEditingId(null);
    fetchAll();
  }

  const filteredRecords = records.filter(r => {
    if (filterEmployee && r.employee_id !== filterEmployee) return false;
    if (r.date < filterStartDate || r.date > filterEndDate) return false;
    return true;
  });

  const totalAmount = filteredRecords.reduce((s, r) => s + Number(r.amount), 0);

  // Per-employee totals
  const employeeTotals: Record<string, number> = {};
  filteredRecords.forEach(r => {
    employeeTotals[r.employee_name] = (employeeTotals[r.employee_name] || 0) + Number(r.amount);
  });

  function handlePrint() {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    const rows = filteredRecords.map((r, i) => `
      <tr>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:center">${i + 1}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${r.date}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${r.employee_name}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:right">Rs. ${Number(r.amount).toLocaleString('en-IN')}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${r.notes || '-'}</td>
      </tr>
    `).join('');

    const summaryRows = Object.entries(employeeTotals).map(([name, total]) => `
      <tr>
        <td style="padding:6px 8px;border:1px solid #999;font-size:12px">${name}</td>
        <td style="padding:6px 8px;border:1px solid #999;font-size:12px;text-align:right">Rs. ${total.toLocaleString('en-IN')}</td>
      </tr>
    `).join('');

    printWindow.document.write(`<!DOCTYPE html><html><head><title>Employee Advance Report</title>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: Arial, sans-serif; width: 210mm; margin: 0 auto; padding: 10mm; }
      .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 10px; }
      .header img { width: 60px; height: 60px; }
      .header h1 { font-size: 20px; margin: 5px 0; }
      .header p { font-size: 11px; color: #555; }
      .report-title { text-align: center; font-size: 16px; font-weight: bold; margin: 10px 0; border: 1px solid #333; padding: 5px; }
      .date-range { text-align: center; font-size: 12px; margin-bottom: 10px; color: #555; }
      table { width: 100%; border-collapse: collapse; margin: 10px 0; }
      table th { background: #f0f0f0; border: 1px solid #333; padding: 6px 8px; font-size: 12px; text-align: left; }
      .total-row td { font-weight: bold; font-size: 13px; background: #f9f9f9; }
      .summary-section { margin-top: 15px; border-top: 2px solid #333; padding-top: 10px; }
      .summary-section h3 { font-size: 14px; margin-bottom: 8px; }
      @media print { body { margin: 0; padding: 10mm; } }
    </style></head><body>
    <div class="header">
      <img src="${COMPANY_LOGO}" alt="Logo" />
      <h1>D ROCK SAND PVT LTD</h1>
      <p>SAYLA | GST: 24NTF192Q7GM1Z</p>
    </div>
    <div class="report-title">EMPLOYEE ADVANCE REPORT</div>
    <div class="date-range">Period: ${filterStartDate} to ${filterEndDate}</div>
    <table>
      <thead><tr>
        <th style="text-align:center">#</th>
        <th>Date</th>
        <th>Employee</th>
        <th style="text-align:right">Amount</th>
        <th>Notes</th>
      </tr></thead>
      <tbody>
        ${rows}
        <tr class="total-row">
          <td colspan="3" style="padding:6px 8px;border:1px solid #333;text-align:right">TOTAL</td>
          <td style="padding:6px 8px;border:1px solid #333;text-align:right">Rs. ${totalAmount.toLocaleString('en-IN')}</td>
          <td style="padding:6px 8px;border:1px solid #333"></td>
        </tr>
      </tbody>
    </table>
    <div class="summary-section">
      <h3>Employee-wise Summary</h3>
      <table>
        <thead><tr><th>Employee</th><th style="text-align:right">Total Advance</th></tr></thead>
        <tbody>${summaryRows}</tbody>
      </table>
    </div>
    <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    printWindow.document.close();
  }

  function clearFilters() {
    setFilterStartDate(today);
    setFilterEndDate(today);
    setFilterEmployee('');
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-100 rounded-lg"><Wallet className="text-amber-700" size={24} /></div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Employee Advances</h2>
            <p className="text-sm text-slate-500">Add advances, view reports, print</p>
          </div>
        </div>
        <button onClick={handlePrint} disabled={filteredRecords.length === 0}
          className="flex items-center gap-2 px-4 py-2.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
          <Printer size={18} /> Print
        </button>
      </div>

      {/* Add Advance Form */}
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-700 mb-4">Add Advance</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Date</label>
              <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Employee</label>
              <select value={selectedEmployee} onChange={e => setSelectedEmployee(e.target.value)} required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none">
                <option value="">Select Employee</option>
                {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Amount</label>
              <input type="number" min="0" value={amount} onChange={e => setAmount(Number(e.target.value))} required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Notes</label>
              <input type="text" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none" />
            </div>
            <div className="flex items-end">
              <button type="submit" className="w-full px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-medium">Submit</button>
            </div>
          </div>
        </form>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-700">Filters</h3>
          <button onClick={clearFilters} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors">
            <X size={14} /> Clear
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Start Date</label>
            <input type="date" value={filterStartDate} onChange={e => setFilterStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">End Date</label>
            <input type="date" value={filterEndDate} onChange={e => setFilterEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Employee</label>
            <select value={filterEmployee} onChange={e => setFilterEmployee(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none">
              <option value="">All Employees</option>
              {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Advances</p>
          <p className="text-2xl font-bold text-amber-700">Rs. {totalAmount.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Records</p>
          <p className="text-2xl font-bold text-slate-800">{filteredRecords.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Period</p>
          <p className="text-lg font-bold text-slate-800">{filterStartDate} - {filterEndDate}</p>
        </div>
      </div>

      {/* Advance List */}
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-center px-3 py-3 text-xs font-semibold text-slate-600">#</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Date</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Employee</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Amount</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Notes</th>
                <th className="text-center px-3 py-3 text-xs font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8 text-slate-400">Loading...</td></tr>
              ) : filteredRecords.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8 text-slate-400">No advance records found</td></tr>
              ) : filteredRecords.map((r, i) => (
                <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-3 py-2.5 text-sm text-slate-500 text-center">{i + 1}</td>
                  <td className="px-3 py-2.5 text-sm text-slate-600">{r.date}</td>
                  <td className="px-3 py-2.5 text-sm font-medium text-slate-800">{r.employee_name}</td>
                  <td className="px-3 py-2.5 text-sm text-right">
                    {editingId === r.id ? (
                      <input type="number" min="0" value={editForm.amount} onChange={e => setEditForm({ ...editForm, amount: Number(e.target.value) })}
                        className="px-2 py-1 border border-slate-300 rounded text-sm w-24 text-right" />
                    ) : (
                      <span className="font-medium text-slate-800">Rs. {Number(r.amount).toLocaleString('en-IN')}</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-sm text-slate-600">
                    {editingId === r.id ? (
                      <input type="text" value={editForm.notes} onChange={e => setEditForm({ ...editForm, notes: e.target.value })}
                        className="px-2 py-1 border border-slate-300 rounded text-sm w-full" />
                    ) : r.notes || '-'}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center justify-center gap-1">
                      {editingId === r.id ? (
                        <>
                          <button onClick={() => saveEdit(r)} className="p-1 text-green-600 hover:bg-green-50 rounded"><CheckCircle size={14} /></button>
                          <button onClick={() => setEditingId(null)} className="p-1 text-slate-500 hover:bg-slate-100 rounded"><X size={14} /></button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => startEdit(r)} className="p-1 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={14} /></button>
                          <button onClick={() => handleDelete(r.id)} className="p-1 text-red-600 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredRecords.length > 0 && (
                <tr className="bg-slate-50 border-t-2 border-slate-300">
                  <td colSpan={3} className="px-3 py-3 text-sm font-bold text-slate-800 text-right">TOTAL</td>
                  <td className="px-3 py-3 text-sm font-bold text-amber-700 text-right">Rs. {totalAmount.toLocaleString('en-IN')}</td>
                  <td colSpan={2}></td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
