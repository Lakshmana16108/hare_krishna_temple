import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Edit3, Save, X } from 'lucide-react';
import { adminApi, extractErrorMessage } from '../../services/api';
import { timeToInputValue } from '../../utils/formatters';

const emptyForm = {
  section: 'morning',
  program_time: '07:00',
  title_en: '',
  title_ta: '',
  description_en: '',
  description_ta: '',
  is_prasadam: false,
  is_active: true,
};

export default function SundayTab() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState({ type: '', message: '' });

  const loadPrograms = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getSundayPrograms();
      setPrograms(res.programs || []);
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPrograms();
  }, [loadPrograms]);

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({
      section: item.section,
      program_time: timeToInputValue(item.program_time),
      title_en: item.title_en,
      title_ta: item.title_ta,
      description_en: item.description_en || '',
      description_ta: item.description_ta || '',
      is_prasadam: Boolean(item.is_prasadam),
      is_active: Boolean(item.is_active),
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    try {
      if (editingId) {
        const existing = programs.find((p) => p.id === editingId);
        await adminApi.updateSundayProgram(editingId, {
          ...form,
          sort_order: existing?.sort_order ?? 0,
        });
        setStatus({ type: 'success', message: 'Sunday program item updated.' });
      } else {
        const sectionItems = programs.filter((p) => p.section === form.section);
        await adminApi.createSundayProgram({
          ...form,
          sort_order: sectionItems.length + 1,
        });
        setStatus({ type: 'success', message: 'Sunday program item added.' });
      }
      resetForm();
      await loadPrograms();
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this Sunday program item?')) return;
    try {
      await adminApi.deleteSundayProgram(id);
      setStatus({ type: 'success', message: 'Program item deleted.' });
      await loadPrograms();
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    }
  };

  const moveItem = async (section, index, direction) => {
    const list = programs.filter((p) => p.section === section);
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const reordered = [...list];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const payload = reordered.map((item, idx) => ({ id: item.id, sort_order: idx + 1 }));
    try {
      await adminApi.reorderSundayPrograms(payload);
      await loadPrograms();
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    }
  };

  const renderSection = (sectionKey, heading) => {
    const items = programs.filter((p) => p.section === sectionKey);
    return (
      <div className="devotional-card p-6 space-y-4">
        <h3 className="text-lg font-bold text-temple-brown border-b border-temple-border pb-3">
          {heading}
        </h3>
        {items.length === 0 ? (
          <p className="text-sm text-temple-grey">No program items in this section.</p>
        ) : (
          <div className="space-y-3">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-temple-bg border border-temple-border"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-temple-saffron-dark">
                      {item.program_time_formatted}
                    </span>
                    {item.is_prasadam && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-temple-saffron-dark">
                        Prasadam
                      </span>
                    )}
                    {!item.is_active && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-stone-200 text-stone-700">
                        Hidden
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-temple-brown mt-0.5">{item.title_en}</p>
                  <p className="text-xs text-temple-grey">{item.title_ta}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(sectionKey, idx, -1)}
                    title="Move up"
                    className="p-2 rounded-lg border border-temple-border hover:bg-temple-cream disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(sectionKey, idx, 1)}
                    title="Move down"
                    className="p-2 rounded-lg border border-temple-border hover:bg-temple-cream disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    title="Edit"
                    className="p-2 rounded-lg border border-temple-border hover:bg-temple-cream text-temple-brown cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    title="Delete"
                    className="p-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-temple-brown">Sunday Love Feast Schedule</h2>
        <p className="text-sm text-temple-grey mt-1">
          Add, edit, delete, and reorder morning and evening Sunday Love Feast items.
        </p>
      </div>

      {status.message && (
        <div
          className={`p-3.5 rounded-xl text-sm border ${
            status.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {status.message}
        </div>
      )}

      {/* Add / Edit Form */}
      <form onSubmit={handleSubmit} className="devotional-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-temple-brown">
            {editingId ? 'Edit Sunday Program Item' : 'Add Sunday Program Item'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs text-temple-grey hover:text-temple-brown cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Cancel Edit</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">Section</label>
            <select
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm bg-white"
            >
              <option value="morning">Morning Program</option>
              <option value="evening">Evening Program</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">Start Time</label>
            <input
              type="time"
              required
              value={form.program_time}
              onChange={(e) => setForm({ ...form, program_time: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Program Name (English)
            </label>
            <input
              type="text"
              required
              value={form.title_en}
              onChange={(e) => setForm({ ...form, title_en: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Program Name (Tamil)
            </label>
            <input
              type="text"
              required
              value={form.title_ta}
              onChange={(e) => setForm({ ...form, title_ta: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Description (English, optional)
            </label>
            <input
              type="text"
              value={form.description_en}
              onChange={(e) => setForm({ ...form, description_en: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Description (Tamil, optional)
            </label>
            <input
              type="text"
              value={form.description_ta}
              onChange={(e) => setForm({ ...form, description_ta: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-1">
          <label className="inline-flex items-center gap-2 text-sm text-temple-brown cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_prasadam}
              onChange={(e) => setForm({ ...form, is_prasadam: e.target.checked })}
              className="rounded border-temple-border accent-temple-saffron"
            />
            <span>Highlight as Prasadam</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-temple-brown cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="rounded border-temple-border accent-temple-saffron"
            />
            <span>Visible on public schedule</span>
          </label>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-temple-saffron text-white text-sm font-semibold hover:bg-temple-saffron-dark cursor-pointer"
        >
          {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{editingId ? 'Save Changes' : 'Add Program Item'}</span>
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-temple-grey">Loading schedule...</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {renderSection('morning', 'Morning Program')}
          {renderSection('evening', 'Evening Program')}
        </div>
      )}
    </div>
  );
}
