export default function SectionHeader({ eyebrow, title, subtitle, icon: Icon, align = 'left' }) {
  const centered = align === 'center';

  return (
    <div className={centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <div
        className={`mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400 ${
          centered ? 'justify-center' : ''
        }`}
      >
        {Icon && <Icon className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />}
        <span>{eyebrow}</span>
      </div>
      <h2 className="text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-base leading-relaxed text-zinc-400 sm:text-lg">
          {subtitle}
        </p>
      )}
    </div>
  );
}
