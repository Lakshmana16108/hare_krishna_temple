import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
      <p className="text-5xl font-bold text-temple-gold">404</p>
      <h1 className="text-2xl font-bold text-temple-brown">{t('common.notFoundTitle')}</h1>
      <p className="text-temple-grey">{t('common.notFoundText')}</p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-temple-saffron text-white font-semibold text-sm hover:bg-temple-saffron-dark transition-colors"
      >
        <Home className="w-4 h-4" />
        <span>{t('common.backHome')}</span>
      </Link>
    </div>
  );
}
