import { useCallback, useEffect, useState } from 'react';
import { Upload, Trash2, Lock, Copy, Check } from 'lucide-react';
import { adminApi, extractErrorMessage } from '../../services/api';
import { resolveImageUrl } from '../../utils/formatters';

export default function MediaTab() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('festival');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [status, setStatus] = useState({ type: '', message: '' });

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getMedia();
      setAssets(res.assets || []);
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatus({ type: '', message: '' });
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('category', category);
      fd.append('title', title || file.name);
      await adminApi.uploadMedia(fd);
      setTitle('');
      setStatus({ type: 'success', message: 'Image uploaded successfully.' });
      await loadMedia();
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this image?')) return;
    try {
      await adminApi.deleteMedia(id);
      setStatus({ type: 'success', message: 'Image deleted.' });
      await loadMedia();
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    }
  };

  const copyUrl = async (asset) => {
    try {
      await navigator.clipboard.writeText(asset.file_url);
      setCopiedId(asset.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-temple-brown">Image Management</h2>
        <p className="text-sm text-temple-grey mt-1">
          Upload devotional and festival images (JPG, PNG, WebP up to 5 MB). Primary temple Deity & Śrīla Prabhupāda photographs are protected.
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

      <div className="devotional-card p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-xs font-medium text-temple-grey mb-1">Image Title</label>
          <input
            type="text"
            placeholder="e.g. Janmashtami Festival Poster"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-temple-grey mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm bg-white"
          >
            <option value="festival">Festival</option>
            <option value="temple">Temple</option>
            <option value="other">Other</option>
          </select>
        </div>
        <label className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-temple-saffron text-white text-sm font-semibold hover:bg-temple-saffron-dark cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'Uploading...' : 'Select & Upload Image'}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleUpload}
            className="hidden"
          />
        </label>
      </div>

      {loading ? (
        <p className="text-sm text-temple-grey">Loading images...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {assets.map((asset) => (
            <div key={asset.id} className="devotional-card overflow-hidden flex flex-col">
              <div className="aspect-video bg-temple-cream overflow-hidden border-b border-temple-border">
                <img
                  src={resolveImageUrl(asset.file_url)}
                  alt={asset.title}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs uppercase font-semibold text-temple-saffron">
                      {asset.category}
                    </span>
                    {asset.is_protected && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-temple-brown border border-temple-border">
                        <Lock className="w-3 h-3" />
                        <span>Protected</span>
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-temple-brown text-sm mt-1">{asset.title}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-temple-border">
                  <button
                    type="button"
                    onClick={() => copyUrl(asset)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-temple-brown hover:text-temple-saffron cursor-pointer"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied URL</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Path</span>
                      </>
                    )}
                  </button>
                  {!asset.is_protected && (
                    <button
                      type="button"
                      onClick={() => handleDelete(asset.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
