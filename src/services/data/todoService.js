import { API_BASE_URL, DATA_MODE } from '../../config/apiConfig.js'
import { createApiClient } from '../api/apiClient.js'
import { createApiDataAdapter } from './apiDataAdapter.js'
import { devDataAdapter } from './devDataAdapter.js'

// The ONE entry point the screens use for lists and items.
// Choose the data source here only:
//   'dev' -> devDataAdapter (browser storage, development only)
//   'api' -> apiDataAdapter (the backend, through apiClient)
// The screens never import either adapter directly.
const adapter =
  DATA_MODE === 'dev' ? devDataAdapter : createApiDataAdapter(createApiClient({ baseUrl: API_BASE_URL }))

export const todoService = {
  mode: DATA_MODE,
  listLists: (userKey) => adapter.listLists(userKey),
  getList: (userKey, listId) => adapter.getList(userKey, listId),
  createList: (userKey, name) => adapter.createList(userKey, name),
  renameList: (userKey, listId, name) => adapter.renameList(userKey, listId, name),
  deleteList: (userKey, listId) => adapter.deleteList(userKey, listId),
  listItems: (userKey, listId, options) => adapter.listItems(userKey, listId, options),
  getItem: (userKey, listId, itemId) => adapter.getItem(userKey, listId, itemId),
  createItem: (userKey, listId, text, options) => adapter.createItem(userKey, listId, text, options),
  updateItem: (userKey, listId, itemId, changes) => adapter.updateItem(userKey, listId, itemId, changes),
  toggleItem: (userKey, listId, itemId, isDone) => adapter.toggleItem(userKey, listId, itemId, isDone),
  reorderItems: (userKey, listId, itemIds) => adapter.reorderItems(userKey, listId, itemIds),
  deleteItem: (userKey, listId, itemId) => adapter.deleteItem(userKey, listId, itemId),
}
