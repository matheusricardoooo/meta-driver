export function Select({
  label,
  hint,
  error,
  id,
  options = [],
  className = '',
  ...props
}) {
  const selectId = id || props.name;

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium text-graphite">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full min-h-[44px] rounded-xl border bg-white px-3.5 py-2.5 text-sm text-graphite transition-colors focus:border-graphite focus:outline-none focus:ring-4 focus:ring-brand/25 ${
          error ? 'border-red-500' : 'border-gray-200'
        }`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
      {!error && hint && <p className="text-xs text-graphite-500">{hint}</p>}
    </div>
  );
}
