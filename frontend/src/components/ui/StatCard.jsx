import { Card } from './Card';

export function StatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  badge,
  tone = 'default',
  className = '',
}) {
  const valueColors = {
    default: 'text-graphite',
    positive: 'text-emerald-600',
    negative: 'text-red-600',
    warning: 'text-orange-600',
  };

  return (
    <Card className={`flex flex-col justify-between gap-3 ${className}`} padding="md">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-graphite-500">
          {label}
        </span>
        {Icon && (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-canvas text-graphite">
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>

      <div>
        <div
          className={`text-2xl font-bold tabular-nums-money ${
            valueColors[tone] || valueColors.default
          }`}
        >
          {value}
        </div>
        {(sublabel || badge) && (
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-graphite-500">
            {badge}
            {sublabel && <span>{sublabel}</span>}
          </div>
        )}
      </div>
    </Card>
  );
}
