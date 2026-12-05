import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Edit3, Eye, EyeOff, Upload, Save, X } from 'lucide-react';
import { adminApi, extractErrorMessage } from '../../services/api';
import { formatDateKolkata, resolveImageUrl } from '../../utils/formatters';

const emptyForm = {
  name_en: '',
  name_ta: '',
  festival_date: '',
  end_date: '',
  image_url: '',
  description_en: '',
  description_ta: '',
  special_program_en: '',
  special_program_ta: '',
  is_published: false,
};

export default function FestivalsTab() {
  const [festivals, setFestivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const loadFestivals = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getFestivals();
      setFestivals(res.festivals || []);
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFestivals();
  }, [loadFestivals]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatus({ type: '', message: '' });
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('category', 'festival');
      fd.append('title', form.name_en || file.name);
      const res = await adminApi.uploadMedia(fd);
      setForm((prev) => ({ ...prev, image_url: res.asset.file_url }));
      setStatus({ type: 'success', message: 'Festival image uploaded.' });
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    } finally {
      setUploading(false);
    }
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({
      name_en: item.name_en,
      name_ta: item.name_ta,
      festival_date: String(item.festival_date || '').slice(0, 10),
      end_date: item.end_date ? String(item.end_date).slice(0, 10) : '',
      image_url: item.image_url || '',
      description_en: item.description_en || '',
      description_ta: item.description_ta || '',
      special_program_en: item.special_program_en || '',
      special_program_ta: item.special_program_ta || '',
      is_published: Boolean(item.is_published),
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
        end_date: form.end_date || null,
        image_url: form.image_url || null,
        special_program_en: form.special_program_en || null,
        special_program_ta: form.special_program_ta || null,
      };
      if (editingId) {
        await adminApi.updateFestival(editingId, payload);
        setStatus({ type: 'success', message: 'Festival updated successfully.' });
      } else {
        await adminApi.createFestival(payload);
        setStatus({ type: 'success', message: 'Festival created successfully.' });
      }
      resetForm();
      await loadFestivals();
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    }
  };

  const togglePublish = async (item) => {
    try {
      await adminApi.toggleFestivalPublish(item.id, !item.is_published);
      await loadFestivals();
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this festival?')) return;
    try {
      await adminApi.deleteFestival(id);
      setStatus({ type: 'success', message: 'Festival deleted.' });
      await loadFestivals();
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-temple-brown">Festival Management</h2>
        <p className="text-sm text-temple-grey mt-1">
          Only published festivals appear on the public website. All dates use Asia/Kolkata.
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
            {editingId ? 'Edit Festival' : 'Add New Festival'}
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Festival Name (English)
            </label>
            <input
              type="text"
              required
              value={form.name_en}
              onChange={(e) => setForm({ ...form, name_en: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Festival Name (Tamil)
            </label>
            <input
              type="text"
              required
              value={form.name_ta}
              onChange={(e) => setForm({ ...form, name_ta: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Festival Date
            </label>
            <input
              type="date"
              required
              value={form.festival_date}
              onChange={(e) => setForm({ ...form, festival_date: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              End Date (optional)
            </label>
            <input
              type="date"
              value={form.end_date}
              onChange={(e) => setForm({ ...form, end_date: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Festival Image
            </label>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-temple-border bg-temple-cream text-xs font-semibold text-temple-brown hover:border-temple-saffron cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              {form.image_url && (
                <img
                  src={resolveImageUrl(form.image_url)}
                  alt="Preview"
                  className="w-10 h-10 rounded-lg object-cover border border-temple-border"
                />
              )}
            </div>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Special Program Schedule (English, optional)
            </label>
            <textarea
              rows={2}
              value={form.special_program_en}
              onChange={(e) => setForm({ ...form, special_program_en: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Special Program Schedule (Tamil, optional)
            </label>
            <textarea
              rows={2}
              value={form.special_program_ta}
              onChange={(e) => setForm({ ...form, special_program_ta: e.target.value })}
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
          <span>Publish immediately on public website</span>
        </label>

        <div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-temple-saffron text-white text-sm font-semibold hover:bg-temple-saffron-dark cursor-pointer"
          >
            {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{editingId ? 'Save Festival' : 'Create Festival'}</span>
          </button>
        </div>
      </form>

      <div className="devotional-card p-6 space-y-4">
        <h3 className="font-bold text-temple-brown">Published & Draft Festivals</h3>
        {loading ? (
          <p className="text-sm text-temple-grey">Loading festivals...</p>
        ) : festivals.length === 0 ? (
          <p className="text-sm text-temple-grey">No festivals have been created yet.</p>
        ) : (
          <div className="space-y-3">
            {festivals.map((f) => (
              <div
                key={f.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-temple-bg border border-temple-border"
              >
                <div className="flex items-start gap-3">
                  {f.image_url && (
                    <img
                      src={resolveImageUrl(f.image_url)}
                      alt={f.name_en}
                      className="w-16 h-12 rounded-lg object-cover shrink-0 border border-temple-border"
                    />
                  )}
                  <div>
                    <p className="font-bold text-temple-brown">{f.name_en}</p>
                    <p className="text-xs text-temple-grey">{f.name_ta}</p>
                    <p className="text-xs font-medium text-temple-saffron mt-1">
                      {formatDateKolkata(f.festival_date, 'en')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => togglePublish(f)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      f.is_published
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-stone-100 border-stone-200 text-stone-700'
                    }`}
                  >
                    {f.is_published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{f.is_published ? 'Published' : 'Draft'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(f)}
                    className="p-2 rounded-lg border border-temple-border hover:bg-temple-cream cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(f.id)}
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
    </div>
  );
}
