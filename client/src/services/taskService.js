import api from './api'

export async function getTasks() {
  const res = await api.get('/tasks')
  return res.data.data
}

export async function createTask(data) {
  const res = await api.post('/tasks', data)
  return res.data.data
}

export async function updateTask(id, data) {
  const res = await api.put(`/tasks/${id}`, data)
  return res.data.data
}

export async function deleteTask(id) {
  const res = await api.delete(`/tasks/${id}`)
  return res.data.data
}

export async function setTaskStatus(id, status) {
  const res = await api.patch(`/tasks/${id}/status`, { status })
  return res.data.data
}
