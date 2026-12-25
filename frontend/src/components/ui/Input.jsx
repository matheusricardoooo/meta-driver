export function Input({
  label,
  hint,
  error,
  id,
  leftIcon: LeftIcon,
  rightElement,
  className = '',
  inputClassName = '',
  ...props
}) {
  const inputId = id || props.name;

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-graphite">
          {label}
        </label>
      )}
      <div className="relative">
        {LeftIcon && (
          <LeftIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite-400" />
        )}
        <input
          id={inputId}
          className={`w-full min-h-[44px] rounded-xl border bg-white px-3.5 py-2.5 text-sm text-graphite placeholder:text-graphite-400 transition-colors focus:border-graphite focus:outline-none focus:ring-4 focus:ring-brand/25 disabled:bg-canvas disabled:text-graphite-500 ${
            LeftIcon ? 'pl-10' : ''
          } ${rightElement ? 'pr-11' : ''} ${
            error ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : 'border-gray-200'
          } ${inputClassName}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2">{rightElement}</div>
        )}
      </div>
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
      {!error && hint && <p className="text-xs text-graphite-500">{hint}</p>}
    </div>
  );
}
