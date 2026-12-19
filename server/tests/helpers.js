process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-key'
process.env.CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'
process.env.NODE_ENV = 'test'

const assert = require('node:assert/strict')
const request = require('supertest')
const { MongoMemoryServer } = require('mongodb-memory-server')
const mongoose = require('mongoose')

const app = require('../server')

let mongo

async function setup() {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri())
}

async function teardown() {
  await mongoose.disconnect()
  if (mongo) await mongo.stop()
}

async function clearDb() {
  const collections = await mongoose.connection.db.collections()
  await Promise.all(collections.map((collection) => collection.deleteMany({})))
}

function api() {
  return request.agent(app)
}

async function registerUser(agent, overrides = {}) {
  const payload = {
    name: 'Test User',
    email: 'user@example.com',
    password: 'secret123',
    confirmPassword: 'secret123',
    ...overrides,
  }
  const res = await agent.post('/api/auth/register').send(payload)
  assert.equal(res.status, 201, `register failed: ${res.text}`)
  return res.body.data
}

async function loginUser(agent, email, password) {
  const res = await agent.post('/api/auth/login').send({ email, password })
  assert.equal(res.status, 200, `login failed: ${res.text}`)
  return res.body.data
}

async function createTask(agent, overrides = {}) {
  const res = await agent.post('/api/tasks').send({
    title: 'Sample task',
    description: 'Sample description',
    priority: 'Medium',
    dueDate: '2030-01-15',
    dueTime: '10:30',
    ...overrides,
  })
  assert.equal(res.status, 201, `create task failed: ${res.text}`)
  return res.body.data
}

module.exports = {
  assert,
  api,
  setup,
  teardown,
  clearDb,
  registerUser,
  loginUser,
  createTask,
}
