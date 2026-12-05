export default function SectionHeader({ eyebrow, title, subtitle, align = 'center' }) {
  const alignment = align === 'left' ? 'text-left' : 'text-center mx-auto';
  return (
    <div className={`max-w-3xl mb-10 ${alignment}`}>
      {eyebrow && (
        <span className="inline-block text-xs font-semibold uppercase tracking-widest text-temple-saffron bg-temple-cream px-3 py-1 rounded-full border border-temple-border mb-3">
          {eyebrow}
        </span>
      )}
      <h1 className="text-2xl sm:text-4xl font-bold text-temple-brown tracking-tight leading-snug">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-3 text-base sm:text-lg text-temple-grey leading-relaxed">{subtitle}</p>
      )}
    </div>
  );
}
