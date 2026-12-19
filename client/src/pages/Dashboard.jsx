import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import StatCard from '../components/StatCard'
import TaskBoard from '../components/TaskBoard'
import { CATEGORIES } from '../utils/constants'
import { isOverdue, isUpcoming } from '../utils/dates'
import useTasks from '../utils/useTasks'

export default function Dashboard() {
  const navigate = useNavigate()
  const { tasks, loading, error, refresh, create, update, remove, toggleStatus } = useTasks()

  const stats = useMemo(
    () => ({
      total: tasks.length,
      pending: tasks.filter((task) => task.status === 'Pending').length,
      completed: tasks.filter((task) => task.status === 'Completed').length,
      overdue: tasks.filter(isOverdue).length,
      upcoming: tasks.filter(isUpcoming).length,
    }),
    [tasks],
  )

  const categoryCounts = {
    all: stats.total,
    pending: stats.pending,
    completed: stats.completed,
    upcoming: stats.upcoming,
    overdue: stats.overdue,
  }

  const categoryRoutes = {
    all: '/tasks',
    pending: '/tasks',
    completed: '/tasks/completed',
    upcoming: '/tasks/upcoming',
    overdue: '/tasks/overdue',
  }

  return (
    <div className="page">
      <div className="stat-grid">
        <StatCard label="Total Tasks" value={stats.total} hint="All tasks you have created" />
        <StatCard label="Pending Tasks" value={stats.pending} hint="Not completed yet" tone="warning" />
        <StatCard label="Completed Tasks" value={stats.completed} hint="Finished tasks" tone="success" />
        <StatCard label="Overdue Tasks" value={stats.overdue} hint="Past their due date" tone="danger" />
      </div>

      <div className="category-chips" aria-label="Task categories">
        {CATEGORIES.map((item) => (
          <button
            key={item.value}
            type="button"
            className="chip"
            onClick={() => navigate(categoryRoutes[item.value])}
          >
            {item.label}
            <span className="chip-count">{categoryCounts[item.value]}</span>
          </button>
        ))}
      </div>

      <div className="section-header">
        <h2>Your Tasks</h2>
        <p>Search, filter and manage everything in one place.</p>
      </div>

      <TaskBoard
        category="all"
        tasks={tasks}
        loading={loading}
        error={error}
        onRetry={refresh}
        onCreate={create}
        onUpdate={update}
        onRemove={remove}
        onToggle={toggleStatus}
      />
    </div>
  )
}
