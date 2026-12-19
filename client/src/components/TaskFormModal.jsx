import { useState } from 'react'
import { PRIORITIES } from '../utils/constants'

const EMPTY = { title: '', description: '', priority: 'Medium', dueDate: '', dueTime: '' }

function validate(values) {
  const errors = {}
  if (!values.title.trim()) errors.title = 'Title is required.'
  else if (values.title.trim().length > 120) errors.title = 'Title must be 120 characters or fewer.'
  if (values.description.length > 1000) errors.description = 'Description must be 1000 characters or fewer.'
  if (values.dueDate) {
    const date = new Date(`${values.dueDate}T00:00:00`)
    if (Number.isNaN(date.getTime())) errors.dueDate = 'Enter a valid due date.'
  }
  if (values.dueTime && !/^\d{2}:\d{2}$/.test(values.dueTime)) errors.dueTime = 'Enter a valid time.'
  if (values.dueTime && !values.dueDate) errors.dueTime = 'Pick a due date to use a due time.'
  return errors
}

export default function TaskFormModal({ open, task, submitting, onSubmit, onClose }) {
  const [values, setValues] = useState(task ? { ...EMPTY, ...task } : EMPTY)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [initialised, setInitialised] = useState(null)

  if (open && initialised !== (task?.id || 'new')) {
    setInitialised(task?.id || 'new')
    setValues(task ? { ...EMPTY, ...task } : EMPTY)
    setErrors({})
    setFormError('')
  }

  if (!open) return null

  function handleChange(event) {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        priority: values.priority,
        dueDate: values.dueDate || '',
        dueTime: values.dueDate ? values.dueTime : '',
      })
    } catch (error) {
      setFormError(error.message)
    }
  }

  return (
    <div className="modal-overlay" onClick={submitting ? undefined : onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={task ? 'Edit task' : 'Add task'}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h3>{task ? 'Edit Task' : 'Add Task'}</h3>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {formError && <div className="alert alert-error">{formError}</div>}

            <div className="field">
              <label htmlFor="task-title">Title *</label>
              <input
                id="task-title"
                name="title"
                type="text"
                value={values.title}
                onChange={handleChange}
                placeholder="e.g. Finish internship assignment"
                autoFocus
              />
              {errors.title && <span className="field-error">{errors.title}</span>}
            </div>

            <div className="field">
              <label htmlFor="task-description">Description</label>
              <textarea
                id="task-description"
                name="description"
                rows={3}
                value={values.description}
                onChange={handleChange}
                placeholder="Optional details"
              />
              {errors.description && <span className="field-error">{errors.description}</span>}
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="task-priority">Priority</label>
                <select
                  id="task-priority"
                  name="priority"
                  value={values.priority}
                  onChange={handleChange}
                >
                  {PRIORITIES.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="task-due-date">Due date</label>
                <input
                  id="task-due-date"
                  name="dueDate"
                  type="date"
                  value={values.dueDate}
                  onChange={handleChange}
                />
                {errors.dueDate && <span className="field-error">{errors.dueDate}</span>}
              </div>

              <div className="field">
                <label htmlFor="task-due-time">Due time</label>
                <input
                  id="task-due-time"
                  name="dueTime"
                  type="time"
                  value={values.dueTime}
                  onChange={handleChange}
                />
                {errors.dueTime && <span className="field-error">{errors.dueTime}</span>}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving…' : task ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
