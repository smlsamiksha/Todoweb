import { useMemo, useState } from 'react'
import ConfirmDialog from './ConfirmDialog'
import EmptyState from './EmptyState'
import Spinner from './Spinner'
import TaskFormModal from './TaskFormModal'
import TaskTable from './TaskTable'
import { useToast } from './Toast'
import { CATEGORIES, PRIORITIES } from '../utils/constants'
import { dueAt, isOverdue, isUpcoming } from '../utils/dates'

const SORTS = [
  { value: 'due-asc', label: 'Due date (soonest first)' },
  { value: 'due-desc', label: 'Due date (latest first)' },
  { value: 'newest', label: 'Recently added' },
]

function matchesCategory(task, category) {
  if (category === 'pending') return task.status === 'Pending'
  if (category === 'completed') return task.status === 'Completed'
  if (category === 'upcoming') return isUpcoming(task)
  if (category === 'overdue') return isOverdue(task)
  return true
}

export default function TaskBoard({ category = 'all', tasks, loading, error, onRetry, onCreate, onUpdate, onRemove, onToggle }) {
  const { showToast } = useToast()
  const [filter, setFilter] = useState(category)
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('all')
  const [sort, setSort] = useState('due-asc')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [confirming, setConfirming] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [busyId, setBusyId] = useState(null)

  const [lastCategory, setLastCategory] = useState(category)
  if (lastCategory !== category) {
    setLastCategory(category)
    setFilter(category)
  }

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase()
    const list = tasks.filter((task) => {
      if (!matchesCategory(task, filter)) return false
      if (priority !== 'all' && task.priority !== priority) return false
      if (query && !task.title.toLowerCase().includes(query)) return false
      return true
    })

    return list.sort((a, b) => {
      if (sort === 'newest') return new Date(b.createdAt) - new Date(a.createdAt)
      const aTime = dueAt(a)?.getTime() ?? Infinity
      const bTime = dueAt(b)?.getTime() ?? Infinity
      return sort === 'due-desc' ? bTime - aTime : aTime - bTime
    })
  }, [tasks, filter, search, priority, sort])

  async function handleCreate(values) {
    setSaving(true)
    try {
      await onCreate(values)
      setModalOpen(false)
      showToast('Task created.')
    } finally {
      setSaving(false)
    }
  }

  async function handleUpdate(values) {
    setSaving(true)
    try {
      await onUpdate(editing.id, values)
      setModalOpen(false)
      setEditing(null)
      showToast('Task updated.')
    } finally {
      setSaving(false)
    }
  }

  async function handleToggle(task) {
    setBusyId(task.id)
    try {
      await onToggle(task)
      showToast(task.status === 'Completed' ? 'Task reopened.' : 'Task completed.')
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await onRemove(confirming.id)
      setConfirming(null)
      showToast('Task deleted.')
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setDeleting(false)
    }
  }

  const activeCategory = CATEGORIES.find((item) => item.value === filter) || CATEGORIES[0]

  return (
    <section className="task-board">
      <div className="board-toolbar">
        <div className="board-filters">
          <input
            type="search"
            className="input-search"
            placeholder="Search by title…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search tasks by title"
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter by category"
          >
            {CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            aria-label="Filter by priority"
          >
            <option value="all">All priorities</option>
            {PRIORITIES.map((item) => (
              <option key={item} value={item}>
                {item} priority
              </option>
            ))}
          </select>

          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort tasks">
            {SORTS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <button type="button" className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true) }}>
          + Add Task
        </button>
      </div>

      {loading ? (
        <div className="panel-state">
          <Spinner />
          <span>Loading tasks…</span>
        </div>
      ) : error ? (
        <div className="panel-state panel-error">
          <p>{error}</p>
          <button type="button" className="btn btn-secondary" onClick={onRetry}>
            Try again
          </button>
        </div>
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          title={search || filter !== 'all' || priority !== 'all' ? 'No tasks match your filters' : 'No tasks yet'}
          hint={
            search || filter !== 'all' || priority !== 'all'
              ? 'Adjust or clear the filters to see more tasks.'
              : 'Create your first task to get started.'
          }
          action={
            <button type="button" className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true) }}>
              + Add Task
            </button>
          }
        />
      ) : (
        <>
          <p className="result-count">
            {visibleTasks.length} of {tasks.length} task{tasks.length === 1 ? '' : 's'} · {activeCategory.label}
          </p>
          <TaskTable
            tasks={visibleTasks}
            onEdit={(task) => { setEditing(task); setModalOpen(true) }}
            onDelete={setConfirming}
            onToggle={handleToggle}
            busyId={busyId}
          />
        </>
      )}

      <TaskFormModal
        open={modalOpen}
        task={editing}
        submitting={saving}
        onSubmit={editing ? handleUpdate : handleCreate}
        onClose={() => { setModalOpen(false); setEditing(null) }}
      />

      <ConfirmDialog
        open={Boolean(confirming)}
        title="Delete task"
        message={`Are you sure you want to delete "${confirming?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirming(null)}
      />
    </section>
  )
}
