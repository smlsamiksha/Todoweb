const { after, before, beforeEach, test } = require('node:test')
const mongoose = require('mongoose')
const Task = require('../models/Task')
const { assert, api, setup, teardown, clearDb, registerUser, createTask } = require('./helpers')

let userA
let userB
let agentA
let agentB

before(async () => {
  await setup()
})

after(async () => {
  await teardown()
})

beforeEach(async () => {
  await clearDb()
  agentA = api()
  agentB = api()
  userA = await registerUser(agentA, { name: 'User A', email: 'usera@example.com' })
  userB = await registerUser(agentB, { name: 'User B', email: 'userb@example.com' })
})

test('POST /api/tasks creates a task owned by the authenticated user', async () => {
  const res = await agentA.post('/api/tasks').send({
    title: 'Write report',
    description: 'Quarterly report',
    priority: 'High',
    dueDate: '2030-03-10',
    dueTime: '09:00',
  })

  assert.equal(res.status, 201)
  assert.equal(res.body.data.title, 'Write report')
  assert.equal(res.body.data.priority, 'High')
  assert.equal(res.body.data.status, 'Pending')
  assert.equal(res.body.data.user, userA.id)
  assert.ok(res.body.data.createdAt)
  assert.ok(res.body.data.updatedAt)

  const stored = await Task.findById(res.body.data.id)
  assert.equal(stored.user.toString(), userA.id)
})

test('POST /api/tasks ignores a client-supplied user id', async () => {
  const res = await agentA.post('/api/tasks').send({
    title: 'Spoofed owner',
    priority: 'Low',
    dueDate: '',
    dueTime: '',
    user: userB.id,
  })

  assert.equal(res.status, 201)
  assert.equal(res.body.data.user, userA.id)
})

test('POST /api/tasks validates required fields and formats', async () => {
  const noTitle = await agentA.post('/api/tasks').send({ priority: 'High' })
  assert.equal(noTitle.status, 400)

  const badPriority = await agentA.post('/api/tasks').send({ title: 'Task', priority: 'Urgent' })
  assert.equal(badPriority.status, 400)

  const badDate = await agentA.post('/api/tasks').send({ title: 'Task', priority: 'Low', dueDate: '15/03/2030' })
  assert.equal(badDate.status, 400)

  const timeWithoutDate = await agentA.post('/api/tasks').send({
    title: 'Task',
    priority: 'Low',
    dueDate: '',
    dueTime: '10:00',
  })
  assert.equal(timeWithoutDate.status, 400)

  const badTime = await agentA.post('/api/tasks').send({
    title: 'Task',
    priority: 'Low',
    dueDate: '2030-03-15',
    dueTime: '25:99',
  })
  assert.equal(badTime.status, 400)
})

test('GET /api/tasks returns only the authenticated user’s tasks', async () => {
  await createTask(agentA, { title: 'A task one' })
  await createTask(agentA, { title: 'A task two' })
  await createTask(agentB, { title: 'B task one' })

  const listA = await agentA.get('/api/tasks')
  const listB = await agentB.get('/api/tasks')

  assert.equal(listA.status, 200)
  assert.equal(listA.body.data.length, 2)
  assert.ok(listA.body.data.every((task) => task.title.startsWith('A ')))
  assert.ok(listA.body.data.every((task) => task.user === userA.id))

  assert.equal(listB.body.data.length, 1)
  assert.equal(listB.body.data[0].title, 'B task one')
  assert.equal(listB.body.data[0].user, userB.id)
})

test('GET /api/tasks supports search, status, priority and sort query options', async () => {
  await createTask(agentA, { title: 'Buy groceries', priority: 'Low', dueDate: '2030-05-01', dueTime: '08:00' })
  await createTask(agentA, { title: 'Call dentist', priority: 'High', dueDate: '2030-04-01', dueTime: '09:00' })
  const third = await createTask(agentA, {
    title: 'Finish assignment',
    priority: 'High',
    dueDate: '2030-03-01',
    dueTime: '10:00',
  })
  await agentA.patch(`/api/tasks/${third.id}/status`).send({ status: 'Completed' })

  const search = await agentA.get('/api/tasks').query({ search: 'dentist' })
  assert.equal(search.body.data.length, 1)
  assert.equal(search.body.data[0].title, 'Call dentist')

  const pending = await agentA.get('/api/tasks').query({ status: 'Pending' })
  assert.equal(pending.body.data.length, 2)

  const high = await agentA.get('/api/tasks').query({ priority: 'High' })
  assert.equal(high.body.data.length, 2)

  const sortedAsc = await agentA.get('/api/tasks').query({ sort: 'dueDate', order: 'asc' })
  assert.deepEqual(
    sortedAsc.body.data.map((task) => task.title),
    ['Finish assignment', 'Call dentist', 'Buy groceries'],
  )

  const sortedDesc = await agentA.get('/api/tasks').query({ sort: 'dueDate', order: 'desc' })
  assert.deepEqual(
    sortedDesc.body.data.map((task) => task.title),
    ['Buy groceries', 'Call dentist', 'Finish assignment'],
  )

  const escaped = await agentA.get('/api/tasks').query({ search: '.' })
  assert.equal(escaped.status, 200)
  assert.equal(escaped.body.data.length, 0)
})

