export function Badge({ children, variant = 'neutral', className = '' }) {
  const variants = {
    neutral: 'bg-canvas text-graphite-600 border border-gray-200/80',
    brand: 'bg-brand-soft text-graphite border border-brand-border',
    dark: 'bg-graphite text-white',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
    danger: 'bg-red-50 text-red-700 border border-red-200/70',
    warning: 'bg-orange-50 text-orange-700 border border-orange-200/70',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        variants[variant] || variants.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
