const MS_PER_DAY = 24 * 60 * 60 * 1000

export function dueAt(task) {
  if (!task?.dueDate) return null
  const time = task.dueTime || '23:59'
  return new Date(`${task.dueDate.slice(0, 10)}T${time}`)
}

export function isOverdue(task) {
  const at = dueAt(task)
  return task.status === 'Pending' && at !== null && at.getTime() < Date.now()
}

export function isUpcoming(task) {
  const at = dueAt(task)
  if (task.status !== 'Pending' || at === null) return false
  const diff = at.getTime() - Date.now()
  return diff >= 0 && diff <= 7 * MS_PER_DAY
}

export function formatDate(value) {
  if (!value) return 'No due date'
  const date = new Date(`${value.slice(0, 10)}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDue(task) {
  if (!task?.dueDate) return 'No due date'
  const date = formatDate(task.dueDate)
  return task.dueTime ? `${date}, ${task.dueTime}` : date
}

export function formatDateTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
