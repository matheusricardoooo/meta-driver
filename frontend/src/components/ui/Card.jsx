export function Card({
  children,
  variant = 'white',
  padding = 'md',
  className = '',
  ...props
}) {
  const variants = {
    white: 'bg-white border border-gray-200/70 text-graphite shadow-card',
    muted: 'bg-canvas border border-gray-200/60 text-graphite',
    dark: 'bg-graphite text-white shadow-card border border-white/5',
  };

  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-7',
  };

  return (
    <div
      className={`rounded-card ${variants[variant] || variants.white} ${
        paddings[padding] ?? paddings.md
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
