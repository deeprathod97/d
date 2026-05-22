import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Printer, Pencil, Trash2, CreditCard, FileText, X, Receipt, Download } from 'lucide-react';

interface Material { id: string; name: string; price_per_ton: number; royalty_per_ton: number }
interface Truck { id: string; truck_number: string; code_number: string; wheels: number }
interface Party { id: string; party_name: string; mobile_number: string; address: string }
interface AggregateBill {
  id: string;
  bill_number: string;
  party_name: string;
  mobile_number: string;
  address: string;
  material_id: string | null;
  material_name: string;
  material_price: number;
  royalty_per_ton: number;
  truck_id: string | null;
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
  date: string;
}

const COMPANY_LOGO = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgYsSJBdfMbp8INQVweoz67W9awWv6rkIKJR_UQqf84nnP4z0EjOavdL5q58jJTEbmL1A-Yv2TjEjcHp6BEO0f0jodup8OKvugQMn4DJAwmJ7UodjvSBuoWKYcKHjUDy07f17ObzH6Mc7xDRBa7PqSDNsiJQ7gZ_1MH0yqjYozuqvOfzeHjxWmKGOKtOReB/s320/WhatsApp_Image_2026-03-08_at_8.07.12_PM-removebg-preview.png';

export default function AggregateBill() {
  const [bills, setBills] = useState<AggregateBill[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [parties, setParties] = useState<Party[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showPayment, setShowPayment] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [nextBillNo, setNextBillNo] = useState('00000');

  const [form, setForm] = useState({
    bill_number: '', party_id: '', party_name: '', mobile_number: '', address: '',
    material_id: '', truck_id: '', royalty_number: '',
    gross_weight_kg: '', tare_weight_kg: '', royalty_ton: '', date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    const [billsRes, matRes, truckRes, partyRes] = await Promise.all([
      supabase.from('kapashi_bills').select('*').order('created_at', { ascending: false }),
      supabase.from('materials').select('*').order('name'),
      supabase.from('trucks').select('*').order('truck_number'),
      supabase.from('parties').select('*').order('party_name'),
    ]);
    setBills(billsRes.data || []);
    setMaterials(matRes.data || []);
    setTrucks(truckRes.data || []);
    setParties(partyRes.data || []);
    const maxBill = (billsRes.data || []).reduce((max, b) => {
      const n = parseInt(b.bill_number, 10);
      return n > max ? n : max;
    }, -1);
    setNextBillNo(String(maxBill + 1).padStart(5, '0'));
    setLoading(false);
  }

  function resetForm() {
    setForm({
      bill_number: nextBillNo, party_id: '', party_name: '', mobile_number: '', address: '',
      material_id: '', truck_id: '', royalty_number: '',
      gross_weight_kg: '', tare_weight_kg: '', royalty_ton: '', date: new Date().toISOString().split('T')[0],
    });
    setShowForm(false);
    setEditingId(null);
  }

  function handlePartySelect(partyId: string) {
    const party = parties.find(p => p.id === partyId);
    if (party) {
      setForm({ ...form, party_id: partyId, party_name: party.party_name, mobile_number: party.mobile_number, address: party.address });
    } else {
      setForm({ ...form, party_id: '', party_name: '', mobile_number: '', address: '' });
    }
  }

  function startEdit(b: AggregateBill) {
    const party = parties.find(p => p.party_name === b.party_name);
    setForm({
      bill_number: b.bill_number, party_id: party?.id || '', party_name: b.party_name, mobile_number: b.mobile_number,
      address: b.address, material_id: b.material_id || '', truck_id: b.truck_id || '',
      royalty_number: b.royalty_number, gross_weight_kg: String(b.gross_weight_kg),
      tare_weight_kg: String(b.tare_weight_kg), royalty_ton: String(b.royalty_ton),
      date: b.date || new Date().toISOString().split('T')[0],
    });
    setEditingId(b.id);
    setShowForm(true);
  }

  function calcFields() {
    const mat = materials.find(m => m.id === form.material_id);
    const truck = trucks.find(t => t.id === form.truck_id);
    const grossKg = parseFloat(form.gross_weight_kg) || 0;
    const tareKg = parseFloat(form.tare_weight_kg) || 0;
    const netKg = grossKg - tareKg;
    const netTon = netKg / 1000;
    const pricePerTon = mat ? Number(mat.price_per_ton) : 0;
    const royaltyPerTon = mat ? Number(mat.royalty_per_ton) : 0;
    const royaltyTons = form.royalty_ton !== '' ? parseFloat(form.royalty_ton) || 0 : netTon;
    const royaltyAmount = royaltyTons * royaltyPerTon;
    const materialAmount = netTon * pricePerTon;
    const totalAmount = materialAmount + royaltyAmount;
    return { netTon, royaltyTons, royaltyAmount, materialAmount, totalAmount, mat, truck };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const { netTon, royaltyTons, royaltyAmount, totalAmount, mat, truck } = calcFields();
    const payload = {
      bill_number: form.bill_number,
      party_name: form.party_name,
      mobile_number: form.mobile_number,
      address: form.address,
      material_id: form.material_id || null,
      material_name: mat?.name || '',
      material_price: mat?.price_per_ton || 0,
      royalty_per_ton: mat?.royalty_per_ton || 0,
      truck_id: form.truck_id || null,
      truck_number: truck?.truck_number || '',
      royalty_number: form.royalty_number,
      royalty_ton: royaltyTons,
      gross_weight_kg: parseFloat(form.gross_weight_kg) || 0,
      tare_weight_kg: parseFloat(form.tare_weight_kg) || 0,
      net_weight_ton: netTon,
      royalty_amount: royaltyAmount,
      total_amount: totalAmount,
      date: form.date,
    };
    if (editingId) {
      await supabase.from('kapashi_bills').update(payload).eq('id', editingId);
    } else {
      await supabase.from('kapashi_bills').insert({ ...payload, payment_amount: 0, pending_amount: totalAmount });
    }
    resetForm();
    fetchAll();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this bill?')) return;
    await supabase.from('kapashi_bills').delete().eq('id', id);
    fetchAll();
  }

  async function handlePayment() {
    if (!showPayment || !paymentAmount) return;
    const bill = bills.find(b => b.id === showPayment);
    if (!bill) return;
    const newPayment = Number(bill.payment_amount) + parseFloat(paymentAmount);
    const newPending = Number(bill.total_amount) - newPayment;
    await supabase.from('kapashi_bills').update({ payment_amount: newPayment, pending_amount: newPending }).eq('id', showPayment);
    setShowPayment(null);
    setPaymentAmount('');
    fetchAll();
  }

  function printBill(bill: AggregateBill, color: boolean) {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`<!DOCTYPE html><html><head><title>Bill #${bill.bill_number}</title>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: Arial, sans-serif; ${color ? '' : 'filter: grayscale(100%);'} width: 210mm; margin: 0 auto; padding: 10mm; }
      .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 15px; }
      .header img { width: 60px; height: 60px; }
      .header h1 { font-size: 20px; margin: 5px 0; }
      .header p { font-size: 11px; color: #555; }
      .bill-title { text-align: center; font-size: 16px; font-weight: bold; margin: 10px 0; border: 1px solid #333; padding: 5px; }
      table { width: 100%; border-collapse: collapse; margin: 10px 0; }
      table td, table th { border: 1px solid #333; padding: 6px 8px; font-size: 12px; }
      table th { background: #f0f0f0; text-align: left; }
      .amount-row td { font-weight: bold; font-size: 14px; }
      .footer { margin-top: 30px; display: flex; justify-content: space-between; }
      .signature { border-top: 1px solid #333; padding-top: 5px; width: 200px; text-align: center; font-size: 11px; }
      @media print { body { margin: 0; padding: 10mm; } }
    </style></head><body>
    <div class="header">
      <img src="${COMPANY_LOGO}" alt="Logo" />
      <h1>D ROCK SAND PVT LTD</h1>
      <p>SAYLA | GST: 24NTF192Q7GM1Z</p>
      <p>Mr. Deep Bhai Rathod (9737468847) | Mr. Vinod Bhai Rathod (6354152897)</p>
    </div>
    <div class="bill-title">AGGREGATE BILL</div>
    <table>
      <tr><th>Bill No</th><td>${bill.bill_number}</td><th>Date</th><td>${bill.date || ''}</td></tr>
      <tr><th>Party Name</th><td>${bill.party_name}</td><th>Mobile</th><td>${bill.mobile_number || ''}</td></tr>
      <tr><th>Address</th><td colspan="3">${bill.address || ''}</td></tr>
    </table>
    <table>
      <tr><th>Material</th><th>Truck No</th><th>Royalty No</th></tr>
      <tr><td>${bill.material_name || ''}</td><td>${bill.truck_number || ''}</td><td>${bill.royalty_number || ''}</td></tr>
    </table>
    <table>
      <tr><th>Gross Weight (Kg)</th><th>Tare Weight (Kg)</th><th>Net Weight (Ton)</th><th>Price/Ton</th><th>Royalty/Ton</th></tr>
      <tr><td>${Number(bill.gross_weight_kg).toLocaleString('en-IN')}</td><td>${Number(bill.tare_weight_kg).toLocaleString('en-IN')}</td><td>${Number(bill.net_weight_ton).toFixed(3)}</td><td>Rs. ${Number(bill.material_price).toLocaleString('en-IN')}</td><td>Rs. ${Number(bill.royalty_per_ton).toLocaleString('en-IN')}</td></tr>
    </table>
    <table>
      <tr><th>Material Amount</th><td>Rs. ${(Number(bill.net_weight_ton) * Number(bill.material_price)).toLocaleString('en-IN')}</td><th>Royalty Tons</th><td>${Number(bill.royalty_ton).toFixed(3)}</td></tr>
      <tr><th>Royalty Amount</th><td>Rs. ${Number(bill.royalty_amount).toLocaleString('en-IN')}</td><th>Total Amount</th><td>Rs. ${Number(bill.total_amount).toLocaleString('en-IN')}</td></tr>
      <tr><th>Payment</th><td>Rs. ${Number(bill.payment_amount).toLocaleString('en-IN')}</td><th>Pending</th><td>Rs. ${Number(bill.pending_amount).toLocaleString('en-IN')}</td></tr>
    </table>
    <div class="footer">
      <div class="signature">Party Signature</div>
      <div class="signature">Authorized Signatory</div>
    </div>
    <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    printWindow.document.close();
  }

  function printSlip(bill: AggregateBill) {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`<!DOCTYPE html><html><head><title>Slip #${bill.bill_number}</title>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: Arial, sans-serif; width: 80mm; margin: 0 auto; padding: 5mm; font-size: 10px; }
      .header { text-align: center; border-bottom: 1px dashed #333; padding-bottom: 5px; margin-bottom: 5px; }
      .header h1 { font-size: 12px; }
      .row { display: flex; justify-content: space-between; padding: 2px 0; border-bottom: 1px dashed #ccc; }
      .row .label { font-weight: bold; }
      .total { font-size: 14px; font-weight: bold; text-align: center; margin: 5px 0; }
      @media print { body { margin: 0; padding: 5mm; } }
    </style></head><body>
    <div class="header"><h1>D ROCK SAND PVT LTD</h1><p>AGGREGATE SLIP</p></div>
    <div class="row"><span class="label">Bill#</span><span>${bill.bill_number}</span></div>
    <div class="row"><span class="label">Date</span><span>${bill.date || ''}</span></div>
    <div class="row"><span class="label">Party</span><span>${bill.party_name}</span></div>
    <div class="row"><span class="label">Material</span><span>${bill.material_name}</span></div>
    <div class="row"><span class="label">Truck</span><span>${bill.truck_number}</span></div>
    <div class="row"><span class="label">Gross</span><span>${Number(bill.gross_weight_kg).toLocaleString('en-IN')} Kg</span></div>
    <div class="row"><span class="label">Tare</span><span>${Number(bill.tare_weight_kg).toLocaleString('en-IN')} Kg</span></div>
    <div class="row"><span class="label">Net</span><span>${Number(bill.net_weight_ton).toFixed(3)} Ton</span></div>
    <div class="row"><span class="label">Royalty Tons</span><span>${Number(bill.royalty_ton).toFixed(3)} Ton</span></div>
    <div class="row"><span class="label">Royalty</span><span>Rs. ${Number(bill.royalty_amount).toLocaleString('en-IN')}</span></div>
    <div class="total">TOTAL: Rs. ${Number(bill.total_amount).toLocaleString('en-IN')}</div>
    <div class="row"><span class="label">Paid</span><span>Rs. ${Number(bill.payment_amount).toLocaleString('en-IN')}</span></div>
    <div class="row"><span class="label">Pending</span><span>Rs. ${Number(bill.pending_amount).toLocaleString('en-IN')}</span></div>
    <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    printWindow.document.close();
  }

  const { netTon, royaltyTons, royaltyAmount, materialAmount, totalAmount } = calcFields();
  const totalBills = bills.length;
  const totalAmountSum = bills.reduce((s, b) => s + Number(b.total_amount), 0);
  const totalTons = bills.reduce((s, b) => s + Number(b.net_weight_ton), 0);
  const totalPending = bills.reduce((s, b) => s + Number(b.pending_amount), 0);

  function downloadExcel() {
    const headers = ['Bill#', 'Date', 'Party Name', 'Mobile', 'Address', 'Material', 'Price/Ton', 'Royalty/Ton', 'Truck No', 'Royalty No', 'Gross Weight (Kg)', 'Tare Weight (Kg)', 'Net Weight (Ton)', 'Royalty Tons', 'Royalty Amount', 'Total Amount', 'Payment', 'Pending'];
    const rows = bills.map(b => [
      b.bill_number,
      b.date || '',
      b.party_name,
      b.mobile_number || '',
      b.address || '',
      b.material_name || '',
      Number(b.material_price),
      Number(b.royalty_per_ton),
      b.truck_number || '',
      b.royalty_number || '',
      Number(b.gross_weight_kg),
      Number(b.tare_weight_kg),
      Number(b.net_weight_ton).toFixed(3),
      Number(b.royalty_ton).toFixed(3),
      Number(b.royalty_amount),
      Number(b.total_amount),
      Number(b.payment_amount),
      Number(b.pending_amount),
    ]);
    const summaryRow = ['', '', '', '', '', '', '', '', '', '', '', '', totalTons.toFixed(3), '', '', totalAmountSum, '', totalPending];
    const csvContent = [headers, ...rows, summaryRow]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const bom = '\uFEFF';
    const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Aggregate_Bills_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-teal-100 rounded-lg"><Receipt className="text-teal-600" size={24} /></div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Aggregate Bill</h2>
            <p className="text-sm text-slate-500">Create & manage aggregate bills</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={downloadExcel} disabled={bills.length === 0} className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
            <Download size={18} /> Excel
          </button>
          <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium shadow-sm">
            <Plus size={18} /> New Bill
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Bills</p>
          <p className="text-2xl font-bold text-slate-800">{totalBills}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Amount</p>
          <p className="text-2xl font-bold text-teal-700">Rs. {totalAmountSum.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Tons</p>
          <p className="text-2xl font-bold text-slate-800">{totalTons.toFixed(3)}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Pending Amount</p>
          <p className="text-2xl font-bold text-red-600">Rs. {totalPending.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-700">{editingId ? 'Edit Bill' : 'New Aggregate Bill'}</h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Bill Number</label>
                <input type="text" required value={form.bill_number} onChange={e => setForm({ ...form, bill_number: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Date</label>
                <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Select Party</label>
                <select value={form.party_id} onChange={e => handlePartySelect(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none">
                  <option value="">Select Party</option>
                  {parties.map(p => <option key={p.id} value={p.id}>{p.party_name} - {p.mobile_number}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Party Name</label>
                <input type="text" required value={form.party_name} onChange={e => setForm({ ...form, party_name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Mobile Number</label>
                <input type="text" value={form.mobile_number} onChange={e => setForm({ ...form, mobile_number: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Address</label>
                <input type="text" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Material</label>
                <select required value={form.material_id} onChange={e => setForm({ ...form, material_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none">
                  <option value="">Select Material</option>
                  {materials.map(m => <option key={m.id} value={m.id}>{m.name} - Rs.{Number(m.price_per_ton).toLocaleString('en-IN')}/ton | Royalty Rs.{Number(m.royalty_per_ton).toLocaleString('en-IN')}/ton</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Truck Number</label>
                <select required value={form.truck_id} onChange={e => setForm({ ...form, truck_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none">
                  <option value="">Select Truck</option>
                  {trucks.map(t => <option key={t.id} value={t.id}>{t.truck_number} ({t.wheels}W)</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Royalty Number</label>
                <input type="text" value={form.royalty_number} onChange={e => setForm({ ...form, royalty_number: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Gross Weight (Kg)</label>
                <input type="number" step="0.01" value={form.gross_weight_kg} onChange={e => setForm({ ...form, gross_weight_kg: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Tare Weight (Kg)</label>
                <input type="number" step="0.01" value={form.tare_weight_kg} onChange={e => setForm({ ...form, tare_weight_kg: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Net Weight (Ton)</label>
                <input type="text" readOnly value={netTon.toFixed(3)}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-slate-700 font-medium" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Royalty Tons</label>
                <input type="number" step="0.001" value={form.royalty_ton} onChange={e => setForm({ ...form, royalty_ton: e.target.value })}
                  placeholder={netTon.toFixed(3)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-lg">
              <div>
                <p className="text-sm text-slate-500">Material Amount</p>
                <p className="text-lg font-semibold text-slate-800">Rs. {materialAmount.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Royalty Tons</p>
                <p className="text-lg font-semibold text-slate-800">{royaltyTons.toFixed(3)}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Royalty Amount</p>
                <p className="text-lg font-semibold text-slate-800">Rs. {royaltyAmount.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Amount</p>
                <p className="text-lg font-bold text-teal-700">Rs. {totalAmount.toLocaleString('en-IN')}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium">
                {editingId ? 'Update' : 'Submit'}
              </button>
              <button type="button" onClick={resetForm} className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {showPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-slate-700 mb-4">Add Payment</h3>
            <div className="mb-4 space-y-1">
              <p className="text-sm text-slate-500">Total: Rs. {Number(bills.find(b => b.id === showPayment)?.total_amount).toLocaleString('en-IN')}</p>
              <p className="text-sm text-slate-500">Paid: Rs. {Number(bills.find(b => b.id === showPayment)?.payment_amount).toLocaleString('en-IN')}</p>
              <p className="text-sm font-semibold text-red-600">Pending: Rs. {Number(bills.find(b => b.id === showPayment)?.pending_amount).toLocaleString('en-IN')}</p>
            </div>
            <input type="number" step="0.01" value={paymentAmount} onChange={e => setPaymentAmount(e.target.value)}
              placeholder="Payment amount" className="w-full px-3 py-2 border border-slate-300 rounded-lg mb-4 outline-none focus:ring-2 focus:ring-teal-500" />
            <div className="flex gap-3">
              <button onClick={handlePayment} className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium">Submit</button>
              <button onClick={() => { const bill = bills.find(b => b.id === showPayment); if (bill) { setPaymentAmount(String(Number(bill.pending_amount))); } }} className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium">Full Payment</button>
              <button onClick={() => { setShowPayment(null); setPaymentAmount(''); }} className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Bill#</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Date</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Party</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Material</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-600">Rate/Ton</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Truck</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-600">Net(Ton)</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-600">Total</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-600">Pending</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={10} className="text-center py-8 text-slate-400">Loading...</td></tr>
              ) : bills.length === 0 ? (
                <tr><td colSpan={10} className="text-center py-8 text-slate-400">No bills yet</td></tr>
              ) : bills.map(b => (
                <tr key={b.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-2.5 font-medium text-slate-800 text-sm">{b.bill_number}</td>
                  <td className="px-4 py-2.5 text-sm text-slate-600">{b.date || '-'}</td>
                  <td className="px-4 py-2.5 text-sm text-slate-700">{b.party_name}</td>
                  <td className="px-4 py-2.5 text-sm text-slate-700">{b.material_name || '-'}</td>
                  <td className="px-4 py-2.5 text-sm text-right text-slate-700">Rs. {Number(b.material_price).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-2.5 text-sm text-slate-700">{b.truck_number || '-'}</td>
                  <td className="px-4 py-2.5 text-sm text-right text-slate-700">{Number(b.net_weight_ton).toFixed(3)}</td>
                  <td className="px-4 py-2.5 text-sm text-right font-medium text-slate-800">Rs. {Number(b.total_amount).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-2.5 text-sm text-right font-medium text-red-600">Rs. {Number(b.pending_amount).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => printBill(b, true)} title="Color Print" className="p-1 text-teal-600 hover:bg-teal-50 rounded transition-colors"><Printer size={14} /></button>
                      <button onClick={() => printBill(b, false)} title="B&W Print" className="p-1 text-slate-600 hover:bg-slate-100 rounded transition-colors"><FileText size={14} /></button>
                      <button onClick={() => printSlip(b)} title="Slip Print" className="p-1 text-amber-600 hover:bg-amber-50 rounded transition-colors"><Receipt size={14} /></button>
                      <button onClick={() => { setShowPayment(b.id); setPaymentAmount(''); }} title="Payment" className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors"><CreditCard size={14} /></button>
                      <button onClick={() => startEdit(b)} title="Edit" className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"><Pencil size={14} /></button>
                      <button onClick={() => handleDelete(b.id)} title="Delete" className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 size={14} /></button>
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
