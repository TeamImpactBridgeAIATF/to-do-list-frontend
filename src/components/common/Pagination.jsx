import Button from '../ui/Button.jsx'
import { ChevronLeft, ChevronRight } from '../ui/icons.js'

// Pagination for the documented skip/limit endpoints. Pages are 1-based in the UI.
export default function Pagination({ page = 1, pageSize = 100, total = 0, onPageChange, disabled = false }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(page, totalPages)
  if (!total) return null

  return (
    <nav aria-label="Pagination" className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line-subtle pt-4">
      <p className="text-body-sm text-ink-secondary">
        {(current - 1) * pageSize + 1}–{Math.min(current * pageSize, total)} of {total}
      </p>
      <div className="flex items-center gap-2">
        <Button variant="secondary" size="small" disabled={disabled || current <= 1} onClick={() => onPageChange(current - 1)}>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Previous
        </Button>
        <span className="text-body-sm text-ink-secondary">
          Page {current} of {totalPages}
        </span>
        <Button variant="secondary" size="small" disabled={disabled || current >= totalPages} onClick={() => onPageChange(current + 1)}>
          Next
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  )
}
