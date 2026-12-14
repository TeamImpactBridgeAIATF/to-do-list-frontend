import { useCallback, useEffect, useState } from 'react'
import { healthService } from '../../services/api/healthService.js'

const initial = { state: 'idle', message: '', checkedAt: null }

// Probes /health and /health/db independently so one failure cannot hide the other.
export function useSystemHealth({ autoRefreshMs = 0 } = {}) {
  const [api, setApi] = useState(initial)
  const [database, setDatabase] = useState(initial)
  const [loading, setLoading] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    const checkedAt = new Date().toISOString()

    async function probe(request) {
      try {
        const data = await request()
        return { state: 'ok', message: data?.status ?? 'healthy', checkedAt }
      } catch (error) {
        return { state: 'error', message: error.message ?? 'Unavailable', checkedAt }
      }
    }

    const [apiResult, dbResult] = await Promise.all([
      probe(healthService.getHealth),
      probe(healthService.getDatabaseHealth),
    ])
    setApi(apiResult)
    setDatabase(dbResult)
    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  useEffect(() => {
    if (!autoRefreshMs) return undefined
    const timer = window.setInterval(refresh, autoRefreshMs)
    return () => window.clearInterval(timer)
  }, [autoRefreshMs, refresh])

  return {
    api,
    database,
    loading,
    healthy: api.state === 'ok' && database.state === 'ok',
    refresh,
  }
}
