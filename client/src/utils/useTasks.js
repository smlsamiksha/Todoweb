import { useCallback, useEffect, useState } from 'react'
import * as taskService from '../services/taskService'

export default function useTasks() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await taskService.getTasks()
      setTasks(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  async function create(data) {
    const task = await taskService.createTask(data)
    setTasks((prev) => [task, ...prev])
    return task
  }

  async function update(id, data) {
    const task = await taskService.updateTask(id, data)
    setTasks((prev) => prev.map((item) => (item.id === id ? task : item)))
    return task
  }

  async function remove(id) {
    await taskService.deleteTask(id)
    setTasks((prev) => prev.filter((item) => item.id !== id))
  }

  async function toggleStatus(task) {
    const status = task.status === 'Completed' ? 'Pending' : 'Completed'
    const updated = await taskService.setTaskStatus(task.id, status)
    setTasks((prev) => prev.map((item) => (item.id === task.id ? updated : item)))
    return updated
  }

  return { tasks, loading, error, refresh, create, update, remove, toggleStatus }
}
