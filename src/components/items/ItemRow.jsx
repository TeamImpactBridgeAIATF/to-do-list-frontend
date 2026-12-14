import { useState } from 'react'
import Button from '../ui/Button.jsx'
import { Clock, Pencil, Trash2 } from '../ui/icons.js'
import { cn } from '../../lib/cn.js'
import { getItemTextError } from '../../lib/todoValidation.js'

function formatDueDate(dueDate) {
  if (!dueDate) return null
  const date = new Date(dueDate)
  const now = new Date()
  const diffMs = date - now
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
  const isOverdue = diffMs < 0
  const dateStr = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  const timeStr = date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  
  if (isOverdue) {
    if (diffDays === 0) return `Overdue today`
    if (diffDays === -1) return `Overdue yesterday`
    return `Overdue ${Math.abs(diffDays)}d ago`
  }
  
  if (diffDays === 0) return `Today ${timeStr}`
  if (diffDays === 1) return `Tomorrow ${timeStr}`
  if (diffDays < 7) return `${dateStr} ${timeStr}`
  return `${dateStr} ${timeStr}`
}

// One item. Completed items are struck through and use a muted background, so they look different from open items.
export default function ItemRow({ item, onToggle, onSave, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(item.text)
  const [draftDueDate, setDraftDueDate] = useState(item.dueDate ? new Date(item.dueDate).toISOString().slice(0, 16) : '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const isOverdue = item.dueDate && new Date(item.dueDate) < new Date() && !item.isDone

  function startEdit() {
    setDraft(item.text)
    setDraftDueDate(item.dueDate ? new Date(item.dueDate).toISOString().slice(0, 16) : '')
    setError('')
    setEditing(true)
  }

  function cancel() {
    setEditing(false)
    setError('')
  }

  async function save() {
    const message = getItemTextError(draft)
    if (message) {
      setError(message)
      return
    }
    const next = draft.trim()
    const nextDueDate = draftDueDate || null
    const originalDueDate = item.dueDate ? new Date(item.dueDate).toISOString().slice(0, 16) : ''
    
    if (next === item.text && draftDueDate === originalDueDate) {
      cancel()
      return
    }
    
    setSaving(true)
    try {
      const changes = {}
      if (next !== item.text) changes.text = next
      if (draftDueDate !== originalDueDate) {
        changes.dueDate = nextDueDate ? new Date(nextDueDate).toISOString() : null
      }
      await onSave(item.id, changes)
      setEditing(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      save()
    }
    if (event.key === 'Escape') cancel()
  }

  return (
    <li
      className={cn(
        'flex items-start gap-3 rounded-md border px-4 py-3',
        item.isDone ? 'border-line-subtle bg-surface-muted' : 'border-line bg-surface'
      )}
    >
      <input
        type="checkbox"
        checked={item.isDone}
        onChange={() => onToggle(item)}
        aria-label={item.isDone ? `Mark "${item.text}" as not done` : `Mark "${item.text}" as done`}
        className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-line-strong accent-primary-500 focus:ring-2 focus:ring-primary-100"
      />

      <div className="min-w-0 flex-1">
        {editing ? (
          <>
            <input
              autoFocus
              aria-label="Item text"
              aria-invalid={error ? true : undefined}
              value={draft}
              maxLength={500}
              onChange={(event) => {
                setDraft(event.target.value)
                if (error) setError('')
              }}
              onKeyDown={handleKeyDown}
              className="min-h-11 w-full rounded-md border border-line-strong bg-surface px-3 text-body text-ink focus:border-line-focus focus:outline-none focus:ring-2 focus:ring-primary-100"
            />
            <div className="mt-2">
              <label htmlFor={`due-date-${item.id}`} className="block text-body-sm font-medium text-ink">
                Due date (optional)
              </label>
              <input
                type="datetime-local"
                id={`due-date-${item.id}`}
                value={draftDueDate}
                onChange={(event) => setDraftDueDate(event.target.value)}
                className="mt-1 block w-full max-w-xs rounded-md border border-line bg-surface px-3 py-2 text-body text-ink focus:border-line-focus focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
            </div>
            {error && (
              <p role="alert" className="mt-1 text-body-sm text-error">
                {error}
              </p>
            )}
            <div className="mt-2 flex gap-2">
              <Button size="small" onClick={save} loading={saving}>
                Save
              </Button>
              <Button size="small" variant="secondary" onClick={cancel} disabled={saving}>
                Cancel
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <p className={cn('break-words text-body', item.isDone ? 'text-ink-secondary line-through' : 'text-ink')}>
                {item.text}
              </p>
              {item.dueDate && (
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-caption font-medium',
                    isOverdue
                      ? 'bg-error-bg text-error'
                      : 'bg-warning-bg text-warning-text'
                  )}
                >
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {formatDueDate(item.dueDate)}
                </span>
              )}
            </div>
          </>
        )}
      </div>

      {!editing && (
        <div className="flex shrink-0 gap-1">
          <Button variant="icon" size="icon" aria-label={`Edit "${item.text}"`} onClick={startEdit}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button variant="icon" size="icon" aria-label={`Delete "${item.text}"`} onClick={() => onDelete(item)}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      )}
    </li>
  )
}
