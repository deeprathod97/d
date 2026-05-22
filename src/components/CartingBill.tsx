import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Printer, Pencil, Trash2, CreditCard, FileText, X, Receipt, Truck } from 'lucide-react';

interface Site { id: string; site_name: string }
interface TruckObj { id: string; truck_number: string; code_number: string; wheels: number }
interface CartingMaterialRef {
  id: string;
  material_name: string;
  load_party_name: string;
  location: string;
  per_km_price: number;
  total_km: number;
  total_carting_bhadu: number;
}
interface CartingBill {
  id: string;
  bill_number: string;
  bill_type: string;
  date: string;
  site_id: string | null;
  site_name: string;
  truck_id: string | null;
  truck_number: string;
  material_name: string;
  load_party: string;
  bhadu_per_ton: number;
  location: string;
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

export default function CartingBill() {
  const [bills, setBills] = useState<CartingBill[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [trucks, setTrucks] = useState<TruckObj[]>([]);
  const [cartingMaterials, setCartingMaterials] = useState<CartingMaterialRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showPayment, setShowPayment] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [nextBillNo, setNextBillNo] = useState('00000');

  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    bill_number: '00000', bill_type: 'sale', date: today,
    site_id: '', truck_id: '', carting_material_id: '',
    material_name: '', load_party: '', bhadu_per_ton: '', location: '',
    royalty_number: '',
    gross_weight_kg: '', tare_weight_kg: '', royalty_ton: '',
  });

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    const [billsRes, siteRes, truckRes, matRes] = await Promise.all([
      supabase.from('carting_bills').select('*').order('created_at', { ascending: false }),
      supabase.from('sites').select('*').order('site_name'),
      supabase.from('trucks').select('*').order('truck_number'),
      supabase.from('carting_materials').select('*').order('material_name'),
    ]);
    setBills(billsRes.data || []);
    setSites(siteRes.data || []);
    setTrucks(truckRes.data || []);
    setCartingMaterials(matRes.data || []);
    const maxBill = (billsRes.data || []).reduce((max, b) => {
      const n = parseInt(b.bill_number, 10);
      return n > max ? n : max;
    }, -1);
    setNextBillNo(String(maxBill + 1).padStart(5, '0'));
    setLoading(false);
  }

  function resetForm() {
    setForm({
      bill_number: nextBillNo, bill_type: 'sale', date: today,
      site_id: '', truck_id: '', carting_material_id: '',
      material_name: '', load_party: '', bhadu_per_ton: '', location: '',
      royalty_number: '',
      gross_weight_kg: '', tare_weight_kg: '', royalty_ton: '',
    });
    setShowForm(false);
    setEditingId(null);
  }

  function handleCartingMaterialSelect(matId: string) {
    const mat = cartingMaterials.find(m => m.id === matId);
    if (mat) {
      setForm({
        ...form,
        carting_material_id: matId,
        material_name: mat.material_name,
        load_party: mat.load_party_name,
        bhadu_per_ton: String(mat.total_carting_bhadu),
        location: mat.location,
      });
    } else {
      setForm({
        ...form,
        carting_material_id: '',
        material_name: '',
        load_party: '',
        bhadu_per_ton: '',
        location: '',
      });
    }
  }

  function handleSiteSelect(siteId: string) {
    setForm({ ...form, site_id: siteId });
  }

  function startEdit(b: CartingBill) {
    const mat = cartingMaterials.find(m => m.material_name === b.material_name && m.load_party_name === b.load_party);
    setForm({
      bill_number: b.bill_number, bill_type: b.bill_type, date: b.date || today,
      site_id: b.site_id || '', truck_id: b.truck_id || '',
      carting_material_id: mat?.id || '',
      material_name: b.material_name, load_party: b.load_party,
      bhadu_per_ton: String(b.bhadu_per_ton), location: b.location || '',
      royalty_number: b.royalty_number,
      gross_weight_kg: String(b.gross_weight_kg), tare_weight_kg: String(b.tare_weight_kg),
      royalty_ton: String(b.royalty_ton),
    });
    setEditingId(b.id);
    setShowForm(true);
  }

  function calcFields() {
    const truck = trucks.find(t => t.id === form.truck_id);
    const grossKg = parseFloat(form.gross_weight_kg) || 0;
    const tareKg = parseFloat(form.tare_weight_kg) || 0;
    const netKg = grossKg - tareKg;
    const netTon = netKg / 1000;
    const bhaduPerTon = parseFloat(form.bhadu_per_ton) || 0;
    const royaltyTons = form.royalty_ton !== '' ? parseFloat(form.royalty_ton) || 0 : netTon;
    const royaltyAmount = royaltyTons * bhaduPerTon;
    const bhaduAmount = netTon * bhaduPerTon;
    const totalAmount = bhaduAmount + royaltyAmount;
    return { netTon, royaltyTons, royaltyAmount, bhaduAmount, totalAmount, truck };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const { netTon, royaltyTons, royaltyAmount, totalAmount, truck } = calcFields();
    const site = sites.find(s => s.id === form.site_id);
    const payload = {
      bill_number: form.bill_number,
      bill_type: form.bill_type,
      date: form.date,
      site_id: form.site_id || null,
      site_name: site?.site_name || '',
      truck_id: form.truck_id || null,
      truck_number: truck?.truck_number || '',
      material_name: form.material_name,
      load_party: form.load_party,
      bhadu_per_ton: parseFloat(form.bhadu_per_ton) || 0,
      location: form.location,
      royalty_number: form.royalty_number,
      royalty_ton: royaltyTons,
      gross_weight_kg: parseFloat(form.gross_weight_kg) || 0,
      tare_weight_kg: parseFloat(form.tare_weight_kg) || 0,
      net_weight_ton: netTon,
      royalty_amount: royaltyAmount,
      total_amount: totalAmount,
    };
    if (editingId) {
      await supabase.from('carting_bills').update(payload).eq('id', editingId);
    } else {
      await supabase.from('carting_bills').insert({ ...payload, payment_amount: 0, pending_amount: totalAmount });
    }
    resetForm();
    fetchAll();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this bill?')) return;
    await supabase.from('carting_bills').delete().eq('id', id);
    fetchAll();
  }

  async function handlePayment() {
    if (!showPayment || !paymentAmount) return;
    const bill = bills.find(b => b.id === showPayment);
    if (!bill) return;
    const newPayment = Number(bill.payment_amount) + parseFloat(paymentAmount);
    const newPending = Number(bill.total_amount) - newPayment;
    await supabase.from('carting_bills').update({ payment_amount: newPayment, pending_amount: newPending }).eq('id', showPayment);
    setShowPayment(null);
    setPaymentAmount('');
    fetchAll();
  }

  function printBill(bill: CartingBill, color: boolean) {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`<!DOCTYPE html><html><head><title>Carting Bill #${bill.bill_number}</title>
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
    <div class="bill-title">CARTING BILL (${bill.bill_type === 'sale' ? 'SALE' : 'PURCHASE'})</div>
    <table>
      <tr><th>Bill No</th><td>${bill.bill_number}</td><th>Date</th><td>${bill.date || ''}</td></tr>
      <tr><th>Site</th><td>${bill.site_name || ''}</td><th>Truck No</th><td>${bill.truck_number || ''}</td></tr>
      <tr><th>Material</th><td>${bill.material_name || ''}</td><th>Load Party</th><td>${bill.load_party || ''}</td></tr>
      <tr><th>Location</th><td colspan="3">${bill.location || ''}</td></tr>
    </table>
    <table>
      <tr><th>Royalty No</th><th>Bhadu/Ton</th><th>Gross Weight (Kg)</th><th>Tare Weight (Kg)</th><th>Net Weight (Ton)</th></tr>
      <tr><td>${bill.royalty_number || '-'}</td><td>Rs. ${Number(bill.bhadu_per_ton).toLocaleString('en-IN')}</td><td>${Number(bill.gross_weight_kg).toLocaleString('en-IN')}</td><td>${Number(bill.tare_weight_kg).toLocaleString('en-IN')}</td><td>${Number(bill.net_weight_ton).toFixed(3)}</td></tr>
    </table>
    <table>
      <tr><th>Bhadu Amount</th><td>Rs. ${(Number(bill.net_weight_ton) * Number(bill.bhadu_per_ton)).toLocaleString('en-IN')}</td><th>Royalty Tons</th><td>${Number(bill.royalty_ton).toFixed(3)}</td></tr>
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

  function printSlip(bill: CartingBill) {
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
    <div class="header"><h1>D ROCK SAND PVT LTD</h1><p>CARTING SLIP</p></div>
    <div class="row"><span class="label">Bill#</span><span>${bill.bill_number}</span></div>
    <div class="row"><span class="label">Type</span><span>${bill.bill_type === 'sale' ? 'SALE' : 'PURCHASE'}</span></div>
    <div class="row"><span class="label">Date</span><span>${bill.date || ''}</span></div>
    <div class="row"><span class="label">Site</span><span>${bill.site_name || ''}</span></div>
    <div class="row"><span class="label">Material</span><span>${bill.material_name}</span></div>
    <div class="row"><span class="label">Truck</span><span>${bill.truck_number}</span></div>
    <div class="row"><span class="label">Load Party</span><span>${bill.load_party || ''}</span></div>
    <div class="row"><span class="label">Location</span><span>${bill.location || ''}</span></div>
    <div class="row"><span class="label">Gross</span><span>${Number(bill.gross_weight_kg).toLocaleString('en-IN')} Kg</span></div>
    <div class="row"><span class="label">Tare</span><span>${Number(bill.tare_weight_kg).toLocaleString('en-IN')} Kg</span></div>
    <div class="row"><span class="label">Net</span><span>${Number(bill.net_weight_ton).toFixed(3)} Ton</span></div>
    <div class="row"><span class="label">Bhadu/Ton</span><span>Rs. ${Number(bill.bhadu_per_ton).toLocaleString('en-IN')}</span></div>
    <div class="row"><span class="label">Royalty</span><span>Rs. ${Number(bill.royalty_amount).toLocaleString('en-IN')}</span></div>
    <div class="total">TOTAL: Rs. ${Number(bill.total_amount).toLocaleString('en-IN')}</div>
    <div class="row"><span class="label">Paid</span><span>Rs. ${Number(bill.payment_amount).toLocaleString('en-IN')}</span></div>
    <div class="row"><span class="label">Pending</span><span>Rs. ${Number(bill.pending_amount).toLocaleString('en-IN')}</span></div>
    <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    printWindow.document.close();
  }

  const { netTon, royaltyTons, royaltyAmount, bhaduAmount, totalAmount } = calcFields();
  const totalBills = bills.length;
  const totalAmountSum = bills.reduce((s, b) => s + Number(b.total_amount), 0);
  const totalTons = bills.reduce((s, b) => s + Number(b.net_weight_ton), 0);
  const totalPending = bills.reduce((s, b) => s + Number(b.pending_amount), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-sky-100 rounded-lg"><Truck className="text-sky-700" size={24} /></div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Carting Bill</h2>
            <p className="text-sm text-slate-500">Create & manage carting bills</p>
          </div>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2.5 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors font-medium shadow-sm">
          <Plus size={18} /> New Bill
        </button>
      </div>

      {/* Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Bills</p>
          <p className="text-2xl font-bold text-slate-800">{totalBills}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Amount</p>
          <p className="text-2xl font-bold text-sky-700">Rs. {totalAmountSum.toLocaleString('en-IN')}</p>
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

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-700">{editingId ? 'Edit Carting Bill' : 'New Carting Bill'}</h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Bill Number</label>
                <input type="text" required value={form.bill_number} onChange={e => setForm({ ...form, bill_number: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Date</label>
                <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Type</label>
                <select value={form.bill_type} onChange={e => setForm({ ...form, bill_type: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none">
                  <option value="sale">Sale</option>
                  <option value="purchase">Purchase</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Select Site</label>
                <select value={form.site_id} onChange={e => handleSiteSelect(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none">
                  <option value="">Select Site</option>
                  {sites.map(s => <option key={s.id} value={s.id}>{s.site_name}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Truck Number</label>
                <select required value={form.truck_id} onChange={e => setForm({ ...form, truck_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none">
                  <option value="">Select Truck</option>
                  {trucks.map(t => <option key={t.id} value={t.id}>{t.truck_number} ({t.wheels}W)</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Select Carting Material</label>
                <select value={form.carting_material_id} onChange={e => handleCartingMaterialSelect(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none">
                  <option value="">Select Material</option>
                  {cartingMaterials.map(m => <option key={m.id} value={m.id}>{m.material_name} - {m.load_party_name || 'No Party'}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Material Name</label>
                <input type="text" required value={form.material_name} onChange={e => setForm({ ...form, material_name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Load Party</label>
                <input type="text" value={form.load_party} onChange={e => setForm({ ...form, load_party: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Bhadu Per Ton</label>
                <input type="number" step="0.01" value={form.bhadu_per_ton} onChange={e => setForm({ ...form, bhadu_per_ton: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Location</label>
                <input type="text" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Royalty Number</label>
                <input type="text" value={form.royalty_number} onChange={e => setForm({ ...form, royalty_number: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Gross Weight (Kg)</label>
                <input type="number" step="0.01" value={form.gross_weight_kg} onChange={e => setForm({ ...form, gross_weight_kg: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Tare Weight (Kg)</label>
                <input type="number" step="0.01" value={form.tare_weight_kg} onChange={e => setForm({ ...form, tare_weight_kg: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Net Weight (Ton)</label>
                <input type="text" readOnly value={netTon.toFixed(3)}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-slate-700 font-medium" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Royalty Tons</label>
                <input type="number" step="0.001" value={form.royalty_ton} onChange={e => setForm({ ...form, royalty_ton: e.target.value })}
                  placeholder={netTon.toFixed(3)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-lg">
              <div>
                <p className="text-sm text-slate-500">Bhadu Amount</p>
                <p className="text-lg font-semibold text-slate-800">Rs. {bhaduAmount.toLocaleString('en-IN')}</p>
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
                <p className="text-lg font-bold text-sky-700">Rs. {totalAmount.toLocaleString('en-IN')}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="px-6 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors font-medium">{editingId ? 'Update' : 'Submit'}</button>
              <button type="button" onClick={resetForm} className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Payment Modal */}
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
              placeholder="Payment amount" className="w-full px-3 py-2 border border-slate-300 rounded-lg mb-4 outline-none focus:ring-2 focus:ring-sky-500" />
            <div className="flex gap-3">
              <button onClick={handlePayment} className="px-6 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors font-medium">Submit</button>
              <button onClick={() => { const bill = bills.find(b => b.id === showPayment); if (bill) setPaymentAmount(String(Number(bill.pending_amount))); }} className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium">Full Payment</button>
              <button onClick={() => { setShowPayment(null); setPaymentAmount(''); }} className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Bills Table */}
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Bill#</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Type</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Date</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Site</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Material</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Load Party</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Location</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Truck</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Net(Ton)</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Total</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Pending</th>
                <th className="text-center px-3 py-3 text-xs font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={12} className="text-center py-8 text-slate-400">Loading...</td></tr>
              ) : bills.length === 0 ? (
                <tr><td colSpan={12} className="text-center py-8 text-slate-400">No bills yet</td></tr>
              ) : bills.map(b => (
                <tr key={b.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-3 py-2.5 font-medium text-slate-800 text-sm">{b.bill_number}</td>
                  <td className="px-3 py-2.5 text-sm">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold ${b.bill_type === 'sale' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                      {b.bill_type === 'sale' ? 'SALE' : 'PURCHASE'}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-sm text-slate-600">{b.date || '-'}</td>
                  <td className="px-3 py-2.5 text-sm text-slate-700">{b.site_name || '-'}</td>
                  <td className="px-3 py-2.5 text-sm text-slate-700">{b.material_name || '-'}</td>
                  <td className="px-3 py-2.5 text-sm text-slate-700">{b.load_party || '-'}</td>
                  <td className="px-3 py-2.5 text-sm text-slate-700">{b.location || '-'}</td>
                  <td className="px-3 py-2.5 text-sm text-slate-700">{b.truck_number || '-'}</td>
                  <td className="px-3 py-2.5 text-sm text-right text-slate-700">{Number(b.net_weight_ton).toFixed(3)}</td>
                  <td className="px-3 py-2.5 text-sm text-right font-medium text-slate-800">Rs. {Number(b.total_amount).toLocaleString('en-IN')}</td>
                  <td className="px-3 py-2.5 text-sm text-right font-medium text-red-600">Rs. {Number(b.pending_amount).toLocaleString('en-IN')}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => printBill(b, true)} title="Color Print" className="p-1 text-sky-600 hover:bg-sky-50 rounded transition-colors"><Printer size={14} /></button>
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
