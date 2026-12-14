import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import { ArrowDown, ArrowLeft, ArrowUp } from '../components/ui/icons.js'
import { useAuth } from '../hooks/useAuth.js'
import { useItemReorder } from '../features/items/useItemReorder.js'
import { todoService } from '../services/data/todoService.js'

// Dedicated screen for POST /api/lists/{list_id}/items/reorder.
export default function ReorderPage() {
  const { listId } = useParams()
  const { user } = useAuth()
  const [listName, setListName] = useState('')
  const { items, loading, saving, error, notice, isDirty, move, save, reset } = useItemReorder(listId)

  useEffect(() => {
    let active = true
    todoService.getList(user?.email ?? null, listId)
      .then((list) => { if (active) setListName(list.name) })
      .catch(() => { if (active) setListName('This list') })
    return () => { active = false }
  }, [user, listId])

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
      <Link to={`/lists/${listId}`} className="inline-flex min-h-11 items-center gap-2 self-start text-body-sm font-medium text-link hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to list
      </Link>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-h2 text-ink">Reorder items</h1>
          <p className="mt-2 break-words text-body text-ink-secondary">{listName}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={reset} disabled={!isDirty || saving}>Reset</Button>
          <Button onClick={save} loading={saving} disabled={!isDirty || saving || items.length === 0}>
            Save order
          </Button>
        </div>
      </header>

      {error && <Alert tone="error" title="Could not update the order">{error}</Alert>}
      {notice && <Alert tone="success">{notice}</Alert>}
      {isDirty && <Alert tone="warning">You have unsaved changes.</Alert>}

      {loading ? (
        <p role="status" className="text-body text-ink-secondary">Loading items…</p>
      ) : items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line-strong bg-surface px-6 py-12 text-center text-body text-ink-secondary">
          This list has no items to reorder.
        </p>
      ) : (
        <ol className="flex flex-col gap-2">
          {items.map((item, index) => (
            <li key={item.id} className="flex items-center gap-3 rounded-md border border-line bg-surface px-4 py-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-50 text-body-sm font-semibold text-primary-700">
                {index + 1}
              </span>
              <span className={`min-w-0 flex-1 break-words text-body-sm ${item.isDone ? 'text-ink-tertiary line-through' : 'text-ink'}`}>
                {item.text}
              </span>
              <div className="flex gap-1">
                <Button
                  variant="icon"
                  size="icon"
                  disabled={index === 0 || saving}
                  onClick={() => move(index, -1)}
                  aria-label={`Move ${item.text} up`}
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="icon"
                  size="icon"
                  disabled={index === items.length - 1 || saving}
                  onClick={() => move(index, 1)}
                  aria-label={`Move ${item.text} down`}
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <p className="text-caption text-ink-tertiary">
        {items.length} {items.length === 1 ? 'item' : 'items'} · positions are saved on the server.
      </p>
    </div>
  )
}
