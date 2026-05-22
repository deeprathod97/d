import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Printer, Pencil, Trash2, X, ClipboardList } from 'lucide-react';

interface PurchaseOrder {
  id: string;
  order_number: string;
  date: string;
  customer_name: string;
  mobile_number: string;
  address: string;
  gst_number: string;
  material_name: string;
  per_ton_price: number;
  order_tons: number;
  total_amount: number;
}

const COMPANY_LOGO = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgYsSJBdfMbp8INQVweoz67W9awWv6rkIKJR_UQqf84nnP4z0EjOavdL5q58jJTEbmL1A-Yv2TjEjcHp6BEO0f0jodup8OKvugQMn4DJAwmJ7UodjvSBuoWKYcKHjUDy07f17ObzH6Mc7xDRBa7PqSDNsiJQ7gZ_1MH0yqjYozuqvOfzeHjxWmKGOKtOReB/s320/WhatsApp_Image_2026-03-08_at_8.07.12_PM-removebg-preview.png';

export default function PurchaseOrder() {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nextOrderNo, setNextOrderNo] = useState('001');

  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    date: today,
    customer_name: '',
    mobile_number: '',
    address: '',
    gst_number: '',
    material_name: '',
    per_ton_price: 0,
    order_tons: 0,
  });

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    const { data } = await supabase.from('purchase_orders').select('*').order('date', { ascending: false });
    setOrders(data || []);
    if (data && data.length > 0) {
      const maxNum = data.reduce((max, o) => {
        const n = parseInt(o.order_number.replace('PO-', ''), 10) || 0;
        return n > max ? n : max;
      }, 0);
      setNextOrderNo(String(maxNum + 1).padStart(3, '0'));
    } else {
      setNextOrderNo('001');
    }
    setLoading(false);
  }

  function resetForm() {
    setForm({ date: today, customer_name: '', mobile_number: '', address: '', gst_number: '', material_name: '', per_ton_price: 0, order_tons: 0 });
    setShowForm(false);
    setEditingId(null);
  }

  function startEdit(o: PurchaseOrder) {
    setForm({
      date: o.date,
      customer_name: o.customer_name,
      mobile_number: o.mobile_number,
      address: o.address,
      gst_number: o.gst_number,
      material_name: o.material_name,
      per_ton_price: Number(o.per_ton_price),
      order_tons: Number(o.order_tons),
    });
    setEditingId(o.id);
    setShowForm(true);
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const total = form.per_ton_price * form.order_tons;
    if (editingId) {
      await supabase.from('purchase_orders').update({ ...form, total_amount: total }).eq('id', editingId);
    } else {
      const orderNum = `PO-${nextOrderNo}`;
      await supabase.from('purchase_orders').insert({ ...form, order_number: orderNum, total_amount: total });
    }
    resetForm();
    fetchAll();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this purchase order?')) return;
    await supabase.from('purchase_orders').delete().eq('id', id);
    fetchAll();
  }

  const totalAmount = orders.reduce((s, o) => s + Number(o.total_amount), 0);
  const totalTons = orders.reduce((s, o) => s + Number(o.order_tons), 0);

  function handlePrintOrder(o: PurchaseOrder) {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`<!DOCTYPE html><html><head><title>Purchase Order - ${o.order_number}</title>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: Arial, sans-serif; width: 210mm; margin: 0 auto; padding: 10mm; }
      .header { text-align: center; border-bottom: 3px solid #333; padding-bottom: 12px; margin-bottom: 15px; }
      .header img { width: 70px; height: 70px; }
      .header h1 { font-size: 22px; margin: 6px 0; letter-spacing: 1px; }
      .header p { font-size: 11px; color: #555; }
      .order-title { text-align: center; font-size: 18px; font-weight: bold; margin: 15px 0; border: 2px solid #333; padding: 6px; background: #f5f5f5; }
      .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 15px 0; font-size: 13px; }
      .info-grid .label { font-weight: bold; color: #333; }
      .info-grid .value { color: #555; }
      .divider { border-top: 1px solid #ccc; margin: 10px 0; }
      table { width: 100%; border-collapse: collapse; margin: 15px 0; }
      table th { background: #f0f0f0; border: 1px solid #333; padding: 8px 10px; font-size: 13px; text-align: left; }
      table td { border: 1px solid #333; padding: 8px 10px; font-size: 13px; }
      .total-section { margin-top: 10px; text-align: right; font-size: 16px; font-weight: bold; border-top: 2px solid #333; padding-top: 10px; }
      .footer { margin-top: 40px; display: flex; justify-content: space-between; font-size: 12px; color: #777; }
      .signature { border-top: 1px solid #333; padding-top: 5px; width: 180px; text-align: center; font-size: 12px; }
      @media print { body { margin: 0; padding: 10mm; } }
    </style></head><body>
    <div class="header">
      <img src="${COMPANY_LOGO}" alt="Logo" />
      <h1>D ROCK SAND PVT LTD</h1>
      <p>JASWANTGADH (BHEMAL) | GST: 24NTF192Q7GM1Z</p>
      <p>Mr. Deep Bhai Rathod (9737468847) | Mr. Vinod Bhai Rathod (6354152897)</p>
    </div>
    <div class="order-title">PURCHASE ORDER</div>

    <div class="info-grid">
      <div><span class="label">Order No:</span> <span class="value">${o.order_number}</span></div>
      <div><span class="label">Date:</span> <span class="value">${o.date}</span></div>
      <div><span class="label">Customer Name:</span> <span class="value">${o.customer_name}</span></div>
      <div><span class="label">Mobile:</span> <span class="value">${o.mobile_number || '-'}</span></div>
      <div><span class="label">GST No:</span> <span class="value">${o.gst_number || '-'}</span></div>
      <div><span class="label">Address:</span> <span class="value">${o.address || '-'}</span></div>
    </div>

    <div class="divider"></div>

    <table>
      <thead>
        <tr>
          <th style="text-align:center">#</th>
          <th>Description</th>
          <th style="text-align:right">Rate / Ton</th>
          <th style="text-align:right">Quantity (Tons)</th>
          <th style="text-align:right">Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="text-align:center">1</td>
          <td>${o.material_name}</td>
          <td style="text-align:right">Rs. ${Number(o.per_ton_price).toLocaleString('en-IN')}</td>
          <td style="text-align:right">${Number(o.order_tons).toFixed(3)}</td>
          <td style="text-align:right">Rs. ${Number(o.total_amount).toLocaleString('en-IN')}</td>
        </tr>
      </tbody>
    </table>

    <div class="total-section">
      Total Amount: Rs. ${Number(o.total_amount).toLocaleString('en-IN')}
    </div>

    <div class="footer">
      <div class="signature">Authorized Signature</div>
      <div class="signature">Customer Signature</div>
    </div>

    <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    printWindow.document.close();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-teal-100 rounded-lg"><ClipboardList className="text-teal-700" size={24} /></div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Purchase Orders</h2>
            <p className="text-sm text-slate-500">Create and manage purchase orders</p>
          </div>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium shadow-sm">
          <Plus size={18} /> New Order
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-700">{editingId ? 'Edit Purchase Order' : 'New Purchase Order'}</h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Date</label>
                <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Customer Name</label>
                <input type="text" required value={form.customer_name} onChange={e => setForm({ ...form, customer_name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" />
              </div>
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
                <label className="block text-sm font-medium text-slate-600 mb-1">GST Number</label>
                <input type="text" value={form.gst_number} onChange={e => setForm({ ...form, gst_number: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Material Name</label>
                <input type="text" required value={form.material_name} onChange={e => setForm({ ...form, material_name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Per Ton Price (Rs.)</label>
                <input type="number" min="0" required value={form.per_ton_price} onChange={e => setForm({ ...form, per_ton_price: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Order Tons</label>
                <input type="number" min="0" step="0.001" required value={form.order_tons} onChange={e => setForm({ ...form, order_tons: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Total Amount</label>
                <div className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-right font-bold text-teal-700">
                  Rs. {(form.per_ton_price * form.order_tons).toLocaleString('en-IN')}
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium">{editingId ? 'Update' : 'Submit'}</button>
              <button type="button" onClick={resetForm} className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Orders</p>
          <p className="text-2xl font-bold text-slate-800">{orders.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Amount</p>
          <p className="text-2xl font-bold text-teal-700">Rs. {totalAmount.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Tons</p>
          <p className="text-2xl font-bold text-slate-800">{totalTons.toFixed(3)}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Next Order No</p>
          <p className="text-2xl font-bold text-slate-800">PO-{nextOrderNo}</p>
        </div>
      </div>

      {/* Orders List */}
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-center px-3 py-3 text-xs font-semibold text-slate-600">#</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Order No</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Date</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Customer</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Mobile</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">GST No</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Material</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Price/Ton</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Tons</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Amount</th>
                <th className="text-center px-3 py-3 text-xs font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={11} className="text-center py-8 text-slate-400">Loading...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={11} className="text-center py-8 text-slate-400">No purchase orders yet</td></tr>
              ) : orders.map((o, i) => (
                <tr key={o.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-3 py-2.5 text-sm text-slate-500 text-center">{i + 1}</td>
                  <td className="px-3 py-2.5 text-sm font-bold text-teal-700">{o.order_number}</td>
                  <td className="px-3 py-2.5 text-sm text-slate-600">{o.date}</td>
                  <td className="px-3 py-2.5 text-sm font-medium text-slate-800">{o.customer_name}</td>
                  <td className="px-3 py-2.5 text-sm text-slate-600">{o.mobile_number || '-'}</td>
                  <td className="px-3 py-2.5 text-sm text-slate-600">{o.gst_number || '-'}</td>
                  <td className="px-3 py-2.5 text-sm text-slate-700">{o.material_name}</td>
                  <td className="px-3 py-2.5 text-sm text-right text-slate-700">Rs. {Number(o.per_ton_price).toLocaleString('en-IN')}</td>
                  <td className="px-3 py-2.5 text-sm text-right text-slate-700">{Number(o.order_tons).toFixed(3)}</td>
                  <td className="px-3 py-2.5 text-sm text-right font-medium text-slate-800">Rs. {Number(o.total_amount).toLocaleString('en-IN')}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => handlePrintOrder(o)} title="Print" className="p-1 text-teal-600 hover:bg-teal-50 rounded transition-colors"><Printer size={14} /></button>
                      <button onClick={() => startEdit(o)} title="Edit" className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"><Pencil size={14} /></button>
                      <button onClick={() => handleDelete(o.id)} title="Delete" className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {orders.length > 0 && (
                <tr className="bg-slate-50 border-t-2 border-slate-300">
                  <td colSpan={8} className="px-3 py-3 text-sm font-bold text-slate-800 text-right">TOTAL</td>
                  <td className="px-3 py-3 text-sm font-bold text-slate-800 text-right">{totalTons.toFixed(3)}</td>
                  <td className="px-3 py-3 text-sm font-bold text-teal-700 text-right">Rs. {totalAmount.toLocaleString('en-IN')}</td>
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
