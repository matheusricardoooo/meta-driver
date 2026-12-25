export function ProgressBar({ value = 0, tone = 'brand', height = 'h-2.5', className = '' }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));

  const tones = {
    brand: 'bg-brand',
    success: 'bg-emerald-600',
    dark: 'bg-graphite',
    danger: 'bg-red-600',
  };

  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-canvas ${height} ${className}`}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-all duration-500 ease-out ${
          tones[tone] || tones.brand
        }`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
