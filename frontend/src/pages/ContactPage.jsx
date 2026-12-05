import { useCallback, useEffect, useState } from 'react';
import {
  MapPin,
  Phone,
  MessageCircle,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { publicApi, extractErrorMessage } from '../services/api';
import { buildMapsSearchUrl } from '../utils/formatters';
import SectionHeader from '../components/SectionHeader';
import { LoadingState, ErrorState } from '../components/StatusStates';

export default function ContactPage() {
  const { t, pick } = useLanguage();
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const loadContact = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await publicApi.getContact();
      setContact(res.contact);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContact();
  }, [loadContact]);

  const fullAddress = contact
    ? `${pick(contact, 'temple_name')}\n${pick(contact, 'address_line1')},\n${pick(
        contact,
        'city'
      )},\n${pick(contact, 'state')} ${contact.postal_code},\n${pick(contact, 'country')}.`
    : 'Hare Krishna Temple Tirunelveli\nThenirkulam New Colony,\nTirunelveli,\nTamil Nadu 627358,\nIndia.';

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(fullAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const primaryPhone = contact?.phone_primary || '9894012628';
  const secondaryPhone = contact?.phone_secondary || '9842125355';
  const whatsappNumber = contact?.whatsapp_number || primaryPhone;
  const whatsappClean = whatsappNumber.replace(/\D/g, '');
  const whatsappHref = whatsappClean.startsWith('91')
    ? `https://wa.me/${whatsappClean}`
    : `https://wa.me/91${whatsappClean}`;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <SectionHeader
        eyebrow={t('nav.contact')}
        title={t('contact.pageTitle')}
        subtitle={t('contact.pageSubtitle')}
      />

      {loading && <LoadingState />}
      {!loading && error && <ErrorState message={error} onRetry={loadContact} />}

      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {/* Address Card */}
          <div className="devotional-card p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-temple-cream border border-temple-border flex items-center justify-center mb-4">
                <MapPin className="w-6 h-6 text-temple-saffron" />
              </div>
              <h2 className="text-xl font-bold text-temple-brown mb-3">
                {t('contact.addressLabel')}
              </h2>
              <p className="font-semibold text-temple-saffron-dark mb-1">
                {contact ? pick(contact, 'temple_name') : t('site.name')}
              </p>
              <address className="not-italic text-temple-grey leading-relaxed">
                {contact ? (
                  <>
                    {pick(contact, 'address_line1')},<br />
                    {pick(contact, 'city')},<br />
                    {pick(contact, 'state')} {contact.postal_code},<br />
                    {pick(contact, 'country')}.
                  </>
                ) : (
                  <>
                    Thenirkulam New Colony,<br />
                    Tirunelveli,<br />
                    Tamil Nadu 627358,<br />
                    India.
                  </>
                )}
              </address>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-temple-cream text-temple-brown border border-temple-border text-sm font-medium hover:border-temple-saffron transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>{t('contact.copiedAddress')}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-temple-saffron" />
                    <span>{t('contact.copyAddress')}</span>
                  </>
                )}
              </button>

              <a
                href={buildMapsSearchUrl(contact)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-temple-saffron text-white text-sm font-semibold hover:bg-temple-saffron-dark transition-colors"
              >
                <span>{t('contact.mapsButton')}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
            <p className="text-xs text-temple-grey">{t('contact.mapsNote')}</p>
          </div>

          {/* Phone & WhatsApp Card */}
          <div className="devotional-card p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-temple-cream border border-temple-border flex items-center justify-center mb-4">
                <Phone className="w-6 h-6 text-temple-saffron" />
              </div>
              <h2 className="text-xl font-bold text-temple-brown mb-4">
                {t('contact.phoneLabel')}
              </h2>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-temple-bg border border-temple-border">
                  <span className="text-lg font-bold text-temple-brown tracking-wide">
                    {primaryPhone}
                  </span>
                  <a
                    href={`tel:${primaryPhone}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-temple-saffron text-white text-sm font-semibold hover:bg-temple-saffron-dark transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{t('contact.callButton')}</span>
                  </a>
                </div>

                {secondaryPhone && (
                  <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-temple-bg border border-temple-border">
                    <span className="text-lg font-bold text-temple-brown tracking-wide">
                      {secondaryPhone}
                    </span>
                    <a
                      href={`tel:${secondaryPhone}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-temple-saffron text-white text-sm font-semibold hover:bg-temple-saffron-dark transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                      <span>{t('contact.callButton')}</span>
                    </a>
                  </div>
                )}
              </div>
            </div>

            {whatsappClean && (
              <div className="pt-2">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>
                    {t('contact.whatsappButton')} ({whatsappNumber})
                  </span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
