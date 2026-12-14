import { useCallback, useEffect, useState } from 'react'
import { adminService } from '../../services/api/adminService.js'

// GET /api/auth/me with the full server shape (id, role, status, email_verified).
// The auth context keeps its own smaller user object for display; this hook is
// used where role-based controls are needed.
export function useCurrentUser() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const data = await adminService.getCurrentUser()
      setUser(data)
      setError('')
      return data
    } catch (err) {
      setError(err.message ?? 'Could not load your account.')
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { user, loading, error, refresh }
}
