import { cn } from '../../lib/cn.js'

const tones = {
  ok: 'bg-success-bg text-success-text',
  error: 'bg-error-bg text-error',
  warning: 'bg-warning-bg text-warning-text',
  info: 'bg-info-bg text-info',
  neutral: 'bg-surface-disabled text-ink-secondary',
}

// Small label for status and role values, using the Figma semantic colours.
export default function StatusPill({ tone = 'neutral', children, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-caption font-semibold',
        tones[tone] ?? tones.neutral,
        className
      )}
    >
      {children}
    </span>
  )
}
