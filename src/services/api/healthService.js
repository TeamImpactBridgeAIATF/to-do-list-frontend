import { API_BASE_URL } from '../../config/apiConfig.js'
import { createApiClient } from './apiClient.js'

// Public health probes (no authentication). They use the same client as the
// rest of the app so cookies and error handling stay consistent.
export function createHealthService(client) {
  return {
    getHealth: () => client.get('/health'),
    getDatabaseHealth: () => client.get('/health/db'),
  }
}

export const healthService = createHealthService(createApiClient({ baseUrl: API_BASE_URL }))
