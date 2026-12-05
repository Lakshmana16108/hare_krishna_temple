import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { adminApi, extractErrorMessage } from '../../services/api';

export default function ContactTab() {
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    adminApi
      .getContact()
      .then((res) => setContact(res.contact))
      .catch((err) => setStatus({ type: 'error', message: extractErrorMessage(err) }))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await adminApi.updateContact({
        ...contact,
        phone_secondary: contact.phone_secondary || null,
        whatsapp_number: contact.whatsapp_number || null,
        email: contact.email || null,
      });
      setContact(res.contact);
      setStatus({ type: 'success', message: 'Temple contact details updated.' });
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-temple-grey">Loading contact details...</p>;
  if (!contact) return <p className="text-sm text-red-700">Contact record not found.</p>;

  const field = (label, key, required = true) => (
    <div>
      <label className="block text-xs font-medium text-temple-grey mb-1">{label}</label>
      <input
        type="text"
        required={required}
        value={contact[key] || ''}
        onChange={(e) => setContact({ ...contact, [key]: e.target.value })}
        className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
      />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-temple-brown">Temple Contact Details</h2>
        <p className="text-sm text-temple-grey mt-1">
          Manage official address and phone numbers in English and Tamil.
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

      <form onSubmit={handleSave} className="devotional-card p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {field('Temple Name (English)', 'temple_name_en')}
          {field('Temple Name (Tamil)', 'temple_name_ta')}
          {field('Address Line 1 (English)', 'address_line1_en')}
          {field('Address Line 1 (Tamil)', 'address_line1_ta')}
          {field('City (English)', 'city_en')}
          {field('City (Tamil)', 'city_ta')}
          {field('State (English)', 'state_en')}
          {field('State (Tamil)', 'state_ta')}
          {field('Country (English)', 'country_en')}
          {field('Country (Tamil)', 'country_ta')}
          {field('Postal Code', 'postal_code')}
          {field('Primary Phone', 'phone_primary')}
          {field('Secondary Phone (optional)', 'phone_secondary', false)}
          {field('WhatsApp Number (optional)', 'whatsapp_number', false)}
          {field('Temple Email (optional)', 'email', false)}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-temple-saffron text-white text-sm font-semibold hover:bg-temple-saffron-dark cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Contact Details'}</span>
        </button>
      </form>
    </div>
  );
}
