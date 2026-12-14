// Pure rules for counting, ordering and filtering items. No React, so they are easy to test.

export const FILTERS = ['all', 'open', 'done']

// Counts for a list of items, used for the "3 open, 1 done" text and the progress bar.
export function summariseItems(items) {
  const total = items.length
  const done = items.filter((item) => item.isDone).length
  return {
    total,
    done,
    open: total - done,
    progress: total === 0 ? 0 : Math.round((done / total) * 100),
  }
}

// Open items first, then completed items. Within each group, sort by due date:
// 1. Upcoming items (has dueDate, future) - soonest first
// 2. Overdue items (has dueDate, past) - least overdue first
// 3. Items without due dates - keep position/createdAt order
export function sortItems(items) {
  return [...items].sort((a, b) => {
    // Primary sort: open items before done items
    if (a.isDone !== b.isDone) return a.isDone ? 1 : -1
    
    // Secondary sort: within the same completion status, sort by due date
    const now = new Date()
    const aDueDate = a.dueDate ? new Date(a.dueDate) : null
    const bDueDate = b.dueDate ? new Date(b.dueDate) : null
    
    const aIsOverdue = aDueDate && aDueDate < now
    const bIsOverdue = bDueDate && bDueDate < now
    
    // Both have due dates
    if (aDueDate && bDueDate) {
      // Both upcoming or both overdue: sort by date (soonest/least overdue first)
      if (aIsOverdue === bIsOverdue) {
        return aDueDate - bDueDate
      }
      // Upcoming before overdue
      return aIsOverdue ? 1 : -1
    }
    
    // Only one has a due date: items with dates come before items without
    if (aDueDate && !bDueDate) return -1
    if (!aDueDate && bDueDate) return 1
    
    // Neither has a due date: use position, then createdAt
    if (a.position !== b.position) return a.position - b.position
    return String(a.createdAt).localeCompare(String(b.createdAt))
  })
}

export function filterItems(items, filter) {
  if (filter === 'open') return items.filter((item) => !item.isDone)
  if (filter === 'done') return items.filter((item) => item.isDone)
  return items
}
