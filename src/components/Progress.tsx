export function ProgressBar({
  value,
  total,
  className = '',
  tone = 'accent',
}: {
  value: number
  total: number
  className?: string
  tone?: 'accent' | 'ok'
}) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0
  return (
    <div
      className={`h-1.5 w-full overflow-hidden rounded-full bg-raised ${className}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-label={`${value} of ${total} completed`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ${tone === 'ok' ? 'bg-emerald-500' : 'bg-accent'}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

export function ProgressRing({ value, total, size = 44 }: { value: number; total: number; size?: number }) {
  const pct = total > 0 ? value / total : 0
  const stroke = 3
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--line)" strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - pct)}
        style={{ transition: 'stroke-dashoffset .6s cubic-bezier(.16,1,.3,1)' }}
      />
    </svg>
  )
}
