import { useCallback, useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, Save, X } from 'lucide-react';
import { adminApi, extractErrorMessage } from '../../services/api';

const emptyForm = {
  title_en: '',
  title_ta: '',
  category: 'srimad_bhagavatam',
  description_en: '',
  description_ta: '',
  schedule_day_en: '',
  schedule_day_ta: '',
  schedule_time: '',
  teacher_name_en: '',
  teacher_name_ta: '',
  is_published: true,
  sort_order: 1,
};

export default function ClassesTab() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState({ type: '', message: '' });

  const loadClasses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getClasses();
      setClasses(res.classes || []);
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({
      title_en: item.title_en,
      title_ta: item.title_ta,
      category: item.category,
      description_en: item.description_en,
      description_ta: item.description_ta,
      schedule_day_en: item.schedule_day_en || '',
      schedule_day_ta: item.schedule_day_ta || '',
      schedule_time: item.schedule_time || '',
      teacher_name_en: item.teacher_name_en || '',
      teacher_name_ta: item.teacher_name_ta || '',
      is_published: Boolean(item.is_published),
      sort_order: item.sort_order ?? 1,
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
      const payload = {
        ...form,
        sort_order: Number(form.sort_order || 0),
        schedule_day_en: form.schedule_day_en || null,
        schedule_day_ta: form.schedule_day_ta || null,
        schedule_time: form.schedule_time || null,
        teacher_name_en: form.teacher_name_en || null,
        teacher_name_ta: form.teacher_name_ta || null,
      };
      if (editingId) {
        await adminApi.updateClass(editingId, payload);
        setStatus({ type: 'success', message: 'Spiritual class updated.' });
      } else {
        await adminApi.createClass(payload);
        setStatus({ type: 'success', message: 'Spiritual class created.' });
      }
      resetForm();
      await loadClasses();
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this spiritual class?')) return;
    try {
      await adminApi.deleteClass(id);
      setStatus({ type: 'success', message: 'Spiritual class deleted.' });
      await loadClasses();
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-temple-brown">Spiritual Classes Management</h2>
        <p className="text-sm text-temple-grey mt-1">
          Day, time, and teacher fields are optional and will only display when provided.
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

      <form onSubmit={handleSubmit} className="devotional-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-temple-brown">
            {editingId ? 'Edit Spiritual Class' : 'Add Spiritual Class'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs text-temple-grey hover:text-temple-brown cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm bg-white"
            >
              <option value="srimad_bhagavatam">Śrīmad-Bhāgavatam</option>
              <option value="bhagavad_gita">Bhagavad Gita</option>
              <option value="spiritual_discussion">Spiritual Discussions</option>
              <option value="devotional_learning">Devotional Learning</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Title (English)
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
              Title (Tamil)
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
              Description (English)
            </label>
            <textarea
              rows={3}
              required
              value={form.description_en}
              onChange={(e) => setForm({ ...form, description_en: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Description (Tamil)
            </label>
            <textarea
              rows={3}
              required
              value={form.description_ta}
              onChange={(e) => setForm({ ...form, description_ta: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Schedule Day (English, optional)
            </label>
            <input
              type="text"
              value={form.schedule_day_en}
              onChange={(e) => setForm({ ...form, schedule_day_en: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Schedule Day (Tamil, optional)
            </label>
            <input
              type="text"
              value={form.schedule_day_ta}
              onChange={(e) => setForm({ ...form, schedule_day_ta: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Time (optional, e.g. 7:30 PM)
            </label>
            <input
              type="text"
              value={form.schedule_time}
              onChange={(e) => setForm({ ...form, schedule_time: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Teacher Name (English, optional)
            </label>
            <input
              type="text"
              value={form.teacher_name_en}
              onChange={(e) => setForm({ ...form, teacher_name_en: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Teacher Name (Tamil, optional)
            </label>
            <input
              type="text"
              value={form.teacher_name_ta}
              onChange={(e) => setForm({ ...form, teacher_name_ta: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">Sort Order</label>
            <input
              type="number"
              min="0"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-temple-brown cursor-pointer">
          <input
            type="checkbox"
            checked={form.is_published}
            onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
            className="accent-temple-saffron"
          />
          <span>Published on website</span>
        </label>

        <div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-temple-saffron text-white text-sm font-semibold hover:bg-temple-saffron-dark cursor-pointer"
          >
            {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{editingId ? 'Save Class' : 'Add Class'}</span>
          </button>
        </div>
      </form>

      <div className="devotional-card p-6 space-y-3">
        <h3 className="font-bold text-temple-brown">Configured Classes</h3>
        {loading ? (
          <p className="text-sm text-temple-grey">Loading...</p>
        ) : (
          classes.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-temple-bg border border-temple-border"
            >
              <div>
                <p className="font-bold text-temple-brown">{item.title_en}</p>
                <p className="text-xs text-temple-grey">{item.title_ta}</p>
                {(item.schedule_day_en || item.schedule_time || item.teacher_name_en) && (
                  <p className="text-xs text-temple-saffron mt-1">
                    {[item.schedule_day_en, item.schedule_time, item.teacher_name_en]
                      .filter(Boolean)
                      .join(' • ')}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className="p-2 rounded-lg border border-temple-border hover:bg-temple-cream cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="p-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
