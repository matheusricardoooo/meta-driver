export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  fullWidth = false,
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  const variants = {
    primary:
      'bg-brand text-graphite hover:bg-brand-hover active:bg-brand-active focus:ring-brand/40 font-semibold',
    dark:
      'bg-graphite text-white hover:bg-graphite-800 active:bg-graphite-700 focus:ring-graphite/30 font-semibold',
    secondary:
      'bg-canvas text-graphite hover:bg-gray-200/80 active:bg-gray-300/70 focus:ring-graphite/20 font-medium',
    outline:
      'bg-white text-graphite border border-gray-200 hover:bg-canvas focus:ring-graphite/20 font-medium',
    ghost:
      'bg-transparent text-graphite-600 hover:bg-canvas hover:text-graphite focus:ring-graphite/20 font-medium',
    danger:
      'bg-red-50 text-red-600 hover:bg-red-100 active:bg-red-200/70 focus:ring-red-200 font-medium',
  };

  const sizes = {
    sm: 'min-h-[36px] px-3.5 text-xs rounded-xl gap-1.5',
    md: 'min-h-[44px] px-4.5 py-2.5 text-sm rounded-xl gap-2',
    lg: 'min-h-[48px] px-6 py-3 text-base rounded-xl gap-2',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center transition-all duration-150 focus:outline-none focus:ring-4 disabled:opacity-50 disabled:cursor-not-allowed ${
        variants[variant] || variants.primary
      } ${sizes[size] || sizes.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}
