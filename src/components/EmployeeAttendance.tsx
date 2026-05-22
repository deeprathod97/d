import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Calendar, Printer, Pencil, Trash2, X, CheckCircle, XCircle, Clock, Users } from 'lucide-react';

interface Employee {
  id: string;
  name: string;
  work_name: string;
  salary: number;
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

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

type Status = 'present' | 'absent' | 'half_day';

export default function EmployeeAttendance() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<Status>('present');
  const [notes, setNotes] = useState('');
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calEmployee, setCalEmployee] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ status: 'present' as Status, notes: '' });

  // Bulk attendance state
  const [bulkStatus, setBulkStatus] = useState<Status>('present');
  const [bulkNotes, setBulkNotes] = useState('');
  const [bulkSelection, setBulkSelection] = useState<Record<string, boolean>>({});
  const [bulkSaving, setBulkSaving] = useState(false);

  // Date range filter
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [filterEmployee, setFilterEmployee] = useState('');

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    const [empRes, attRes] = await Promise.all([
      supabase.from('employees').select('*').order('name'),
      supabase.from('employee_attendance').select('*').order('date', { ascending: false }),
    ]);
    setEmployees(empRes.data || []);
    setRecords(attRes.data || []);
    setLoading(false);
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!selectedEmployee) return;
    const emp = employees.find(e => e.id === selectedEmployee);
    const row = {
      employee_id: selectedEmployee,
      employee_name: emp?.name || '',
      date: selectedDate,
      status: selectedStatus,
      notes,
    };
    await supabase.from('employee_attendance').upsert(row, { onConflict: 'employee_id,date' });
    setSelectedEmployee('');
    setSelectedStatus('present');
    setNotes('');
    fetchAll();
  }

  async function handleBulkSubmit() {
    const selectedIds = Object.keys(bulkSelection).filter(id => bulkSelection[id]);
    if (selectedIds.length === 0) return;
    setBulkSaving(true);
    const rows = selectedIds.map(id => {
      const emp = employees.find(e => e.id === id);
      return {
        employee_id: id,
        employee_name: emp?.name || '',
        date: selectedDate,
        status: bulkStatus,
        notes: bulkNotes,
      };
    });
    await supabase.from('employee_attendance').upsert(rows, { onConflict: 'employee_id,date' });
    setBulkSelection({});
    setBulkNotes('');
    setBulkSaving(false);
    fetchAll();
  }

  function toggleBulkSelect(id: string) {
    setBulkSelection(prev => ({ ...prev, [id]: !prev[id] }));
  }

  function selectAllBulk() {
    const all: Record<string, boolean> = {};
    employees.forEach(e => { all[e.id] = true; });
    setBulkSelection(all);
  }

  function deselectAllBulk() {
    setBulkSelection({});
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this attendance record?')) return;
    await supabase.from('employee_attendance').delete().eq('id', id);
    fetchAll();
  }

  function startEdit(r: AttendanceRecord) {
    setEditingId(r.id);
    setEditForm({ status: r.status, notes: r.notes });
  }

  async function saveEdit(r: AttendanceRecord) {
    await supabase.from('employee_attendance').update({ status: editForm.status, notes: editForm.notes }).eq('id', r.id);
    setEditingId(null);
    fetchAll();
  }

  function getDaysInMonth(m: number, y: number) { return new Date(y, m + 1, 0).getDate(); }
  function getFirstDayOfMonth(m: number, y: number) { return new Date(y, m, 1).getDay(); }

  // Filtered records for date range
  const filteredRecords = records.filter(r => {
    if (startDate && r.date < startDate) return false;
    if (endDate && r.date > endDate) return false;
    if (filterEmployee && r.employee_id !== filterEmployee) return false;
    return true;
  });

  const filteredTotalPresent = filteredRecords.filter(r => r.status === 'present').length;
  const filteredTotalAbsent = filteredRecords.filter(r => r.status === 'absent').length;
  const filteredTotalHalfDay = filteredRecords.filter(r => r.status === 'half_day').length;

  // Calendar records
  const calRecords = records.filter(r => {
    if (calEmployee && r.employee_id !== calEmployee) return false;
    const d = new Date(r.date);
    return d.getMonth() === calMonth && d.getFullYear() === calYear;
  });

  const attendanceMap: Record<string, AttendanceRecord> = {};
  calRecords.forEach(r => { attendanceMap[r.date] = r; });

  const daysInMonth = getDaysInMonth(calMonth, calYear);
  const firstDay = getFirstDayOfMonth(calMonth, calYear);

  const totalPresent = calRecords.filter(r => r.status === 'present').length;
  const totalAbsent = calRecords.filter(r => r.status === 'absent').length;
  const totalHalfDay = calRecords.filter(r => r.status === 'half_day').length;

  const dateRecords = records.filter(r => r.date === selectedDate);

  const markedEmployeeIds = new Set(dateRecords.map(r => r.employee_id));
  const unmarkedEmployees = employees.filter(e => !markedEmployeeIds.has(e.id));

  const selectedBulkCount = Object.values(bulkSelection).filter(Boolean).length;

  // Print bulk attendance for selected date
  function handleBulkPrint() {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const presentCount = dateRecords.filter(r => r.status === 'present').length;
    const absentCount = dateRecords.filter(r => r.status === 'absent').length;
    const halfDayCount = dateRecords.filter(r => r.status === 'half_day').length;

    const rows = dateRecords.map((r, i) => `
      <tr>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:center">${i + 1}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${r.employee_name}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:center">
          <span style="color:${r.status === 'present' ? '#16a34a' : r.status === 'absent' ? '#dc2626' : '#2563eb'};font-weight:bold;text-transform:uppercase">${r.status === 'half_day' ? 'HALF DAY' : r.status}</span>
        </td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${r.notes || '-'}</td>
      </tr>
    `).join('');

    printWindow.document.write(`<!DOCTYPE html><html><head><title>All Employees Attendance - ${selectedDate}</title>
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
      table th { background: #f0f0f0; border: 1px solid #333; padding: 6px 8px; font-size: 12px; text-align: left; }
      @media print { body { margin: 0; padding: 10mm; } }
    </style></head><body>
    <div class="header">
      <img src="${COMPANY_LOGO}" alt="Logo" />
      <h1>D ROCK SAND PVT LTD</h1>
      <p>SAYLA | GST: 24NTF192Q7GM1Z</p>
    </div>
    <div class="report-title">ALL EMPLOYEES ATTENDANCE</div>
    <div style="text-align:center;font-size:13px;margin-bottom:8px;color:#555">Date: ${selectedDate}</div>
    <div class="summary">
      <div>Present: <span style="color:#16a34a">${presentCount}</span></div>
      <div>Absent: <span style="color:#dc2626">${absentCount}</span></div>
      <div>Half Day: <span style="color:#2563eb">${halfDayCount}</span></div>
    </div>
    <table>
      <thead><tr>
        <th style="text-align:center">#</th>
        <th>Employee</th>
        <th style="text-align:center">Status</th>
        <th>Notes</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    printWindow.document.close();
  }

  // Print attendance calendar for date range
  function handleDateRangeCalendarPrint() {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const emp = filterEmployee ? employees.find(e => e.id === filterEmployee) : null;
    const empLabel = emp ? emp.name : 'All Employees';

    // Build a day-by-day calendar for the date range
    const start = new Date(startDate + 'T00:00:00');
    const end = new Date(endDate + 'T00:00:00');
    const dayRecords: Record<string, AttendanceRecord[]> = {};
    filteredRecords.forEach(r => {
      if (!dayRecords[r.date]) dayRecords[r.date] = [];
      dayRecords[r.date].push(r);
    });

    let calendarHtml = '';
    let idx = 0;
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      idx++;
      const dateStr = d.toISOString().split('T')[0];
      const dayRecs = dayRecords[dateStr] || [];
      const dayOfWeek = d.getDay();
      const dayName = DAYS[dayOfWeek];
      const presentCount = dayRecs.filter(r => r.status === 'present').length;
      const absentCount = dayRecs.filter(r => r.status === 'absent').length;
      const halfDayCount = dayRecs.filter(r => r.status === 'half_day').length;

      let statusLabel = '-';
      let statusColor = '#999';
      if (filterEmployee && dayRecs.length > 0) {
        const rec = dayRecs[0];
        statusLabel = rec.status === 'half_day' ? 'HALF DAY' : rec.status.toUpperCase();
        statusColor = rec.status === 'present' ? '#16a34a' : rec.status === 'absent' ? '#dc2626' : '#2563eb';
      } else if (!filterEmployee && dayRecs.length > 0) {
        statusLabel = `P:${presentCount} A:${absentCount} H:${halfDayCount}`;
        statusColor = '#333';
      }

      calendarHtml += `
        <tr>
          <td style="padding:5px 8px;border:1px solid #333;font-size:11px;text-align:center">${idx}</td>
          <td style="padding:5px 8px;border:1px solid #333;font-size:11px;text-align:center">${dateStr}</td>
          <td style="padding:5px 8px;border:1px solid #333;font-size:11px;text-align:center">${dayName}</td>
          <td style="padding:5px 8px;border:1px solid #333;font-size:11px;text-align:center;font-weight:bold;color:${statusColor}">${statusLabel}</td>
        </tr>`;
    }

    printWindow.document.write(`<!DOCTYPE html><html><head><title>Attendance Calendar - ${startDate} to ${endDate}</title>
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
      table th { background: #f0f0f0; border: 1px solid #333; padding: 6px 8px; font-size: 12px; text-align: left; }
      @media print { body { margin: 0; padding: 10mm; } }
    </style></head><body>
    <div class="header">
      <img src="${COMPANY_LOGO}" alt="Logo" />
      <h1>D ROCK SAND PVT LTD</h1>
      <p>SAYLA| GST: 24NTF192Q7GM1Z</p>
    </div>
    <div class="report-title">ATTENDANCE CALENDAR</div>
    <div style="text-align:center;font-size:13px;margin-bottom:8px;color:#555">
      Period: ${startDate} to ${endDate} | Employee: ${empLabel}
    </div>
    <div class="summary">
      <div>Present: <span style="color:#16a34a">${filteredTotalPresent}</span></div>
      <div>Absent: <span style="color:#dc2626">${filteredTotalAbsent}</span></div>
      <div>Half Day: <span style="color:#2563eb">${filteredTotalHalfDay}</span></div>
    </div>
    <table>
      <thead><tr>
        <th style="text-align:center">#</th>
        <th style="text-align:center">Date</th>
        <th style="text-align:center">Day</th>
        <th style="text-align:center">Status</th>
      </tr></thead>
      <tbody>${calendarHtml}</tbody>
    </table>
    <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    printWindow.document.close();
  }

  // Print attendance report for date range
  function handlePrint() {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const emp = filterEmployee ? employees.find(e => e.id === filterEmployee) : null;
    const empLabel = emp ? emp.name : 'All Employees';

    const rows = filteredRecords.map((r, i) => `
      <tr>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:center">${i + 1}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${r.date}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${r.employee_name}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:center">
          <span style="color:${r.status === 'present' ? '#16a34a' : r.status === 'absent' ? '#dc2626' : '#2563eb'};font-weight:bold;text-transform:uppercase">${r.status === 'half_day' ? 'HALF DAY' : r.status}</span>
        </td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${r.notes || '-'}</td>
      </tr>
    `).join('');

    printWindow.document.write(`<!DOCTYPE html><html><head><title>Attendance Report</title>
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
      table th { background: #f0f0f0; border: 1px solid #333; padding: 6px 8px; font-size: 12px; text-align: left; }
      @media print { body { margin: 0; padding: 10mm; } }
    </style></head><body>
    <div class="header">
      <img src="${COMPANY_LOGO}" alt="Logo" />
      <h1>D ROCK SAND PVT LTD</h1>
      <p>SAYAL | GST: 24NTF192Q7GM1Z</p>
    </div>
    <div class="report-title">EMPLOYEE ATTENDANCE REPORT</div>
    <div style="text-align:center;font-size:13px;margin-bottom:8px;color:#555">
      Period: ${startDate} to ${endDate} | Employee: ${empLabel}
    </div>
    <div class="summary">
      <div>Present: <span style="color:#16a34a">${filteredTotalPresent}</span></div>
      <div>Absent: <span style="color:#dc2626">${filteredTotalAbsent}</span></div>
      <div>Half Day: <span style="color:#2563eb">${filteredTotalHalfDay}</span></div>
    </div>
    <table>
      <thead><tr>
        <th style="text-align:center">#</th>
        <th>Date</th>
        <th>Employee</th>
        <th style="text-align:center">Status</th>
        <th>Notes</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    printWindow.document.close();
  }

  // Print attendance calendar
  function handleCalendarPrint() {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const emp = calEmployee ? employees.find(e => e.id === calEmployee) : null;
    const empLabel = emp ? emp.name : 'All Employees';
    const monthLabel = `${MONTHS[calMonth]} ${calYear}`;

    let calendarHtml = '';
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const rec = attendanceMap[dateStr];
      const dayOfWeek = new Date(calYear, calMonth, day).getDay();
      const dayName = DAYS[dayOfWeek];
      const statusLabel = rec ? (rec.status === 'half_day' ? 'HALF DAY' : rec.status.toUpperCase()) : '-';
      const statusColor = rec ? (rec.status === 'present' ? '#16a34a' : rec.status === 'absent' ? '#dc2626' : '#2563eb') : '#999';

      calendarHtml += `
        <tr>
          <td style="padding:5px 8px;border:1px solid #333;font-size:11px;text-align:center">${day}</td>
          <td style="padding:5px 8px;border:1px solid #333;font-size:11px;text-align:center">${dayName}</td>
          <td style="padding:5px 8px;border:1px solid #333;font-size:11px;text-align:center;font-weight:bold;color:${statusColor}">${statusLabel}</td>
          <td style="padding:5px 8px;border:1px solid #333;font-size:11px">${rec?.notes || '-'}</td>
        </tr>`;
    }

    printWindow.document.write(`<!DOCTYPE html><html><head><title>Attendance Calendar - ${monthLabel}</title>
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
      table th { background: #f0f0f0; border: 1px solid #333; padding: 6px 8px; font-size: 12px; text-align: left; }
      @media print { body { margin: 0; padding: 10mm; } }
    </style></head><body>
    <div class="header">
      <img src="${COMPANY_LOGO}" alt="Logo" />
      <h1>D ROCK SAND PVT LTD</h1>
      <p>SAYAL | GST: 24NTF192Q7GM1Z</p>
    </div>
    <div class="report-title">ATTENDANCE CALENDAR</div>
    <div style="text-align:center;font-size:13px;margin-bottom:8px;color:#555">
      Month: ${monthLabel} | Employee: ${empLabel}
    </div>
    <div class="summary">
      <div>Present: <span style="color:#16a34a">${totalPresent}</span></div>
      <div>Absent: <span style="color:#dc2626">${totalAbsent}</span></div>
      <div>Half Day: <span style="color:#2563eb">${totalHalfDay}</span></div>
    </div>
    <table>
      <thead><tr>
        <th style="text-align:center">Day</th>
        <th style="text-align:center">Day Name</th>
        <th style="text-align:center">Status</th>
        <th>Notes</th>
      </tr></thead>
      <tbody>${calendarHtml}</tbody>
    </table>
    <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    printWindow.document.close();
  }

  function prevMonth() {
    if (calMonth === 0) { setCalMonth(11); setCalYear(calYear - 1); }
    else setCalMonth(calMonth - 1);
  }
  function nextMonth() {
    if (calMonth === 11) { setCalMonth(0); setCalYear(calYear + 1); }
    else setCalMonth(calMonth + 1);
  }

  const statusColor = (s: string) => s === 'present' ? 'bg-green-500' : s === 'absent' ? 'bg-red-500' : 'bg-blue-500';
  const statusBorder = (s: string) => s === 'present' ? 'border-green-400' : s === 'absent' ? 'border-red-400' : 'border-blue-400';
  const statusText = (s: string) => s === 'present' ? 'text-green-700' : s === 'absent' ? 'text-red-700' : 'text-blue-700';
  const statusBg = (s: string) => s === 'present' ? 'bg-green-50' : s === 'absent' ? 'bg-red-50' : 'bg-blue-50';
  const statusBtn = (s: string, active: boolean) =>
    s === 'present' ? (active ? 'bg-green-600 text-white border-green-600' : 'bg-green-50 text-green-700 border-green-300 hover:bg-green-100') :
    s === 'absent' ? (active ? 'bg-red-600 text-white border-red-600' : 'bg-red-50 text-red-700 border-red-300 hover:bg-red-100') :
    (active ? 'bg-blue-600 text-white border-blue-600' : 'bg-blue-50 text-blue-700 border-blue-300 hover:bg-blue-100');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-100 rounded-lg"><Calendar className="text-emerald-700" size={24} /></div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Employee Attendance</h2>
            <p className="text-sm text-slate-500">Mark attendance, view calendar, print reports</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-700">Filter by Date Range & Employee</h3>
          <div className="flex items-center gap-2">
            <button onClick={handleDateRangeCalendarPrint} disabled={filteredRecords.length === 0}
              className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed">
              <Calendar size={16} /> Calendar Print
            </button>
            <button onClick={handlePrint} disabled={filteredRecords.length === 0}
              className="flex items-center gap-2 px-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed">
              <Printer size={16} /> Print
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Start Date</label>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">End Date</label>
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Select Employee</label>
            <select value={filterEmployee} onChange={e => setFilterEmployee(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none">
              <option value="">All Employees</option>
              {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <button onClick={() => { setStartDate(todayStr); setEndDate(todayStr); setFilterEmployee(''); }}
              className="w-full px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium">Reset</button>
          </div>
        </div>
      </div>

      {/* Summary Cards for Date Range - with selected employee name */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-green-200 p-4">
          <div className="flex items-center gap-2 mb-1"><CheckCircle size={16} className="text-green-600" /><p className="text-sm text-green-600 font-medium">Total Present {filterEmployee && <span className="text-slate-500">- {employees.find(e => e.id === filterEmployee)?.name}</span>}</p></div>
          <p className="text-2xl font-bold text-green-700">{filteredTotalPresent}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-red-200 p-4">
          <div className="flex items-center gap-2 mb-1"><XCircle size={16} className="text-red-600" /><p className="text-sm text-red-600 font-medium">Total Absent {filterEmployee && <span className="text-slate-500">- {employees.find(e => e.id === filterEmployee)?.name}</span>}</p></div>
          <p className="text-2xl font-bold text-red-700">{filteredTotalAbsent}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-blue-200 p-4">
          <div className="flex items-center gap-2 mb-1"><Clock size={16} className="text-blue-600" /><p className="text-sm text-blue-600 font-medium">Total Half Day {filterEmployee && <span className="text-slate-500">- {employees.find(e => e.id === filterEmployee)?.name}</span>}</p></div>
          <p className="text-2xl font-bold text-blue-700">{filteredTotalHalfDay}</p>
        </div>
      </div>

      {/* Single Employee Attendance */}
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-700 mb-4">Mark Attendance - Single Employee</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Date</label>
              <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Employee</label>
              <select value={selectedEmployee} onChange={e => setSelectedEmployee(e.target.value)} required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none">
                <option value="">Select Employee</option>
                {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Status</label>
              <select value={selectedStatus} onChange={e => setSelectedStatus(e.target.value as Status)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none">
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="half_day">Half Day</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Notes</label>
              <input type="text" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
            </div>
            <div className="flex items-end">
              <button type="submit" className="w-full px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium">Submit</button>
            </div>
          </div>
        </form>
      </div>

      {/* Bulk Attendance - All Employees */}
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users size={20} className="text-emerald-700" />
            <h3 className="text-lg font-semibold text-slate-700">Mark All Employees Attendance</h3>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500">Date: {selectedDate}</span>
            <button onClick={handleBulkPrint} disabled={dateRecords.length === 0}
              className="flex items-center gap-2 px-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed">
              <Printer size={16} /> Print
            </button>
          </div>
        </div>

        {unmarkedEmployees.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-sm">All employees already marked for {selectedDate}</div>
        ) : (
          <>
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-600 mb-2">Select Status for All</label>
              <div className="flex gap-2">
                {(['present', 'absent', 'half_day'] as Status[]).map(s => (
                  <button key={s} type="button" onClick={() => setBulkStatus(s)}
                    className={`px-4 py-2 rounded-lg text-sm font-bold border-2 transition-all ${statusBtn(s, bulkStatus === s)}`}>
                    {s === 'present' && <><CheckCircle size={14} className="inline mr-1.5" />Present</>}
                    {s === 'absent' && <><XCircle size={14} className="inline mr-1.5" />Absent</>}
                    {s === 'half_day' && <><Clock size={14} className="inline mr-1.5" />Half Day</>}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-600 mb-1">Notes (applies to all selected)</label>
              <input type="text" value={bulkNotes} onChange={e => setBulkNotes(e.target.value)} placeholder="Optional"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
            </div>

            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-slate-600">Select Employees</label>
                <div className="flex gap-2">
                  <button type="button" onClick={selectAllBulk} className="text-xs text-emerald-600 hover:text-emerald-800 font-medium">Select All</button>
                  <span className="text-slate-300">|</span>
                  <button type="button" onClick={deselectAllBulk} className="text-xs text-slate-500 hover:text-slate-700 font-medium">Deselect All</button>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-64 overflow-y-auto p-3 border border-slate-200 rounded-lg bg-slate-50">
                {unmarkedEmployees.map(e => (
                  <label key={e.id} className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all border
                    ${bulkSelection[e.id] ? 'bg-emerald-50 border-emerald-300 shadow-sm' : 'bg-white border-slate-200 hover:border-slate-300'}`}>
                    <input type="checkbox" checked={!!bulkSelection[e.id]} onChange={() => toggleBulkSelect(e.id)}
                      className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500" />
                    <span className="text-sm font-medium text-slate-700 truncate">{e.name}</span>
                    {e.work_name && <span className="text-[10px] text-slate-400 truncate ml-auto">{e.work_name}</span>}
                  </label>
                ))}
              </div>
              {selectedBulkCount > 0 && (
                <p className="text-xs text-emerald-600 mt-1.5 font-medium">{selectedBulkCount} employee(s) selected</p>
              )}
            </div>

            <button onClick={handleBulkSubmit} disabled={selectedBulkCount === 0 || bulkSaving}
              className="w-full py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {bulkSaving ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /><span>Saving...</span></>
              ) : (
                <><CheckCircle size={18} /><span>Mark {selectedBulkCount > 0 ? selectedBulkCount : ''} Employee(s) as {bulkStatus === 'half_day' ? 'HALF DAY' : bulkStatus.toUpperCase()}</span></>
              )}
            </button>
          </>
        )}
      </div>

      {/* Calendar */}
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-700">Attendance Calendar</h3>
          <div className="flex items-center gap-3">
            <select value={calEmployee} onChange={e => setCalEmployee(e.target.value)}
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none">
              <option value="">All Employees</option>
              {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
            <button onClick={handleCalendarPrint} disabled={calRecords.length === 0}
              className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed">
              <Printer size={16} /> Print
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <button onClick={prevMonth} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium transition-colors">&lt; Prev</button>
          <h4 className="text-base font-bold text-slate-800">{MONTHS[calMonth]} {calYear}</h4>
          <button onClick={nextMonth} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium transition-colors">Next &gt;</button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {DAYS.map(d => <div key={d} className="text-center text-xs font-semibold text-slate-500 py-1">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const rec = attendanceMap[dateStr];
            const isToday = dateStr === todayStr;
            return (
              <div key={day}
                className={`relative min-h-[48px] rounded-lg border text-center p-1 text-sm transition-all
                  ${isToday ? 'ring-2 ring-emerald-400' : ''}
                  ${rec ? `${statusBg(rec.status)} ${statusBorder(rec.status)} border-2` : 'border-slate-200 bg-slate-50'}`}
              >
                <span className={`font-semibold ${rec ? statusText(rec.status) : 'text-slate-600'}`}>{day}</span>
                {rec && <div className={`mt-0.5 mx-auto w-3 h-3 rounded-full ${statusColor(rec.status)}`} />}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-6 mt-4 text-sm">
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-green-500" /><span className="text-slate-600">Present</span></div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-500" /><span className="text-slate-600">Absent</span></div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500" /><span className="text-slate-600">Half Day</span></div>
        </div>
      </div>

      {/* Filtered Attendance List */}
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="font-semibold text-slate-700">
            Attendance Records ({startDate} to {endDate})
          </h3>
          <span className="text-sm text-slate-500">{filteredRecords.length} records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-center px-3 py-3 text-xs font-semibold text-slate-600">#</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Date</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Employee</th>
                <th className="text-center px-3 py-3 text-xs font-semibold text-slate-600">Status</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Notes</th>
                <th className="text-center px-3 py-3 text-xs font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8 text-slate-400">Loading...</td></tr>
              ) : filteredRecords.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8 text-slate-400">No attendance records for this period</td></tr>
              ) : filteredRecords.map((r, i) => (
                <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-3 py-2.5 text-sm text-slate-500 text-center">{i + 1}</td>
                  <td className="px-3 py-2.5 text-sm text-slate-600">{r.date}</td>
                  <td className="px-3 py-2.5 text-sm font-medium text-slate-800">{r.employee_name}</td>
                  <td className="px-3 py-2.5 text-center">
                    {editingId === r.id ? (
                      <select value={editForm.status} onChange={e => setEditForm({ ...editForm, status: e.target.value as Status })}
                        className="px-2 py-1 border border-slate-300 rounded text-sm">
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                        <option value="half_day">Half Day</option>
                      </select>
                    ) : (
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold ${statusBg(r.status)} ${statusText(r.status)}`}>
                        {r.status === 'half_day' ? 'HALF DAY' : r.status.toUpperCase()}
                      </span>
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
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
