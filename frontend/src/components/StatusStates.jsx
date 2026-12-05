import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function LoadingState({ message }) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <Loader2 className="w-8 h-8 text-temple-saffron animate-spin mb-3" />
      <p className="text-sm text-temple-grey">{message || t('common.loading')}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  const { t } = useLanguage();
  return (
    <div className="devotional-card p-6 sm:p-8 max-w-2xl mx-auto my-8 text-center">
      <div className="w-12 h-12 rounded-full bg-amber-50 text-temple-saffron flex items-center justify-center mx-auto mb-4 border border-temple-border">
        <AlertCircle className="w-6 h-6" />
      </div>
      <h2 className="text-lg font-semibold text-temple-brown mb-2">{t('common.errorTitle')}</h2>
      <p className="text-sm text-temple-grey mb-5 leading-relaxed">
        {message || t('common.errorBackend')}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-temple-saffron text-white text-sm font-medium hover:bg-temple-saffron-dark transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>{t('common.retry')}</span>
        </button>
      )}
    </div>
  );
}
