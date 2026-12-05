import { useCallback, useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, Save, X } from 'lucide-react';
import { adminApi, extractErrorMessage } from '../../services/api';

const emptyForm = {
  title_en: '',
  title_ta: '',
  body_en: '',
  body_ta: '',
  priority: 'normal',
  is_published: true,
  expires_at: '',
};

export default function AnnouncementsTab() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState({ type: '', message: '' });

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getAnnouncements();
      setItems(res.announcements || []);
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({
      title_en: item.title_en,
      title_ta: item.title_ta,
      body_en: item.body_en,
      body_ta: item.body_ta,
      priority: item.priority,
      is_published: Boolean(item.is_published),
      expires_at: item.expires_at ? String(item.expires_at).slice(0, 10) : '',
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
      const payload = { ...form, expires_at: form.expires_at || null };
      if (editingId) {
        await adminApi.updateAnnouncement(editingId, payload);
        setStatus({ type: 'success', message: 'Announcement updated.' });
      } else {
        await adminApi.createAnnouncement(payload);
        setStatus({ type: 'success', message: 'Announcement published.' });
      }
      resetForm();
      await loadAnnouncements();
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await adminApi.deleteAnnouncement(id);
      setStatus({ type: 'success', message: 'Announcement deleted.' });
      await loadAnnouncements();
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-temple-brown">Temple Announcements</h2>
        <p className="text-sm text-temple-grey mt-1">
          Publish schedule notices, Ekadashi updates, or special event announcements.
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
            {editingId ? 'Edit Announcement' : 'New Announcement'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs text-temple-grey cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              Message (English)
            </label>
            <textarea
              rows={3}
              required
              value={form.body_en}
              onChange={(e) => setForm({ ...form, body_en: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Message (Tamil)
            </label>
            <textarea
              rows={3}
              required
              value={form.body_ta}
              onChange={(e) => setForm({ ...form, body_ta: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">Priority</label>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm bg-white"
            >
              <option value="normal">Normal</option>
              <option value="important">Important</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Expires On (optional)
            </label>
            <input
              type="date"
              value={form.expires_at}
              onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-temple-brown pt-4 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
              className="accent-temple-saffron"
            />
            <span>Published</span>
          </label>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-temple-saffron text-white text-sm font-semibold hover:bg-temple-saffron-dark cursor-pointer"
        >
          {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{editingId ? 'Save Announcement' : 'Publish Announcement'}</span>
        </button>
      </form>

      <div className="devotional-card p-6 space-y-3">
        <h3 className="font-bold text-temple-brown">All Announcements</h3>
        {loading ? (
          <p className="text-sm text-temple-grey">Loading...</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-temple-grey">No announcements created yet.</p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-temple-bg border border-temple-border"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-bold text-temple-brown">{item.title_en}</p>
                  {item.priority === 'important' && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-temple-saffron-dark">
                      Important
                    </span>
                  )}
                </div>
                <p className="text-xs text-temple-grey mt-0.5">{item.body_en}</p>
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
