import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Pencil, Trash2, Truck as TruckIcon, X } from 'lucide-react';

interface Truck {
  id: string;
  truck_number: string;
  code_number: string;
  wheels: number;
}

export default function TruckManagement() {
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ truck_number: '', code_number: '', wheels: '6' });

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    const { data } = await supabase.from('trucks').select('*').order('truck_number');
    setTrucks(data || []);
    setLoading(false);
  }

  function resetForm() {
    setForm({ truck_number: '', code_number: '', wheels: '6' });
    setShowForm(false);
    setEditingId(null);
  }

  function startEdit(t: Truck) {
    setForm({ truck_number: t.truck_number, code_number: t.code_number, wheels: String(t.wheels) });
    setEditingId(t.id);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = { truck_number: form.truck_number, code_number: form.code_number, wheels: parseInt(form.wheels) || 6 };
    if (editingId) {
      await supabase.from('trucks').update(payload).eq('id', editingId);
    } else {
      await supabase.from('trucks').insert(payload);
    }
    resetForm();
    fetchAll();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this truck?')) return;
    await supabase.from('trucks').delete().eq('id', id);
    fetchAll();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg"><TruckIcon className="text-blue-600" size={24} /></div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Trucks</h2>
            <p className="text-sm text-slate-500">Manage truck fleet records</p>
          </div>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm">
          <Plus size={18} /> Add Truck
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-700">{editingId ? 'Edit Truck' : 'New Truck'}</h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Truck Number</label>
                <input type="text" required value={form.truck_number} onChange={e => setForm({ ...form, truck_number: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Code Number</label>
                <input type="text" value={form.code_number} onChange={e => setForm({ ...form, code_number: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Wheels</label>
                <select value={form.wheels} onChange={e => setForm({ ...form, wheels: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                  <option value="0">0 Wheeler</option>
                  <option value="4">4 Wheeler</option>
                  <option value="6">6 Wheeler</option>
                  <option value="8">8 Wheeler</option>
                  <option value="10">10 Wheeler</option>
                  <option value="12">12 Wheeler</option>
                  <option value="14">14 Wheeler</option>
                  <option value="16">16 Wheeler</option>
                  <option value="18">18 Wheeler</option>
                  <option value="22">22Wheeler</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">{editingId ? 'Update' : 'Submit'}</button>
              <button type="button" onClick={resetForm} className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Truck Number</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Code Number</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-600">Wheels</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="text-center py-8 text-slate-400">Loading...</td></tr>
              ) : trucks.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-8 text-slate-400">No trucks yet</td></tr>
              ) : trucks.map(t => (
                <tr key={t.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-2.5 font-medium text-slate-800 text-sm">{t.truck_number}</td>
                  <td className="px-4 py-2.5 text-sm text-slate-600">{t.code_number || '-'}</td>
                  <td className="px-4 py-2.5 text-sm text-center text-slate-700">{t.wheels}W</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => startEdit(t)} title="Edit" className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"><Pencil size={14} /></button>
                      <button onClick={() => handleDelete(t.id)} title="Delete" className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 size={14} /></button>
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