test('GET /api/tasks/:id returns a single owned task', async () => {
  const task = await createTask(agentA, { title: 'Single task' })
  const res = await agentA.get(`/api/tasks/${task.id}`)
  assert.equal(res.status, 200)
  assert.equal(res.body.data.title, 'Single task')
})

test('PUT /api/tasks/:id updates an owned task', async () => {
  const task = await createTask(agentA)
  const res = await agentA.put(`/api/tasks/${task.id}`).send({
    title: 'Updated title',
    description: 'Updated description',
    priority: 'High',
    dueDate: '2030-06-20',
    dueTime: '14:45',
  })

  assert.equal(res.status, 200)
  assert.equal(res.body.data.title, 'Updated title')
  assert.equal(res.body.data.priority, 'High')
  assert.equal(res.body.data.dueDate, '2030-06-20')
  assert.equal(res.body.data.dueTime, '14:45')
  assert.equal(res.body.data.user, userA.id)
})

test('DELETE /api/tasks/:id removes an owned task', async () => {
  const task = await createTask(agentA)
  const res = await agentA.delete(`/api/tasks/${task.id}`)
  assert.equal(res.status, 200)

  const list = await agentA.get('/api/tasks')
  assert.equal(list.body.data.length, 0)
  assert.equal(await Task.findById(task.id), null)
})

test('PATCH /api/tasks/:id/status completes and reopens a task', async () => {
  const task = await createTask(agentA)

  const complete = await agentA.patch(`/api/tasks/${task.id}/status`).send({ status: 'Completed' })
  assert.equal(complete.status, 200)
  assert.equal(complete.body.data.status, 'Completed')

  const reopen = await agentA.patch(`/api/tasks/${task.id}/status`).send({ status: 'Pending' })
  assert.equal(reopen.status, 200)
  assert.equal(reopen.body.data.status, 'Pending')

  const invalid = await agentA.patch(`/api/tasks/${task.id}/status`).send({ status: 'Done' })
  assert.equal(invalid.status, 400)
})

test('Due date and due time are stored exactly as provided', async () => {
  const res = await agentA.post('/api/tasks').send({
    title: 'Timed task',
    priority: 'Medium',
    dueDate: '2030-12-31',
    dueTime: '23:59',
  })

  assert.equal(res.status, 201)
  assert.equal(res.body.data.dueDate, '2030-12-31')
  assert.equal(res.body.data.dueTime, '23:59')
})

test('Privacy: user A cannot read, edit, delete or complete user B’s task', async () => {
  const taskB = await createTask(agentB, { title: 'Private B task' })

  const read = await agentA.get(`/api/tasks/${taskB.id}`)
  assert.equal(read.status, 404)
  assert.equal(read.body.data, undefined)

  const edit = await agentA.put(`/api/tasks/${taskB.id}`).send({
    title: 'Hacked title',
    priority: 'Low',
    dueDate: '',
    dueTime: '',
  })
  assert.equal(edit.status, 404)

  const remove = await agentA.delete(`/api/tasks/${taskB.id}`)
  assert.equal(remove.status, 404)

  const complete = await agentA.patch(`/api/tasks/${taskB.id}/status`).send({ status: 'Completed' })
  assert.equal(complete.status, 404)

  const stillThere = await Task.findById(taskB.id)
  assert.ok(stillThere)
  assert.equal(stillThere.title, 'Private B task')
  assert.equal(stillThere.status, 'Pending')

  const listB = await agentB.get('/api/tasks')
  assert.equal(listB.body.data.length, 1)
})

test('Privacy: cross-user access with an invalid task id also returns 404', async () => {
  const fakeId = new mongoose.Types.ObjectId().toString()
  const res = await agentA.get(`/api/tasks/${fakeId}`)
  assert.equal(res.status, 404)
})

test('Privacy: task counts stay isolated between users after mixed operations', async () => {
  const a1 = await createTask(agentA, { title: 'A1' })
  await createTask(agentA, { title: 'A2' })
  await createTask(agentA, { title: 'A3' })
  await createTask(agentB, { title: 'B1' })
  const b2 = await createTask(agentB, { title: 'B2' })

  await agentA.patch(`/api/tasks/${a1.id}/status`).send({ status: 'Completed' })
  await agentA.delete(`/api/tasks/${b2.id}`)

  const listA = await agentA.get('/api/tasks')
  const listB = await agentB.get('/api/tasks')

  assert.equal(listA.body.data.length, 3)
  assert.equal(listB.body.data.length, 2)
  assert.ok(listA.body.data.some((task) => task.title === 'A1' && task.status === 'Completed'))
  assert.ok(listB.body.data.some((task) => task.title === 'B2'))
})
