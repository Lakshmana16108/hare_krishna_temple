export function formatDateKolkata(dateStr, lang = 'en') {
  if (!dateStr) return '';
  const [year, month, day] = String(dateStr).slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(Date.UTC(year, month - 1, day, 6, 30, 0));
  return new Intl.DateTimeFormat(lang === 'ta' ? 'ta-IN' : 'en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatTimeDisplay(timeStr) {
  if (!timeStr) return '';
  const parts = String(timeStr).split(':');
  const h = Number(parts[0]);
  const m = Number(parts[1] || 0);
  if (Number.isNaN(h) || Number.isNaN(m)) return String(timeStr);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function timeToInputValue(timeStr) {
  if (!timeStr) return '';
  return String(timeStr).slice(0, 5);
}

export function resolveImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_BASE_URL;
    if (apiBase && (apiBase.startsWith('http://') || apiBase.startsWith('https://'))) {
      try {
        return `${new URL(apiBase).origin}${url}`;
      } catch {
        return url;
      }
    }
  }
  return url;
}

export function buildMapsSearchUrl(contact) {
  if (!contact) {
    return 'https://www.google.com/maps/search/?api=1&query=Hare+Krishna+Temple+Thenirkulam+New+Colony+Tirunelveli+Tamil+Nadu+627358+India';
  }
  const query = [
    contact.temple_name_en,
    contact.address_line1_en,
    contact.city_en,
    contact.state_en,
    contact.postal_code,
    contact.country_en,
  ]
    .filter(Boolean)
    .join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
