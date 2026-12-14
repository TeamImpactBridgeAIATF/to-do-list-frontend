import { useCallback, useEffect, useState } from 'react'
import { adminService } from '../../services/api/adminService.js'

// Soft-deleted data for the admin dashboard's recovery tab.
export function useAdminRecovery({ enabled = true } = {}) {
  const [users, setUsers] = useState([])
  const [lists, setLists] = useState([])
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [deletedUsers, deletedLists, deletedItems] = await Promise.all([
        adminService.listDeletedUsers(),
        adminService.listDeletedLists(),
        adminService.listDeletedItems(),
      ])
      setUsers(deletedUsers.items)
      setLists(deletedLists.items)
      setItems(deletedItems.items)
      setError('')
    } catch (err) {
      setError(err.message ?? 'Could not load deleted data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (enabled) load()
  }, [enabled, load])

  const run = useCallback(async (action) => {
    setBusy(true)
    try {
      await action()
      await load()
      return { ok: true }
    } catch (err) {
      return { ok: false, message: err.message ?? 'Could not complete the action.' }
    } finally {
      setBusy(false)
    }
  }, [load])

  return {
    users, lists, items, loading, busy, error,
    reload: load,
    restoreUser: (id) => run(() => adminService.restore('users', id)),
    restoreList: (id) => run(() => adminService.restore('lists', id)),
    restoreItem: (id) => run(() => adminService.restore('items', id)),
    purgeUser: (id) => run(() => adminService.purge('users', id)),
    purgeList: (id) => run(() => adminService.purge('lists', id)),
    purgeItem: (id) => run(() => adminService.purge('items', id)),
  }
}
