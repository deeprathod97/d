import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Printer, Pencil, Trash2, CreditCard, X, Receipt, Fuel } from 'lucide-react';

interface PetrolPump { id: string; pump_name: string; mobile_number: string; address: string }
interface FuelBill {
  id: string;
  bill_number: string;
  date: string;
  petrol_pump_name: string;
  fuel_type: string;
  total_liters: number;
  per_liter_price: number;
  fuel_amount: number;
  vehicle_number: string;
  notes: string;
  total_amount: number;
  payment_amount: number;
  pending_amount: number;
}

const COMPANY_LOGO = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgYsSJBdfMbp8INQVweoz67W9awWv6rkIKJR_UQqf84nnP4z0EjOavdL5q58jJTEbmL1A-Yv2TjEjcHp6BEO0f0jodup8OKvugQMn4DJAwmJ7UodjvSBuoWKYcKHjUDy07f17ObzH6Mc7xDRBa7PqSDNsiJQ7gZ_1MH0yqjYozuqvOfzeHjxWmKGOKtOReB/s320/WhatsApp_Image_2026-03-08_at_8.07.12_PM-removebg-preview.png';

export default function FuelBill() {
  const [bills, setBills] = useState<FuelBill[]>([]);
  const [pumps, setPumps] = useState<PetrolPump[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showPayment, setShowPayment] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [nextBillNo, setNextBillNo] = useState('0000');

  const [form, setForm] = useState({
    bill_number: '', date: new Date().toISOString().split('T')[0],
    petrol_pump_name: '', fuel_type: 'diesel',
    total_liters: '', per_liter_price: '',
    vehicle_number: '', notes: '',
  });

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    const [billsRes, pumpRes] = await Promise.all([
      supabase.from('fuel_bills').select('*').order('created_at', { ascending: false }),
      supabase.from('petrol_pumps').select('*').order('pump_name'),
    ]);
    setBills(billsRes.data || []);
    setPumps(pumpRes.data || []);
    const maxBill = (billsRes.data || []).reduce((max, b) => {
      const n = parseInt(b.bill_number, 10);
      return n > max ? n : max;
    }, -1);
    setNextBillNo(String(maxBill + 1).padStart(4, '0'));
    setLoading(false);
  }

  function resetForm() {
    setForm({
      bill_number: nextBillNo, date: new Date().toISOString().split('T')[0],
      petrol_pump_name: '', fuel_type: 'diesel',
      total_liters: '', per_liter_price: '',
      vehicle_number: '', notes: '',
    });
    setShowForm(false);
    setEditingId(null);
  }

  function startEdit(b: FuelBill) {
    setForm({
      bill_number: b.bill_number, date: b.date || new Date().toISOString().split('T')[0],
      petrol_pump_name: b.petrol_pump_name || '', fuel_type: b.fuel_type || 'diesel',
      total_liters: String(b.total_liters), per_liter_price: String(b.per_liter_price),
      vehicle_number: b.vehicle_number || '', notes: b.notes || '',
    });
    setEditingId(b.id);
    setShowForm(true);
  }

  function calcFields() {
    const totalLiters = parseFloat(form.total_liters) || 0;
    const perLiterPrice = parseFloat(form.per_liter_price) || 0;
    const fuelAmount = totalLiters * perLiterPrice;
    return { totalLiters, perLiterPrice, fuelAmount };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const { totalLiters, perLiterPrice, fuelAmount } = calcFields();
    const payload = {
      bill_number: form.bill_number,
      date: form.date,
      petrol_pump_name: form.petrol_pump_name,
      fuel_type: form.fuel_type,
      total_liters: totalLiters,
      per_liter_price: perLiterPrice,
      fuel_amount: fuelAmount,
      vehicle_number: form.vehicle_number,
      notes: form.notes,
      total_amount: fuelAmount,
    };
    if (editingId) {
      await supabase.from('fuel_bills').update(payload).eq('id', editingId);
    } else {
      await supabase.from('fuel_bills').insert({ ...payload, payment_amount: 0, pending_amount: fuelAmount });
    }
    resetForm();
    fetchAll();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this bill?')) return;
    await supabase.from('fuel_bills').delete().eq('id', id);
    fetchAll();
  }

  async function handlePayment() {
    if (!showPayment || !paymentAmount) return;
    const bill = bills.find(b => b.id === showPayment);
    if (!bill) return;
    const newPayment = Number(bill.payment_amount) + parseFloat(paymentAmount);
    const newPending = Number(bill.total_amount) - newPayment;
    await supabase.from('fuel_bills').update({ payment_amount: newPayment, pending_amount: newPending }).eq('id', showPayment);
    setShowPayment(null);
    setPaymentAmount('');
    fetchAll();
  }

  function printBill(bill: FuelBill) {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`<!DOCTYPE html><html><head><title>Fuel Bill #${bill.bill_number}</title>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: Arial, sans-serif; width: 210mm; margin: 0 auto; padding: 10mm; }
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
    <div class="bill-title">FUEL BILL</div>
    <table>
      <tr><th>Bill No</th><td>${bill.bill_number}</td><th>Date</th><td>${bill.date || ''}</td></tr>
    </table>
    <table>
      <tr><th>Petrol Pump</th><td>${bill.petrol_pump_name || ''}</td><th>Fuel Type</th><td>${bill.fuel_type === 'petrol' ? 'Petrol' : 'Diesel'}</td></tr>
      <tr><th>Vehicle Number</th><td>${bill.vehicle_number || ''}</td><th>Notes</th><td>${bill.notes || ''}</td></tr>
    </table>
    <table>
      <tr><th>Total Liters</th><th>Per Liter Price</th><th>Fuel Amount</th></tr>
      <tr><td>${Number(bill.total_liters).toFixed(3)} L</td><td>Rs. ${Number(bill.per_liter_price).toLocaleString('en-IN')}</td><td>Rs. ${Number(bill.fuel_amount).toLocaleString('en-IN')}</td></tr>
    </table>
    <table>
      <tr class="amount-row"><th>Total Amount</th><td>Rs. ${Number(bill.total_amount).toLocaleString('en-IN')}</td></tr>
      <tr><th>Payment</th><td>Rs. ${Number(bill.payment_amount).toLocaleString('en-IN')}</td></tr>
      <tr><th>Pending</th><td>Rs. ${Number(bill.pending_amount).toLocaleString('en-IN')}</td></tr>
    </table>
    <div class="footer">
      <div class="signature">Party Signature</div>
      <div class="signature">Authorized Signatory</div>
    </div>
    <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    printWindow.document.close();
  }

  function printSlip(bill: FuelBill) {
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
    <div class="header"><h1>D ROCK SAND PVT LTD</h1><p>FUEL SLIP</p></div>
    <div class="row"><span class="label">Bill#</span><span>${bill.bill_number}</span></div>
    <div class="row"><span class="label">Date</span><span>${bill.date || ''}</span></div>
    <div class="row"><span class="label">Pump</span><span>${bill.petrol_pump_name || ''}</span></div>
    <div class="row"><span class="label">Type</span><span>${bill.fuel_type === 'petrol' ? 'Petrol' : 'Diesel'}</span></div>
    <div class="row"><span class="label">Vehicle</span><span>${bill.vehicle_number || ''}</span></div>
    <div class="row"><span class="label">Liters</span><span>${Number(bill.total_liters).toFixed(3)} L</span></div>
    <div class="row"><span class="label">Price/L</span><span>Rs. ${Number(bill.per_liter_price).toLocaleString('en-IN')}</span></div>
    <div class="total">TOTAL: Rs. ${Number(bill.total_amount).toLocaleString('en-IN')}</div>
    <div class="row"><span class="label">Paid</span><span>Rs. ${Number(bill.payment_amount).toLocaleString('en-IN')}</span></div>
    <div class="row"><span class="label">Pending</span><span>Rs. ${Number(bill.pending_amount).toLocaleString('en-IN')}</span></div>
    <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    printWindow.document.close();
  }

  const { totalLiters, perLiterPrice, fuelAmount } = calcFields();
  const totalBills = bills.length;
  const totalAmountSum = bills.reduce((s, b) => s + Number(b.total_amount), 0);
  const totalLitersSum = bills.reduce((s, b) => s + Number(b.total_liters), 0);
  const totalPending = bills.reduce((s, b) => s + Number(b.pending_amount), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-100 rounded-lg"><Fuel className="text-orange-600" size={24} /></div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Fuel Bill</h2>
            <p className="text-sm text-slate-500">Diesel & petrol billing</p>
          </div>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium shadow-sm">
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
          <p className="text-2xl font-bold text-orange-700">Rs. {totalAmountSum.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Liters</p>
          <p className="text-2xl font-bold text-slate-800">{totalLitersSum.toFixed(3)} L</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Pending Amount</p>
          <p className="text-2xl font-bold text-red-600">Rs. {totalPending.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-700">{editingId ? 'Edit Fuel Bill' : 'New Fuel Bill'}</h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Bill Number</label>
                <input type="text" required value={form.bill_number} onChange={e => setForm({ ...form, bill_number: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Date</label>
                <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Petrol Pump Name</label>
                <select required value={form.petrol_pump_name} onChange={e => setForm({ ...form, petrol_pump_name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none">
                  <option value="">Select Petrol Pump</option>
                  {pumps.map(p => <option key={p.id} value={p.pump_name}>{p.pump_name} - {p.mobile_number}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Fuel Type</label>
                <select value={form.fuel_type} onChange={e => setForm({ ...form, fuel_type: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none">
                  <option value="diesel">Diesel</option>
                  <option value="petrol">Petrol</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Total Liters</label>
                <input type="number" step="0.001" value={form.total_liters} onChange={e => setForm({ ...form, total_liters: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Per Liter Price</label>
                <input type="number" step="0.01" value={form.per_liter_price} onChange={e => setForm({ ...form, per_liter_price: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Vehicle Number</label>
                <input type="text" value={form.vehicle_number} onChange={e => setForm({ ...form, vehicle_number: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Notes</label>
                <input type="text" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none" />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-orange-50 p-4 rounded-lg">
              <div>
                <p className="text-sm text-slate-500">Total Liters</p>
                <p className="text-lg font-semibold text-slate-800">{totalLiters.toFixed(3)} L</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Per Liter Price</p>
                <p className="text-lg font-semibold text-slate-800">Rs. {perLiterPrice.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Fuel Amount</p>
                <p className="text-lg font-bold text-orange-700">Rs. {fuelAmount.toLocaleString('en-IN')}</p>
              </div>
              <div className="flex items-end">
                <p className="text-xs text-slate-400">Amount = Liters x Price/Liter</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button type="submit" className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium">{editingId ? 'Update' : 'Submit'}</button>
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
              placeholder="Payment amount" className="w-full px-3 py-2 border border-slate-300 rounded-lg mb-4 outline-none focus:ring-2 focus:ring-orange-500" />
            <div className="flex gap-3">
              <button onClick={handlePayment} className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium">Submit</button>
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
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Bill#</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Date</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Pump</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Type</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Vehicle</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Liters</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Price/L</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Total</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Pending</th>
                <th className="text-center px-3 py-3 text-xs font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={10} className="text-center py-8 text-slate-400">Loading...</td></tr>
              ) : bills.length === 0 ? (
                <tr><td colSpan={10} className="text-center py-8 text-slate-400">No bills yet</td></tr>
              ) : bills.map(b => (
                <tr key={b.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-3 py-2.5 font-medium text-slate-800 text-sm">{b.bill_number}</td>
                  <td className="px-3 py-2.5 text-sm text-slate-600">{b.date || '-'}</td>
                  <td className="px-3 py-2.5 text-sm text-slate-700">{b.petrol_pump_name || '-'}</td>
                  <td className="px-3 py-2.5 text-sm">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${b.fuel_type === 'petrol' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                      {b.fuel_type === 'petrol' ? 'Petrol' : 'Diesel'}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-sm text-slate-700">{b.vehicle_number || '-'}</td>
                  <td className="px-3 py-2.5 text-sm text-right text-slate-700">{Number(b.total_liters).toFixed(3)}</td>
                  <td className="px-3 py-2.5 text-sm text-right text-slate-700">Rs. {Number(b.per_liter_price).toLocaleString('en-IN')}</td>
                  <td className="px-3 py-2.5 text-sm text-right font-medium text-slate-800">Rs. {Number(b.total_amount).toLocaleString('en-IN')}</td>
                  <td className="px-3 py-2.5 text-sm text-right font-medium text-red-600">Rs. {Number(b.pending_amount).toLocaleString('en-IN')}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => printBill(b)} title="Print Bill" className="p-1 text-slate-600 hover:bg-slate-100 rounded transition-colors"><Printer size={14} /></button>
                      <button onClick={() => printSlip(b)} title="Print Slip" className="p-1 text-amber-600 hover:bg-amber-50 rounded transition-colors"><Receipt size={14} /></button>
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
