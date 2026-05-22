import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Pencil, Trash2, Layers, X } from 'lucide-react';

interface Grade {
  id: string;
  grade_name: string;
  price_per_ton: number;
  carting_bhada: number;
}

export default function BituminousGradeManagement() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ grade_name: '', price_per_ton: '', carting_bhada: '' });

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    const { data } = await supabase.from('bituminous_grades').select('*').order('grade_name');
    setGrades(data || []);
    setLoading(false);
  }

  function resetForm() {
    setForm({ grade_name: '', price_per_ton: '', carting_bhada: '' });
    setShowForm(false);
    setEditingId(null);
  }

  function startEdit(g: Grade) {
    setForm({ grade_name: g.grade_name, price_per_ton: String(g.price_per_ton), carting_bhada: String(g.carting_bhada) });
    setEditingId(g.id);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = { grade_name: form.grade_name, price_per_ton: parseFloat(form.price_per_ton) || 0, carting_bhada: parseFloat(form.carting_bhada) || 0 };
    if (editingId) {
      await supabase.from('bituminous_grades').update(payload).eq('id', editingId);
    } else {
      await supabase.from('bituminous_grades').insert(payload);
    }
    resetForm();
    fetchAll();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this grade?')) return;
    await supabase.from('bituminous_grades').delete().eq('id', id);
    fetchAll();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-100 rounded-lg"><Layers className="text-orange-600" size={24} /></div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Bituminous Grades</h2>
            <p className="text-sm text-slate-500">Manage bituminous grade types & pricing</p>
          </div>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium shadow-sm">
          <Plus size={18} /> Add Grade
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-700">{editingId ? 'Edit Grade' : 'New Grade'}</h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Grade Name</label>
                <input type="text" required value={form.grade_name} onChange={e => setForm({ ...form, grade_name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Price Per Ton</label>
                <input type="number" step="0.01" required value={form.price_per_ton} onChange={e => setForm({ ...form, price_per_ton: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Carting Bhada</label>
                <input type="number" step="0.01" value={form.carting_bhada} onChange={e => setForm({ ...form, carting_bhada: e.target.value })}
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
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Grade Name</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-600">Price/Ton</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-600">Carting Bhada</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="text-center py-8 text-slate-400">Loading...</td></tr>
              ) : grades.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-8 text-slate-400">No grades yet</td></tr>
              ) : grades.map(g => (
                <tr key={g.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-2.5 font-medium text-slate-800 text-sm">{g.grade_name}</td>
                  <td className="px-4 py-2.5 text-sm text-right text-slate-700">Rs. {Number(g.price_per_ton).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-2.5 text-sm text-right text-slate-700">Rs. {Number(g.carting_bhada).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => startEdit(g)} title="Edit" className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"><Pencil size={14} /></button>
                      <button onClick={() => handleDelete(g.id)} title="Delete" className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 size={14} /></button>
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
