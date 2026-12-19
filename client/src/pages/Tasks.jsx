import TaskBoard from '../components/TaskBoard'
import useTasks from '../utils/useTasks'

const HEADINGS = {
  all: { title: 'All Tasks', subtitle: 'Every task in your account.' },
  pending: { title: 'Pending Tasks', subtitle: 'Tasks that still need to be done.' },
  completed: { title: 'Completed Tasks', subtitle: 'Tasks you have finished.' },
  upcoming: { title: 'Upcoming Tasks', subtitle: 'Pending tasks due within the next 7 days.' },
  overdue: { title: 'Overdue Tasks', subtitle: 'Pending tasks whose due date and time have passed.' },
}

export default function Tasks({ category = 'all' }) {
  const { tasks, loading, error, refresh, create, update, remove, toggleStatus } = useTasks()
  const heading = HEADINGS[category] || HEADINGS.all

  return (
    <div className="page">
      <div className="section-header">
        <h2>{heading.title}</h2>
        <p>{heading.subtitle}</p>
      </div>

      <TaskBoard
        category={category}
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
