import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Printer, Pencil, Trash2, CreditCard, FileText, X } from 'lucide-react';

interface Truck { id: string; truck_number: string; code_number: string; wheels: number }
interface Site { id: string; site_name: string; site_number: string; site_location: string; site_incharge: string }
interface Grade { id: string; grade_name: string; price_per_ton: number; carting_bhada: number }
interface AsphaltBill {
  id: string;
  bill_number: string;
  site_id: string | null;
  site_name: string;
  site_number: string;
  site_location: string;
  site_incharge: string;
  bituminous_grade_id: string | null;
  grade_name: string;
  grade_price_per_ton: number;
  carting_bhada: number;
  truck_id: string | null;
  truck_number: string;
  quantity_ton: number;
  total_amount: number;
  payment_amount: number;
  pending_amount: number;
  date: string;
}

const COMPANY_LOGO = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgYsSJBdfMbp8INQVweoz67W9awWv6rkIKJR_UQqf84nnP4z0EjOavdL5q58jJTEbmL1A-Yv2TjEjcHp6BEO0f0jodup8OKvugQMn4DJAwmJ7UodjvSBuoWKYcKHjUDy07f17ObzH6Mc7xDRBa7PqSDNsiJQ7gZ_1MH0yqjYozuqvOfzeHjxWmKGOKtOReB/s320/WhatsApp_Image_2026-03-08_at_8.07.12_PM-removebg-preview.png';

