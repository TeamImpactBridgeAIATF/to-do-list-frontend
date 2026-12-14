import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { todoService } from '../../services/data/todoService.js'

// POST /api/lists/{list_id}/items/reorder with optimistic moves and rollback.
export function useItemReorder(listId) {
  const { user } = useAuth()
  const userKey = user?.email ?? null
  const [items, setItems] = useState([])
  const [savedIds, setSavedIds] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    if (!userKey || !listId) return
    setLoading(true)
    try {
      const loaded = await todoService.listItems(userKey, listId)
      setItems(loaded)
      setSavedIds(loaded.map((item) => item.id))
      setError('')
    } catch (err) {
      setError(err.message ?? 'Could not load items.')
    } finally {
      setLoading(false)
    }
  }, [userKey, listId])

  useEffect(() => {
    load()
  }, [load])

  const move = useCallback((index, direction) => {
    setNotice('')
    setItems((current) => {
      const target = index + direction
      if (target < 0 || target >= current.length) return current
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }, [])

  const isDirty = items.map((item) => item.id).join('|') !== savedIds.join('|')

  const save = useCallback(async () => {
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const ordered = await todoService.reorderItems(
        userKey,
        listId,
        items.map((item) => item.id)
      )
      setItems(ordered)
      setSavedIds(ordered.map((item) => item.id))
      setNotice('Order saved.')
      return { ok: true }
    } catch (err) {
      setError(err.message ?? 'Could not save the order.')
      setItems((current) => {
        const byId = new Map(current.map((item) => [item.id, item]))
        return savedIds.map((id) => byId.get(id)).filter(Boolean)
      })
      return { ok: false }
    } finally {
      setSaving(false)
    }
  }, [userKey, listId, items, savedIds])

  const reset = useCallback(() => {
    const byId = new Map(items.map((item) => [item.id, item]))
    setItems(savedIds.map((id) => byId.get(id)).filter(Boolean))
    setNotice('')
    setError('')
  }, [items, savedIds])

  return { items, loading, saving, error, notice, isDirty, move, save, reset, reload: load }
}
