import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionTo,
  headingLevel = 'h2',
  children,
}: {
  icon?: ReactNode
  title: string
  description: string
  actionLabel?: string
  actionTo?: string
  headingLevel?: 'h1' | 'h2'
  children?: ReactNode
}) {
  const Heading = headingLevel
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line px-6 py-16 text-center">
      {icon && <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-raised text-muted">{icon}</div>}
      <Heading className={headingLevel === 'h1' ? 'text-[20px] font-semibold tracking-[-0.02em] text-ink' : 'text-[16px] font-semibold text-ink'}>
        {title}
      </Heading>
      <p className="mt-1.5 max-w-sm text-[13.5px] leading-relaxed text-muted">{description}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn-primary mt-5">
          {actionLabel}
        </Link>
      )}
      {children}
    </div>
  )
}

export function SectionHeading({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{title}</h2>
        {description && <p className="mt-1 text-[12.5px] text-muted">{description}</p>}
      </div>
      {action}
    </div>
  )
}