export default function AsphaltBill() {
  const [bills, setBills] = useState<AsphaltBill[]>([]);
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showPayment, setShowPayment] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [nextBillNo, setNextBillNo] = useState('00000');

  const [form, setForm] = useState({
    bill_number: '', site_id: '', bituminous_grade_id: '', truck_id: '',
    quantity_ton: '', date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    const [billsRes, truckRes, siteRes, gradeRes] = await Promise.all([
      supabase.from('asphalt_bills').select('*').order('created_at', { ascending: false }),
      supabase.from('trucks').select('*').order('truck_number'),
      supabase.from('sites').select('*').order('site_name'),
      supabase.from('bituminous_grades').select('*').order('grade_name'),
    ]);
    setBills(billsRes.data || []);
    setTrucks(truckRes.data || []);
    setSites(siteRes.data || []);
    setGrades(gradeRes.data || []);
    const maxBill = (billsRes.data || []).reduce((max, b) => {
      const n = parseInt(b.bill_number, 10);
      return n > max ? n : max;
    }, -1);
    setNextBillNo(String(maxBill + 1).padStart(5, '0'));
    setLoading(false);
  }

  function resetForm() {
    setForm({ bill_number: nextBillNo, site_id: '', bituminous_grade_id: '', truck_id: '', quantity_ton: '', date: new Date().toISOString().split('T')[0] });
    setShowForm(false);
    setEditingId(null);
  }

  function startEdit(b: AsphaltBill) {
    setForm({
      bill_number: b.bill_number, site_id: b.site_id || '', bituminous_grade_id: b.bituminous_grade_id || '',
      truck_id: b.truck_id || '', quantity_ton: String(b.quantity_ton), date: b.date || new Date().toISOString().split('T')[0],
    });
    setEditingId(b.id);
    setShowForm(true);
  }

  function calcFields() {
    const site = sites.find(s => s.id === form.site_id);
    const grade = grades.find(g => g.id === form.bituminous_grade_id);
    const truck = trucks.find(t => t.id === form.truck_id);
    const qtyTon = parseFloat(form.quantity_ton) || 0;
    const pricePerTon = grade ? Number(grade.price_per_ton) : 0;
    const cartingBhada = grade ? Number(grade.carting_bhada) : 0;
    const totalAmount = (qtyTon * pricePerTon) + (qtyTon * cartingBhada);
    return { qtyTon, pricePerTon, cartingBhada, totalAmount, site, grade, truck };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const { qtyTon, pricePerTon, cartingBhada, totalAmount, site, grade, truck } = calcFields();
    const payload = {
      bill_number: form.bill_number,
      site_id: form.site_id || null,
      site_name: site?.site_name || '',
      site_number: site?.site_number || '',
      site_location: site?.site_location || '',
      site_incharge: site?.site_incharge || '',
      bituminous_grade_id: form.bituminous_grade_id || null,
      grade_name: grade?.grade_name || '',
      grade_price_per_ton: pricePerTon,
      carting_bhada: cartingBhada,
      truck_id: form.truck_id || null,
      truck_number: truck?.truck_number || '',
      quantity_ton: qtyTon,
      total_amount: totalAmount,
      date: form.date,
    };
    if (editingId) {
      await supabase.from('asphalt_bills').update(payload).eq('id', editingId);
    } else {
      await supabase.from('asphalt_bills').insert({ ...payload, payment_amount: 0, pending_amount: totalAmount });
    }
    resetForm();
    fetchAll();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this bill?')) return;
    await supabase.from('asphalt_bills').delete().eq('id', id);
    fetchAll();
  }

  async function handlePayment() {
    if (!showPayment || !paymentAmount) return;
    const bill = bills.find(b => b.id === showPayment);
    if (!bill) return;
    const newPayment = Number(bill.payment_amount) + parseFloat(paymentAmount);
    const newPending = Number(bill.total_amount) - newPayment;
    await supabase.from('asphalt_bills').update({ payment_amount: newPayment, pending_amount: newPending }).eq('id', showPayment);
    setShowPayment(null);
    setPaymentAmount('');
    fetchAll();
  }

  function printBill(bill: AsphaltBill, color: boolean) {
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
    <div class="bill-title">ASPHALT BILL</div>
    <table>
      <tr><th>Bill No</th><td>${bill.bill_number}</td><th>Date</th><td>${bill.date || ''}</td></tr>
    </table>
    <table>
      <tr><th>Site Name</th><td>${bill.site_name || ''}</td><th>Site Number</th><td>${bill.site_number || ''}</td></tr>
      <tr><th>Location</th><td>${bill.site_location || ''}</td><th>Incharge</th><td>${bill.site_incharge || ''}</td></tr>
    </table>
    <table>
      <tr><th>Grade</th><th>Truck No</th><th>Quantity (Ton)</th><th>Price/Ton</th><th>Carting Bhada</th></tr>
      <tr><td>${bill.grade_name || ''}</td><td>${bill.truck_number || ''}</td><td>${Number(bill.quantity_ton).toFixed(3)}</td><td>Rs. ${Number(bill.grade_price_per_ton).toLocaleString('en-IN')}</td><td>Rs. ${Number(bill.carting_bhada).toLocaleString('en-IN')}</td></tr>
    </table>
    <table>
      <tr class="amount-row"><th>Total Amount</th><td colspan="3">Rs. ${Number(bill.total_amount).toLocaleString('en-IN')}</td></tr>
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

  const { qtyTon, pricePerTon, cartingBhada, totalAmount } = calcFields();
  const totalBills = bills.length;
  const totalAmountSum = bills.reduce((s, b) => s + Number(b.total_amount), 0);
  const totalTons = bills.reduce((s, b) => s + Number(b.quantity_ton), 0);
  const totalPending = bills.reduce((s, b) => s + Number(b.pending_amount), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-rose-100 rounded-lg"><FileText className="text-rose-600" size={24} /></div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Asphalt Bill</h2>
            <p className="text-sm text-slate-500">Create & manage asphalt bills</p>
          </div>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2.5 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors font-medium shadow-sm">
          <Plus size={18} /> New Bill
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Bills</p>
          <p className="text-2xl font-bold text-slate-800">{totalBills}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Amount</p>
          <p className="text-2xl font-bold text-rose-700">Rs. {totalAmountSum.toLocaleString('en-IN')}</p>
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
            <h3 className="text-lg font-semibold text-slate-700">{editingId ? 'Edit Bill' : 'New Asphalt Bill'}</h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Bill Number</label>
                <input type="text" required value={form.bill_number} onChange={e => setForm({ ...form, bill_number: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Date</label>
                <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Site</label>
                <select required value={form.site_id} onChange={e => setForm({ ...form, site_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none">
                  <option value="">Select Site</option>
                  {sites.map(s => <option key={s.id} value={s.id}>{s.site_name} - {s.site_location}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Bituminous Grade</label>
                <select required value={form.bituminous_grade_id} onChange={e => setForm({ ...form, bituminous_grade_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none">
                  <option value="">Select Grade</option>
                  {grades.map(g => <option key={g.id} value={g.id}>{g.grade_name} - Rs.{Number(g.price_per_ton).toLocaleString('en-IN')}/ton</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Truck Number</label>
                <select required value={form.truck_id} onChange={e => setForm({ ...form, truck_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none">
                  <option value="">Select Truck</option>
                  {trucks.map(t => <option key={t.id} value={t.id}>{t.truck_number} ({t.wheels}W)</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Quantity (Ton)</label>
                <input type="number" step="0.001" value={form.quantity_ton} onChange={e => setForm({ ...form, quantity_ton: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-lg">
              <div>
                <p className="text-sm text-slate-500">Price/Ton</p>
                <p className="text-lg font-semibold text-slate-800">Rs. {pricePerTon.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Carting Bhada</p>
                <p className="text-lg font-semibold text-slate-800">Rs. {cartingBhada.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Quantity (Ton)</p>
                <p className="text-lg font-semibold text-slate-800">{qtyTon.toFixed(3)}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Amount</p>
                <p className="text-lg font-bold text-rose-700">Rs. {totalAmount.toLocaleString('en-IN')}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="px-6 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors font-medium">{editingId ? 'Update' : 'Submit'}</button>
              <button type="button" onClick={resetForm} className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium">Cancel</button>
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
              placeholder="Payment amount" className="w-full px-3 py-2 border border-slate-300 rounded-lg mb-4 outline-none focus:ring-2 focus:ring-rose-500" />
            <div className="flex gap-3">
              <button onClick={handlePayment} className="px-6 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors font-medium">Submit</button>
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
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Site</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Grade</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Truck</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-600">Qty(Ton)</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-600">Total</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-600">Pending</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="text-center py-8 text-slate-400">Loading...</td></tr>
              ) : bills.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-8 text-slate-400">No bills yet</td></tr>
              ) : bills.map(b => (
                <tr key={b.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-2.5 font-medium text-slate-800 text-sm">{b.bill_number}</td>
                  <td className="px-4 py-2.5 text-sm text-slate-600">{b.date || '-'}</td>
                  <td className="px-4 py-2.5 text-sm text-slate-700">{b.site_name || '-'}</td>
                  <td className="px-4 py-2.5 text-sm text-slate-700">{b.grade_name || '-'}</td>
                  <td className="px-4 py-2.5 text-sm text-slate-700">{b.truck_number || '-'}</td>
                  <td className="px-4 py-2.5 text-sm text-right text-slate-700">{Number(b.quantity_ton).toFixed(3)}</td>
                  <td className="px-4 py-2.5 text-sm text-right font-medium text-slate-800">Rs. {Number(b.total_amount).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-2.5 text-sm text-right font-medium text-red-600">Rs. {Number(b.pending_amount).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => printBill(b, true)} title="Color Print" className="p-1 text-rose-600 hover:bg-rose-50 rounded transition-colors"><Printer size={14} /></button>
                      <button onClick={() => printBill(b, false)} title="B&W Print" className="p-1 text-slate-600 hover:bg-slate-100 rounded transition-colors"><FileText size={14} /></button>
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
