import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, BookOpen } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { publicApi, extractErrorMessage } from '../services/api';
import { resolveImageUrl } from '../utils/formatters';
import { LoadingState, ErrorState } from '../components/StatusStates';

export default function SrilaPrabhupadaPage() {
  const { lang, t, pick } = useLanguage();
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [compactMode, setCompactMode] = useState(false);

  const loadContent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await publicApi.getPrabhupada();
      setContent(res.content);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const rawBio = content ? pick(content, 'biography') : '';
  const paragraphs = rawBio
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const visibleParagraphs = compactMode ? paragraphs.slice(0, 5) : paragraphs;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {loading && <LoadingState />}
      {!loading && error && <ErrorState message={error} onRetry={loadContent} />}

      {!loading && !error && content && (
        <article className="space-y-10">
          {/* Respectful Page Heading */}
          <header className="text-center max-w-3xl mx-auto space-y-3">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-temple-saffron bg-temple-cream inline-block px-4 py-1.5 rounded-full border border-temple-border">
              {pick(content, 'subtitle') || t('prabhupada.subtitle')}
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold text-temple-brown tracking-tight">
              {pick(content, 'heading') || t('prabhupada.title')}
            </h1>
          </header>

          {/* Authorized Portrait Showcase (Original Uncropped Size) */}
          <figure className="devotional-card overflow-hidden w-fit max-w-full mx-auto">
            <div className="bg-temple-cream">
              <img
                src={resolveImageUrl(content.portrait_url) || '/images/srila-prabhupada.jpg'}
                alt={t('prabhupada.portraitCaption')}
                className="w-auto max-w-full h-auto block mx-auto"
              />
            </div>
            <figcaption className="px-4 py-3 text-xs sm:text-sm text-center text-temple-grey border-t border-temple-border">
              {t('prabhupada.portraitCaption')}
            </figcaption>
          </figure>

          {/* Complete Unabridged Biographical & Philosophical Text */}
          <div className="devotional-card p-6 sm:p-10 md:p-12 max-w-3xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-temple-border">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-temple-saffron">
                <BookOpen className="w-4 h-4" />
                <span>{t('prabhupada.completeNotice')}</span>
              </div>
              {paragraphs.length > 5 && (
                <button
                  type="button"
                  onClick={() => setCompactMode((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-temple-grey hover:text-temple-saffron transition-colors cursor-pointer"
                >
                  {compactMode ? (
                    <>
                      <span>{t('prabhupada.readingModeExpand')}</span>
                      <ChevronDown className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <span>{t('prabhupada.readingModeCompact')}</span>
                      <ChevronUp className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>

            <div
              className={`space-y-6 text-base sm:text-[17px] text-temple-brown leading-relaxed ${
                lang === 'ta' ? 'tamil-prose' : ''
              }`}
            >
              {visibleParagraphs.map((para, idx) => (
                <p key={idx} className="leading-relaxed">
                  {para}
                </p>
              ))}
            </div>

            {compactMode && paragraphs.length > 5 && (
              <div className="mt-8 pt-6 border-t border-temple-border text-center">
                <button
                  type="button"
                  onClick={() => setCompactMode(false)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-temple-saffron text-white text-sm font-semibold hover:bg-temple-saffron-dark transition-colors cursor-pointer"
                >
                  <span>{t('prabhupada.readingModeExpand')}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </article>
      )}
    </div>
  );
}
