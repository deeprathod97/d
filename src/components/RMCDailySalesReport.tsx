import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Printer, BarChart3, X } from 'lucide-react';

interface RMCBill {
  id: string;
  bill_number: string;
  site_name: string;
  site_location: string;
  grade_name: string;
  tm_number: string;
  quantity_mqb: number;
  carting_bhada: number;
  total_amount: number;
  date: string;
}

const COMPANY_LOGO = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgYsSJBdfMbp8INQVweoz67W9awWv6rkIKJR_UQqf84nnP4z0EjOavdL5q58jJTEbmL1A-Yv2TjEjcHp6BEO0f0jodup8OKvugQMn4DJAwmJ7UodjvSBuoWKYcKHjUDy07f17ObzH6Mc7xDRBa7PqSDNsiJQ7gZ_1MH0yqjYozuqvOfzeHjxWmKGOKtOReB/s320/WhatsApp_Image_2026-03-08_at_8.07.12_PM-removebg-preview.png';

export default function RMCDailySalesReport() {
  const [bills, setBills] = useState<RMCBill[]>([]);
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [filterTM, setFilterTM] = useState('');
  const [filterSite, setFilterSite] = useState('');
  const [filterGrade, setFilterGrade] = useState('');

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    const { data } = await supabase.from('rmc_bills').select('*').order('date', { ascending: true });
    setBills(data || []);
    setLoading(false);
  }

  const filteredBills = bills.filter(b => {
    if (b.date < startDate || b.date > endDate) return false;
    if (filterTM && b.tm_number !== filterTM) return false;
    if (filterSite && b.site_name !== filterSite) return false;
    if (filterGrade && b.grade_name !== filterGrade) return false;
    return true;
  });

  const totalAmount = filteredBills.reduce((s, b) => s + Number(b.total_amount), 0);
  const totalMqb = filteredBills.reduce((s, b) => s + Number(b.quantity_mqb), 0);

  const uniqueTMNumbers = [...new Set(bills.map(b => b.tm_number).filter(Boolean))];
  const uniqueSiteNames = [...new Set(bills.map(b => b.site_name).filter(Boolean))];
  const uniqueGradeNames = [...new Set(bills.map(b => b.grade_name).filter(Boolean))];

  function handlePrint() {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    const rows = filteredBills.map((b, i) => `
      <tr>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:center">${i + 1}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${b.date || ''}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${b.bill_number}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${b.site_name || ''}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${b.site_location || ''}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${b.grade_name || ''}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${b.tm_number || ''}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:right">${Number(b.quantity_mqb).toFixed(3)}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:right">Rs. ${Number(b.carting_bhada).toLocaleString('en-IN')}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:right">Rs. ${Number(b.total_amount).toLocaleString('en-IN')}</td>
      </tr>
    `).join('');

    printWindow.document.write(`<!DOCTYPE html><html><head><title>RMC Daily Sales Report</title>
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
      table th { background: #f0f0f0; border: 1px solid #333; padding: 6px 8px; font-size: 11px; text-align: left; }
      .total-row td { font-weight: bold; font-size: 13px; background: #f9f9f9; }
      @media print { body { margin: 0; padding: 10mm; } }
    </style></head><body>
    <div class="header">
      <img src="${COMPANY_LOGO}" alt="Logo" />
      <h1>D ROCK SAND PVT LTD</h1>
      <p>SAYLA  | GST: 24NTF192Q7GM1Z</p>
      <p>Mr. Deep Bhai Rathod (9737468847) | Mr. Vinod Bhai Rathod (6354152897)</p>
    </div>
    <div class="report-title">RMC DAILY SALES REPORT</div>
    <div class="date-range">Period: ${startDate} to ${endDate}</div>
    <table>
      <thead>
        <tr>
          <th style="text-align:center">#</th>
          <th>Date</th>
          <th>Bill No</th>
          <th>Site Name</th>
          <th>Site Location</th>
          <th>Concrete Grade</th>
          <th>TM Number</th>
          <th style="text-align:right">MQB</th>
          <th style="text-align:right">Carting Bhada</th>
          <th style="text-align:right">Total Amount</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
        <tr class="total-row">
          <td colspan="7" style="padding:6px 8px;border:1px solid #333;text-align:right">TOTAL</td>
          <td style="padding:6px 8px;border:1px solid #333;text-align:right">${totalMqb.toFixed(3)}</td>
          <td style="padding:6px 8px;border:1px solid #333;text-align:right"></td>
          <td style="padding:6px 8px;border:1px solid #333;text-align:right">Rs. ${totalAmount.toLocaleString('en-IN')}</td>
        </tr>
      </tbody>
    </table>
    <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    printWindow.document.close();
  }

  function clearFilters() {
    setStartDate(today);
    setEndDate(today);
    setFilterTM('');
    setFilterSite('');
    setFilterGrade('');
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-200 rounded-lg">
            <BarChart3 className="text-slate-700" size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">RMC Daily Sales Report</h2>
            <p className="text-sm text-slate-500">Filter & print RMC sales reports</p>
          </div>
        </div>
        <button
          onClick={handlePrint}
          disabled={filteredBills.length === 0}
          className="flex items-center gap-2 px-4 py-2.5 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition-colors font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Printer size={18} /> Print Report
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-700">Filters</h3>
          <button onClick={clearFilters} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors">
            <X size={14} /> Clear
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Start Date</label>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">End Date</label>
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">TM Number</label>
            <select value={filterTM} onChange={e => setFilterTM(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 outline-none">
              <option value="">All TMs</option>
              {uniqueTMNumbers.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Site</label>
            <select value={filterSite} onChange={e => setFilterSite(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 outline-none">
              <option value="">All Sites</option>
              {uniqueSiteNames.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Concrete Grade</label>
            <select value={filterGrade} onChange={e => setFilterGrade(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 outline-none">
              <option value="">All Grades</option>
              {uniqueGradeNames.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Bills</p>
          <p className="text-2xl font-bold text-slate-800">{filteredBills.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Amount</p>
          <p className="text-2xl font-bold text-slate-700">Rs. {totalAmount.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total MQB</p>
          <p className="text-2xl font-bold text-slate-800">{totalMqb.toFixed(3)}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Period</p>
          <p className="text-lg font-bold text-slate-800">{startDate} - {endDate}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-center px-3 py-3 text-xs font-semibold text-slate-600">#</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Date</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Bill No</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Site Name</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Site Location</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Grade</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">TM No</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">MQB</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Carting Bhada</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Total Amount</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={10} className="text-center py-8 text-slate-400">Loading...</td></tr>
              ) : filteredBills.length === 0 ? (
                <tr><td colSpan={10} className="text-center py-8 text-slate-400">No bills found for selected filters</td></tr>
              ) : (
                <>
                  {filteredBills.map((b, i) => (
                    <tr key={b.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="px-3 py-2.5 text-sm text-slate-500 text-center">{i + 1}</td>
                      <td className="px-3 py-2.5 text-sm text-slate-600">{b.date || '-'}</td>
                      <td className="px-3 py-2.5 text-sm font-medium text-slate-800">{b.bill_number}</td>
                      <td className="px-3 py-2.5 text-sm text-slate-700">{b.site_name || '-'}</td>
                      <td className="px-3 py-2.5 text-sm text-slate-700">{b.site_location || '-'}</td>
                      <td className="px-3 py-2.5 text-sm text-slate-700">{b.grade_name || '-'}</td>
                      <td className="px-3 py-2.5 text-sm text-slate-700">{b.tm_number || '-'}</td>
                      <td className="px-3 py-2.5 text-sm text-right text-slate-700">{Number(b.quantity_mqb).toFixed(3)}</td>
                      <td className="px-3 py-2.5 text-sm text-right text-slate-700">Rs. {Number(b.carting_bhada).toLocaleString('en-IN')}</td>
                      <td className="px-3 py-2.5 text-sm text-right font-medium text-slate-800">Rs. {Number(b.total_amount).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 border-t-2 border-slate-300">
                    <td colSpan={7} className="px-3 py-3 text-sm font-bold text-slate-800 text-right">TOTAL</td>
                    <td className="px-3 py-3 text-sm font-bold text-slate-800 text-right">{totalMqb.toFixed(3)}</td>
                    <td className="px-3 py-3 text-sm font-bold text-slate-800 text-right"></td>
                    <td className="px-3 py-3 text-sm font-bold text-slate-700 text-right">Rs. {totalAmount.toLocaleString('en-IN')}</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
