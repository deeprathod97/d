import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Printer, BarChart3, X } from 'lucide-react';

interface StoneBill {
  id: string;
  bill_number: string;
  bill_type: string;
  date: string;
  party_name: string;
  party_mobile: string;
  party_address: string;
  material_name: string;
  material_rate: number;
  truck_number: string;
  royalty_number: string;
  royalty_ton: number;
  gross_weight_kg: number;
  tare_weight_kg: number;
  net_weight_ton: number;
  royalty_amount: number;
  total_amount: number;
  payment_amount: number;
  pending_amount: number;
}

const COMPANY_LOGO = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgYsSJBdfMbp8INQVweoz67W9awWv6rkIKJR_UQqf84nnP4z0EjOavdL5q58jJTEbmL1A-Yv2TjEjcHp6BEO0f0jodup8OKvugQMn4DJAwmJ7UodjvSBuoWKYcKHjUDy07f17ObzH6Mc7xDRBa7PqSDNsiJQ7gZ_1MH0yqjYozuqvOfzeHjxWmKGOKtOReB/s320/WhatsApp_Image_2026-03-08_at_8.07.12_PM-removebg-preview.png';

export default function StoneDailySalesReport() {
  const [bills, setBills] = useState<StoneBill[]>([]);
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [filterTruck, setFilterTruck] = useState('');
  const [filterParty, setFilterParty] = useState('');
  const [filterMaterial, setFilterMaterial] = useState('');

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    const { data } = await supabase.from('stone_bills').select('*').order('date', { ascending: true });
    setBills(data || []);
    setLoading(false);
  }

  const filteredBills = bills.filter(b => {
    if (b.date < startDate || b.date > endDate) return false;
    if (filterTruck && b.truck_number !== filterTruck) return false;
    if (filterParty && b.party_name !== filterParty) return false;
    if (filterMaterial && b.material_name !== filterMaterial) return false;
    return true;
  });

  const totalAmount = filteredBills.reduce((s, b) => s + Number(b.total_amount), 0);
  const totalTons = filteredBills.reduce((s, b) => s + Number(b.net_weight_ton), 0);

  const uniqueTruckNumbers = [...new Set(bills.map(b => b.truck_number).filter(Boolean))];
  const uniquePartyNames = [...new Set(bills.map(b => b.party_name).filter(Boolean))];
  const uniqueMaterialNames = [...new Set(bills.map(b => b.material_name).filter(Boolean))];

  function handlePrint() {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    const rows = filteredBills.map((b, i) => `
      <tr>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:center">${i + 1}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${b.date || ''}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${b.bill_number}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${b.party_name || ''}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${b.truck_number || ''}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px">${b.material_name || ''}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:right">Rs. ${Number(b.material_rate).toLocaleString('en-IN')}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:right">${Number(b.net_weight_ton).toFixed(3)}</td>
        <td style="padding:6px 8px;border:1px solid #333;font-size:12px;text-align:right">Rs. ${Number(b.total_amount).toLocaleString('en-IN')}</td>
      </tr>
    `).join('');

    printWindow.document.write(`<!DOCTYPE html><html><head><title>Stone Daily Sales Report</title>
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
      @media print { body { margin: 0; padding: 10mm; } }
    </style></head><body>
    <div class="header">
      <img src="${COMPANY_LOGO}" alt="Logo" />
      <h1>D ROCK SAND PVT LTD</h1>
      <p>SAYLA   | GST: 24NTF192Q7GM1Z</p>
      <p>Mr. Deep Bhai Rathod (9737468847) | Mr. Vinod Bhai Rathod (6354152897)</p>
    </div>
    <div class="report-title">STONE DAILY SALES REPORT</div>
    <div class="date-range">Period: ${startDate} to ${endDate}</div>
    <table>
      <thead>
        <tr>
          <th style="text-align:center">#</th>
          <th>Date</th>
          <th>Bill No</th>
          <th>Customer</th>
          <th>Truck</th>
          <th>Material</th>
          <th style="text-align:right">Price/Ton</th>
          <th style="text-align:right">Net (Ton)</th>
          <th style="text-align:right">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
        <tr class="total-row">
          <td colspan="7" style="padding:6px 8px;border:1px solid #333;text-align:right">TOTAL</td>
          <td style="padding:6px 8px;border:1px solid #333;text-align:right">${totalTons.toFixed(3)}</td>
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
    setFilterTruck('');
    setFilterParty('');
    setFilterMaterial('');
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-100 rounded-lg">
            <BarChart3 className="text-amber-700" size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Stone Daily Sales Report</h2>
            <p className="text-sm text-slate-500">Filter & print stone sales reports</p>
          </div>
        </div>
        <button
          onClick={handlePrint}
          disabled={filteredBills.length === 0}
          className="flex items-center gap-2 px-4 py-2.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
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
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">End Date</label>
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Truck Number</label>
            <select value={filterTruck} onChange={e => setFilterTruck(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none">
              <option value="">All Trucks</option>
              {uniqueTruckNumbers.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Customer</label>
            <select value={filterParty} onChange={e => setFilterParty(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none">
              <option value="">All Customers</option>
              {uniquePartyNames.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Material</label>
            <select value={filterMaterial} onChange={e => setFilterMaterial(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none">
              <option value="">All Materials</option>
              {uniqueMaterialNames.map(m => <option key={m} value={m}>{m}</option>)}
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
          <p className="text-2xl font-bold text-amber-700">Rs. {totalAmount.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Tons</p>
          <p className="text-2xl font-bold text-slate-800">{totalTons.toFixed(3)}</p>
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
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Customer</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Truck</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Material</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Price/Ton</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Net (Ton)</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Amount</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="text-center py-8 text-slate-400">Loading...</td></tr>
              ) : filteredBills.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-8 text-slate-400">No bills found for selected filters</td></tr>
              ) : (
                <>
                  {filteredBills.map((b, i) => (
                    <tr key={b.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="px-3 py-2.5 text-sm text-slate-500 text-center">{i + 1}</td>
                      <td className="px-3 py-2.5 text-sm text-slate-600">{b.date || '-'}</td>
                      <td className="px-3 py-2.5 text-sm font-medium text-slate-800">{b.bill_number}</td>
                      <td className="px-3 py-2.5 text-sm text-slate-700">{b.party_name || '-'}</td>
                      <td className="px-3 py-2.5 text-sm text-slate-700">{b.truck_number || '-'}</td>
                      <td className="px-3 py-2.5 text-sm text-slate-700">{b.material_name || '-'}</td>
                      <td className="px-3 py-2.5 text-sm text-right text-slate-700">Rs. {Number(b.material_rate).toLocaleString('en-IN')}</td>
                      <td className="px-3 py-2.5 text-sm text-right text-slate-700">{Number(b.net_weight_ton).toFixed(3)}</td>
                      <td className="px-3 py-2.5 text-sm text-right font-medium text-slate-800">Rs. {Number(b.total_amount).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 border-t-2 border-slate-300">
                    <td colSpan={7} className="px-3 py-3 text-sm font-bold text-slate-800 text-right">TOTAL</td>
                    <td className="px-3 py-3 text-sm font-bold text-slate-800 text-right">{totalTons.toFixed(3)}</td>
                    <td className="px-3 py-3 text-sm font-bold text-amber-700 text-right">Rs. {totalAmount.toLocaleString('en-IN')}</td>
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
