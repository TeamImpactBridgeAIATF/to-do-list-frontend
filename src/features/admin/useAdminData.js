import { useCallback, useEffect, useState } from 'react'
import { adminService } from '../../services/api/adminService.js'

const defaultFilters = { search: '', role: '', includeDeleted: false, skip: 0, limit: 100 }

// Data layer for admin screens: statistics, user directory (with the documented
// filters/pagination) and system configuration. Errors are returned to the page.
export function useAdminData({ enabled = true } = {}) {
  const [config, setConfig] = useState(null)
  const [configError, setConfigError] = useState('')
  const [configNotice, setConfigNotice] = useState('')
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [totalUsers, setTotalUsers] = useState(0)
  const [usersError, setUsersError] = useState('')
  const [filters, setFilters] = useState(defaultFilters)
  const [loadingConfig, setLoadingConfig] = useState(false)
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [busy, setBusy] = useState(false)

  const loadConfig = useCallback(async () => {
    setLoadingConfig(true)
    try {
      setConfig(await adminService.getConfig())
      setConfigError('')
    } catch (error) {
      setConfigError(error.message ?? 'Could not load configuration.')
    } finally {
      setLoadingConfig(false)
    }
  }, [])

  const loadStats = useCallback(async () => {
    try {
      const [system, roles] = await Promise.all([
        adminService.getSystemStats(),
        adminService.getRoleStats(),
      ])
      setStats({ system, roles })
    } catch {
      // Supplementary data; the main screens still work without it.
    }
  }, [])

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true)
    try {
      const page = await adminService.listUsers(filters)
      setUsers(page.items)
      setTotalUsers(page.total)
      setUsersError('')
    } catch (error) {
      setUsersError(error.message ?? 'Could not load users.')
    } finally {
      setLoadingUsers(false)
    }
  }, [filters])

  useEffect(() => {
    if (!enabled) return
    loadConfig()
    loadStats()
  }, [enabled, loadConfig, loadStats])

  useEffect(() => {
    if (enabled) loadUsers()
  }, [enabled, loadUsers])

  const updateFilters = useCallback((changes) => {
    setFilters((previous) => ({ ...previous, ...changes, skip: changes.skip ?? 0 }))
  }, [])

  const saveConfig = useCallback(async (nextConfig) => {
    setBusy(true)
    setConfigNotice('')
    try {
      setConfig(await adminService.updateConfig(nextConfig))
      setConfigNotice('Configuration saved.')
      return { ok: true }
    } catch (error) {
      // PUT is documented as 501 until the backend persists configuration.
      const message = error.message ?? 'Could not save configuration.'
      setConfigNotice(message)
      return { ok: false, message }
    } finally {
      setBusy(false)
    }
  }, [])

  const runUserAction = useCallback(async (action) => {
    setBusy(true)
    setUsersError('')
    try {
      await action()
      await loadUsers()
      return { ok: true }
    } catch (error) {
      const message = error.message ?? 'Could not complete the action.'
      setUsersError(message)
      return { ok: false, message }
    } finally {
      setBusy(false)
    }
  }, [loadUsers])

  return {
    config, configError, configNotice, stats,
    users, totalUsers, usersError, filters,
    loadingConfig, loadingUsers, busy,
    loadConfig, loadStats, loadUsers, updateFilters, saveConfig, runUserAction,
  }
}
