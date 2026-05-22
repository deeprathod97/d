import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Pencil, Trash2, X, Fuel } from 'lucide-react';

interface PetrolPump {
  id: string;
  pump_name: string;
  mobile_number: string;
  address: string;
}

export default function PetrolPumpManagement() {
  const [pumps, setPumps] = useState<PetrolPump[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({ pump_name: '', mobile_number: '', address: '' });

  useEffect(() => { fetchPumps(); }, []);

  async function fetchPumps() {
    const { data } = await supabase.from('petrol_pumps').select('*').order('pump_name');
    setPumps(data || []);
    setLoading(false);
  }

  function resetForm() {
    setForm({ pump_name: '', mobile_number: '', address: '' });
    setShowForm(false);
    setEditingId(null);
  }

  function startEdit(p: PetrolPump) {
    setForm({ pump_name: p.pump_name, mobile_number: p.mobile_number || '', address: p.address || '' });
    setEditingId(p.id);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editingId) {
      await supabase.from('petrol_pumps').update(form).eq('id', editingId);
    } else {
      await supabase.from('petrol_pumps').insert(form);
    }
    resetForm();
    fetchPumps();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this petrol pump?')) return;
    await supabase.from('petrol_pumps').delete().eq('id', id);
    fetchPumps();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-100 rounded-lg"><Fuel className="text-orange-600" size={24} /></div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Petrol Pumps</h2>
            <p className="text-sm text-slate-500">Manage petrol pump details</p>
          </div>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium shadow-sm">
          <Plus size={18} /> Add Pump
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
        <p className="text-sm text-slate-500">Total Petrol Pumps</p>
        <p className="text-2xl font-bold text-slate-800">{pumps.length}</p>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-700">{editingId ? 'Edit Petrol Pump' : 'New Petrol Pump'}</h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Pump Name</label>
                <input type="text" required value={form.pump_name} onChange={e => setForm({ ...form, pump_name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Mobile Number</label>
                <input type="text" value={form.mobile_number} onChange={e => setForm({ ...form, mobile_number: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Address</label>
                <input type="text" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none" />
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium">{editingId ? 'Update' : 'Submit'}</button>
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
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">#</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Pump Name</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Mobile Number</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Address</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center py-8 text-slate-400">Loading...</td></tr>
              ) : pumps.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-8 text-slate-400">No petrol pumps yet</td></tr>
              ) : pumps.map((p, i) => (
                <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-2.5 text-sm text-slate-500">{i + 1}</td>
                  <td className="px-4 py-2.5 text-sm font-medium text-slate-800">{p.pump_name}</td>
                  <td className="px-4 py-2.5 text-sm text-slate-700">{p.mobile_number || '-'}</td>
                  <td className="px-4 py-2.5 text-sm text-slate-700">{p.address || '-'}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => startEdit(p)} title="Edit" className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"><Pencil size={14} /></button>
                      <button onClick={() => handleDelete(p.id)} title="Delete" className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 size={14} /></button>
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
