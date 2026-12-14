import { useState } from 'react'
import Button from '../ui/Button.jsx'
import TextField from '../ui/TextField.jsx'
import { Plus } from '../ui/icons.js'
import { getItemTextError } from '../../lib/todoValidation.js'

// Adds one item to the current list. The field clears only after the item is saved.
export default function AddItemForm({ onAdd }) {
  const [text, setText] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (busy) return

    const message = getItemTextError(text)
    if (message) {
      setError(message)
      document.getElementById('new-item')?.focus()
      return
    }

    setBusy(true)
    try {
      await onAdd(text.trim(), { dueDate: dueDate || null })
      setText('')
      setDueDate('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-lg border border-line bg-surface p-4 shadow-sm">
      <div className="flex flex-col gap-3">
        <div className="flex-1">
          <TextField
            id="new-item"
            label="What do you need to do?"
            maxLength={500}
            placeholder="For example: Buy milk"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              if (error) setError('')
            }}
            error={error}
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-3">
          <div className="flex-1">
            <label htmlFor="due-date" className="block text-body-sm font-medium text-ink">
              Due date (optional)
            </label>
            <input
              type="datetime-local"
              id="due-date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className="mt-1 block w-full rounded-md border border-line bg-surface px-3 py-2 text-body text-ink placeholder-ink-tertiary focus:border-line-focus focus:outline-none focus:ring-2 focus:ring-primary-100"
            />
          </div>
          <Button type="submit" loading={busy} className="sm:shrink-0">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add item
          </Button>
        </div>
      </div>
    </form>
  )
}
