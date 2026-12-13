import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { todoService } from '../../services/data/todoService.js'

// Loads the signed-in user's lists with their item counts, and provides create, rename and delete.
// Every change reloads the list, so the screen always shows what is stored.
export function useListsOverview() {
  const { user } = useAuth()
  const userKey = user?.email ?? null
  const [lists, setLists] = useState([])
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error'
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const data = await todoService.listLists(userKey)
      setLists(data)
      setError('')
      setStatus('ready')
    } catch (err) {
      setError(err.message)
      setStatus('error')
    }
  }, [userKey])

  useEffect(() => {
    load()
  }, [load])

  // Errors are thrown so the calling form or dialog can show them next to the field.
  const createList = useCallback(
    async (name) => {
      const list = await todoService.createList(userKey, name)
      await load()
      return list
    },
    [userKey, load]
  )

  const renameList = useCallback(
    async (listId, name) => {
      await todoService.renameList(userKey, listId, name)
      await load()
    },
    [userKey, load]
  )

  const deleteList = useCallback(
    async (listId) => {
      await todoService.deleteList(userKey, listId)
      await load()
    },
    [userKey, load]
  )

  return { lists, status, error, reload: load, createList, renameList, deleteList }
}
