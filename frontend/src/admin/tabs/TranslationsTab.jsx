import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { adminApi, extractErrorMessage } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';

export default function TranslationsTab() {
  const { refreshTranslations } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    adminApi
      .getTranslations()
      .then((res) => setItems(res.translations || []))
      .catch((err) => setStatus({ type: 'error', message: extractErrorMessage(err) }))
      .finally(() => setLoading(false));
  }, []);

  const updateItem = (key, field, value) => {
    setItems((prev) =>
      prev.map((item) => (item.content_key === key ? { ...item, [field]: value } : item))
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await adminApi.updateTranslations(
        items.map(({ content_key, section, value_en, value_ta }) => ({
          content_key,
          section,
          value_en,
          value_ta,
        }))
      );
      setItems(res.translations || []);
      await refreshTranslations();
      setStatus({ type: 'success', message: 'Website language content saved.' });
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-temple-grey">Loading language strings...</p>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-temple-brown">Website Language Content</h2>
        <p className="text-sm text-temple-grey mt-1">
          Customize key English and Tamil website headings and welcome messages.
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

      <form onSubmit={handleSave} className="space-y-4">
        {items.map((item) => (
          <div key={item.content_key} className="devotional-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <code className="text-xs font-semibold text-temple-saffron bg-temple-cream px-2.5 py-1 rounded-md">
                {item.content_key}
              </code>
              <span className="text-xs uppercase text-temple-grey">{item.section}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-temple-grey mb-1">English</label>
                <textarea
                  rows={2}
                  required
                  value={item.value_en}
                  onChange={(e) => updateItem(item.content_key, 'value_en', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-temple-grey mb-1">Tamil</label>
                <textarea
                  rows={2}
                  required
                  value={item.value_ta}
                  onChange={(e) => updateItem(item.content_key, 'value_ta', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
                />
              </div>
            </div>
          </div>
        ))}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-temple-saffron text-white text-sm font-semibold hover:bg-temple-saffron-dark cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save All Language Content'}</span>
        </button>
      </form>
    </div>
  );
}
