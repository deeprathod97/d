import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Pencil, Trash2, X, MapPin } from 'lucide-react';

interface CartingMaterial {
  id: string;
  material_name: string;
  load_party_name: string;
  location: string;
  per_km_price: number;
  total_km: number;
  total_carting_bhadu: number;
}

export default function CartingMaterial() {
  const [materials, setMaterials] = useState<CartingMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    material_name: '',
    load_party_name: '',
    location: '',
    per_km_price: 0,
    total_km: 0,
  });

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    const { data } = await supabase.from('carting_materials').select('*').order('material_name');
    setMaterials(data || []);
    setLoading(false);
  }

  function resetForm() {
    setForm({ material_name: '', load_party_name: '', location: '', per_km_price: 0, total_km: 0 });
    setShowForm(false);
    setEditingId(null);
  }

  function startEdit(m: CartingMaterial) {
    setForm({
      material_name: m.material_name,
      load_party_name: m.load_party_name,
      location: m.location,
      per_km_price: Number(m.per_km_price),
      total_km: Number(m.total_km),
    });
    setEditingId(m.id);
    setShowForm(true);
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const totalCartingBhadu = form.per_km_price * form.total_km;
    if (editingId) {
      await supabase.from('carting_materials').update({ ...form, total_carting_bhadu: totalCartingBhadu }).eq('id', editingId);
    } else {
      await supabase.from('carting_materials').insert({ ...form, total_carting_bhadu: totalCartingBhadu });
    }
    resetForm();
    fetchAll();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this carting material?')) return;
    await supabase.from('carting_materials').delete().eq('id', id);
    fetchAll();
  }

  const calculatedBhadu = form.per_km_price * form.total_km;
  const totalBhadu = materials.reduce((s, m) => s + Number(m.total_carting_bhadu), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-sky-100 rounded-lg"><MapPin className="text-sky-700" size={24} /></div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Carting Material Details</h2>
            <p className="text-sm text-slate-500">Manage carting materials with km-based calculation</p>
          </div>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2.5 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors font-medium shadow-sm">
          <Plus size={18} /> Add Material
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-700">{editingId ? 'Edit Carting Material' : 'New Carting Material'}</h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Material Name</label>
                <input type="text" required value={form.material_name} onChange={e => setForm({ ...form, material_name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Load Party Name</label>
                <input type="text" value={form.load_party_name} onChange={e => setForm({ ...form, load_party_name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Location</label>
                <input type="text" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Per KM Price (Rs.)</label>
                <input type="number" min="0" step="0.01" value={form.per_km_price} onChange={e => setForm({ ...form, per_km_price: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Total KM</label>
                <input type="number" min="0" step="0.01" value={form.total_km} onChange={e => setForm({ ...form, total_km: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Total Carting Bhadu</label>
                <div className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-right font-bold text-sky-700">
                  Rs. {calculatedBhadu.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="px-6 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors font-medium">{editingId ? 'Update' : 'Submit'}</button>
              <button type="button" onClick={resetForm} className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Materials</p>
          <p className="text-2xl font-bold text-slate-800">{materials.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Carting Bhadu</p>
          <p className="text-2xl font-bold text-sky-700">Rs. {totalBhadu.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Materials List */}
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-center px-3 py-3 text-xs font-semibold text-slate-600">#</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Material Name</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Load Party</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-slate-600">Location</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Per KM Price</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Total KM</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-slate-600">Total Bhadu</th>
                <th className="text-center px-3 py-3 text-xs font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="text-center py-8 text-slate-400">Loading...</td></tr>
              ) : materials.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-8 text-slate-400">No carting materials yet</td></tr>
              ) : materials.map((m, i) => (
                <tr key={m.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-3 py-2.5 text-sm text-slate-500 text-center">{i + 1}</td>
                  <td className="px-3 py-2.5 text-sm font-medium text-slate-800">{m.material_name}</td>
                  <td className="px-3 py-2.5 text-sm text-slate-600">{m.load_party_name || '-'}</td>
                  <td className="px-3 py-2.5 text-sm text-slate-600">{m.location || '-'}</td>
                  <td className="px-3 py-2.5 text-sm text-right text-slate-700">Rs. {Number(m.per_km_price).toLocaleString('en-IN')}</td>
                  <td className="px-3 py-2.5 text-sm text-right text-slate-700">{Number(m.total_km).toFixed(2)}</td>
                  <td className="px-3 py-2.5 text-sm text-right font-medium text-sky-700">Rs. {Number(m.total_carting_bhadu).toLocaleString('en-IN')}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => startEdit(m)} title="Edit" className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"><Pencil size={14} /></button>
                      <button onClick={() => handleDelete(m.id)} title="Delete" className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {materials.length > 0 && (
                <tr className="bg-slate-50 border-t-2 border-slate-300">
                  <td colSpan={6} className="px-3 py-3 text-sm font-bold text-slate-800 text-right">TOTAL</td>
                  <td className="px-3 py-3 text-sm font-bold text-sky-700 text-right">Rs. {totalBhadu.toLocaleString('en-IN')}</td>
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
