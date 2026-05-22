import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Pencil, Trash2, MapPin, X } from 'lucide-react';

interface Site {
  id: string;
  site_name: string;
  site_number: string;
  site_location: string;
  site_incharge: string;
}

export default function SiteManagement() {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ site_name: '', site_number: '', site_location: '', site_incharge: '' });

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    const { data } = await supabase.from('sites').select('*').order('site_name');
    setSites(data || []);
    setLoading(false);
  }

  function resetForm() {
    setForm({ site_name: '', site_number: '', site_location: '', site_incharge: '' });
    setShowForm(false);
    setEditingId(null);
  }

  function startEdit(s: Site) {
    setForm({ site_name: s.site_name, site_number: s.site_number, site_location: s.site_location, site_incharge: s.site_incharge });
    setEditingId(s.id);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editingId) {
      await supabase.from('sites').update(form).eq('id', editingId);
    } else {
      await supabase.from('sites').insert(form);
    }
    resetForm();
    fetchAll();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this site?')) return;
    await supabase.from('sites').delete().eq('id', id);
    fetchAll();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-100 rounded-lg"><MapPin className="text-emerald-600" size={24} /></div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Sites</h2>
            <p className="text-sm text-slate-500">Manage site / location records</p>
          </div>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium shadow-sm">
          <Plus size={18} /> Add Site
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-700">{editingId ? 'Edit Site' : 'New Site'}</h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Site Name</label>
                <input type="text" required value={form.site_name} onChange={e => setForm({ ...form, site_name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Site Number</label>
                <input type="text" value={form.site_number} onChange={e => setForm({ ...form, site_number: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Site Location</label>
                <input type="text" value={form.site_location} onChange={e => setForm({ ...form, site_location: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Site Incharge</label>
                <input type="text" value={form.site_incharge} onChange={e => setForm({ ...form, site_incharge: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium">{editingId ? 'Update' : 'Submit'}</button>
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
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Site Name</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Number</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Location</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600">Incharge</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center py-8 text-slate-400">Loading...</td></tr>
              ) : sites.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-8 text-slate-400">No sites yet</td></tr>
              ) : sites.map(s => (
                <tr key={s.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-2.5 font-medium text-slate-800 text-sm">{s.site_name}</td>
                  <td className="px-4 py-2.5 text-sm text-slate-600">{s.site_number || '-'}</td>
                  <td className="px-4 py-2.5 text-sm text-slate-600">{s.site_location || '-'}</td>
                  <td className="px-4 py-2.5 text-sm text-slate-600">{s.site_incharge || '-'}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => startEdit(s)} title="Edit" className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"><Pencil size={14} /></button>
                      <button onClick={() => handleDelete(s.id)} title="Delete" className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 size={14} /></button>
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
