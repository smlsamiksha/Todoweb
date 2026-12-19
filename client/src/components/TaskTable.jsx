import { formatDue, isOverdue } from '../utils/dates'

function priorityClass(priority) {
  return `badge badge-priority-${priority.toLowerCase()}`
}

function statusBadge(task) {
  if (task.status === 'Completed') return <span className="badge badge-completed">Completed</span>
  if (isOverdue(task)) return <span className="badge badge-overdue">Overdue</span>
  return <span className="badge badge-pending">Pending</span>
}

export default function TaskTable({ tasks, onEdit, onDelete, onToggle, busyId }) {
  return (
    <div className="task-list">
      <div className="task-grid task-grid-header" aria-hidden="true">
        <span>Task</span>
        <span>Priority</span>
        <span>Due</span>
        <span>Status</span>
        <span className="task-actions-col">Actions</span>
      </div>

      {tasks.map((task) => (
        <div className="task-grid task-row" key={task.id}>
          <div className="task-info">
            <span className="task-title">{task.title}</span>
            {task.description && <span className="task-description">{task.description}</span>}
            <span className="task-mobile-meta">
              <span className={priorityClass(task.priority)}>{task.priority}</span>
              {statusBadge(task)}
              <span className="task-due-mobile">{formatDue(task)}</span>
            </span>
          </div>

          <span className="task-cell task-cell-priority">
            <span className={priorityClass(task.priority)}>{task.priority}</span>
          </span>

          <span className="task-cell task-due">{formatDue(task)}</span>

          <span className="task-cell">{statusBadge(task)}</span>

          <span className="task-cell task-actions">
            <button
              type="button"
              className={`btn btn-sm ${task.status === 'Completed' ? 'btn-secondary' : 'btn-success'}`}
              onClick={() => onToggle(task)}
              disabled={busyId === task.id}
            >
              {task.status === 'Completed' ? 'Reopen' : 'Complete'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onEdit(task)}
              disabled={busyId === task.id}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn-danger-ghost btn-sm"
              onClick={() => onDelete(task)}
              disabled={busyId === task.id}
            >
              Delete
            </button>
          </span>
        </div>
      ))}
    </div>
  )
}
