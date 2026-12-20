import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'

export function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="grid h-12 w-12 place-items-center rounded-xl border border-line bg-surface text-faint">
        <Compass size={20} />
      </div>
      <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.16em] text-faint">404</p>
      <h1 className="mt-2 text-[24px] font-semibold tracking-tight text-ink">This page is not in the library</h1>
      <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-muted">
        The route may be mistyped or the content may have moved. Head back to the dashboard or browse all questions.
      </p>
      <div className="mt-6 flex gap-2">
        <Link to="/" className="btn">
          <ArrowLeft size={13} /> Dashboard
        </Link>
        <Link to="/browse" className="btn btn-primary">
          Browse questions
        </Link>
      </div>
    </div>
  )
}
