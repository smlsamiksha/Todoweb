const { after, before, beforeEach, test } = require('node:test')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const User = require('../models/User')
const { assert, api, setup, teardown, clearDb, registerUser, loginUser } = require('./helpers')

before(async () => {
  await setup()
})

after(async () => {
  await teardown()
})

beforeEach(async () => {
  await clearDb()
})

test('POST /api/auth/register creates a user, hashes the password and sets an http-only cookie', async () => {
  const agent = api()
  const res = await agent.post('/api/auth/register').send({
    name: 'Alice Wonder',
    email: 'alice@example.com',
    password: 'secret123',
    confirmPassword: 'secret123',
  })

  assert.equal(res.status, 201)
  assert.equal(res.body.success, true)
  assert.equal(res.body.data.name, 'Alice Wonder')
  assert.equal(res.body.data.email, 'alice@example.com')
  assert.equal(res.body.data.password, undefined)
  assert.ok(res.body.data.id)

  const cookie = res.headers['set-cookie'].join(';')
  assert.match(cookie, /token=/)
  assert.match(cookie, /HttpOnly/i)

  const user = await User.findOne({ email: 'alice@example.com' }).select('+password')
  assert.ok(user)
  assert.notEqual(user.password, 'secret123')
  assert.ok(await bcrypt.compare('secret123', user.password))
})

test('POST /api/auth/register rejects a duplicate email with 409', async () => {
  await registerUser(api(), { email: 'dup@example.com' })

  const res = await api().post('/api/auth/register').send({
    name: 'Someone Else',
    email: 'dup@example.com',
    password: 'secret123',
    confirmPassword: 'secret123',
  })

  assert.equal(res.status, 409)
  assert.equal(res.body.success, false)
})

test('POST /api/auth/register validates input', async () => {
  const missing = await api().post('/api/auth/register').send({ name: 'A' })
  assert.equal(missing.status, 400)

  const mismatch = await api().post('/api/auth/register').send({
    name: 'Valid Name',
    email: 'valid@example.com',
    password: 'secret123',
    confirmPassword: 'different',
  })
  assert.equal(mismatch.status, 400)

  const shortPassword = await api().post('/api/auth/register').send({
    name: 'Valid Name',
    email: 'valid@example.com',
    password: 'abc',
    confirmPassword: 'abc',
  })
  assert.equal(shortPassword.status, 400)
})

test('POST /api/auth/login succeeds with correct credentials', async () => {
  await registerUser(api(), { email: 'bob@example.com', password: 'secret123' })

  const agent = api()
  const res = await agent.post('/api/auth/login').send({ email: 'bob@example.com', password: 'secret123' })

  assert.equal(res.status, 200)
  assert.equal(res.body.data.email, 'bob@example.com')
  assert.equal(res.body.data.password, undefined)
  assert.match(res.headers['set-cookie'].join(';'), /token=/)
})

test('POST /api/auth/login rejects wrong password and unknown email with 401', async () => {
  await registerUser(api(), { email: 'carol@example.com', password: 'secret123' })

  const wrongPassword = await api()
    .post('/api/auth/login')
    .send({ email: 'carol@example.com', password: 'wrongpass' })
  assert.equal(wrongPassword.status, 401)

  const unknown = await api().post('/api/auth/login').send({ email: 'nobody@example.com', password: 'secret123' })
  assert.equal(unknown.status, 401)
})

test('GET /api/auth/me requires a valid token and returns the current user', async () => {
  const anonymous = await api().get('/api/auth/me')
  assert.equal(anonymous.status, 401)

  const agent = api()
  await registerUser(agent, { email: 'dave@example.com' })
  const res = await agent.get('/api/auth/me')
  assert.equal(res.status, 200)
  assert.equal(res.body.data.email, 'dave@example.com')
})

test('GET /api/auth/me rejects an expired token with 401', async () => {
  const user = await User.create({
    name: 'Expired User',
    email: 'expired@example.com',
    password: await bcrypt.hash('secret123', 10),
  })
  const expired = jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '-10s' })

  const res = await api().get('/api/auth/me').set('Cookie', `token=${expired}`)
  assert.equal(res.status, 401)
})

test('GET /api/auth/me rejects a token signed with a different secret', async () => {
  const forged = jwt.sign({ id: '64b000000000000000000000' }, 'not-the-secret', { expiresIn: '1h' })
  const res = await api().get('/api/auth/me').set('Cookie', `token=${forged}`)
  assert.equal(res.status, 401)
})

test('POST /api/auth/logout clears the auth cookie', async () => {
  const agent = api()
  await registerUser(agent, { email: 'erin@example.com' })

  const res = await agent.post('/api/auth/logout')
  assert.equal(res.status, 200)
  const cookie = res.headers['set-cookie'].join(';')
  assert.match(cookie, /token=;/)

  const afterLogout = await agent.get('/api/auth/me')
  assert.equal(afterLogout.status, 401)
})

test('GET /api/users/profile returns the profile without the password hash', async () => {
  const agent = api()
  await registerUser(agent, { email: 'frank@example.com', name: 'Frank Castle' })

  const res = await agent.get('/api/users/profile')
  assert.equal(res.status, 200)
  assert.equal(res.body.data.name, 'Frank Castle')
  assert.equal(res.body.data.password, undefined)
})

test('PUT /api/users/profile updates name and email, but not with a taken email', async () => {
  const agentA = api()
  await registerUser(agentA, { email: 'first@example.com' })
  await registerUser(api(), { email: 'second@example.com' })

  const ok = await agentA.put('/api/users/profile').send({ name: 'Updated Name', email: 'first@example.com' })
  assert.equal(ok.status, 200)
  assert.equal(ok.body.data.name, 'Updated Name')

  const duplicate = await agentA.put('/api/users/profile').send({ name: 'Updated Name', email: 'second@example.com' })
  assert.equal(duplicate.status, 409)
})

test('PATCH /api/users/change-password requires the correct current password', async () => {
  const agent = api()
  await registerUser(agent, { email: 'gina@example.com', password: 'secret123' })

  const wrongCurrent = await agent.patch('/api/users/change-password').send({
    currentPassword: 'not-my-password',
    newPassword: 'newsecret123',
    confirmPassword: 'newsecret123',
  })
  assert.equal(wrongCurrent.status, 400)

  const weak = await agent.patch('/api/users/change-password').send({
    currentPassword: 'secret123',
    newPassword: 'abc',
    confirmPassword: 'abc',
  })
  assert.equal(weak.status, 400)

  const ok = await agent.patch('/api/users/change-password').send({
    currentPassword: 'secret123',
    newPassword: 'newsecret123',
    confirmPassword: 'newsecret123',
  })
  assert.equal(ok.status, 200)

  await agent.post('/api/auth/logout')
  const oldLogin = await api().post('/api/auth/login').send({ email: 'gina@example.com', password: 'secret123' })
  assert.equal(oldLogin.status, 401)

  const newLogin = await api()
    .post('/api/auth/login')
    .send({ email: 'gina@example.com', password: 'newsecret123' })
  assert.equal(newLogin.status, 200)
})

test('Private routes reject requests without authentication', async () => {
  const paths = [
    ['get', '/api/tasks'],
    ['post', '/api/tasks'],
    ['get', '/api/users/profile'],
    ['put', '/api/users/profile'],
    ['patch', '/api/users/change-password'],
  ]

  for (const [method, path] of paths) {
    const res = await api()[method](path).send({})
    assert.equal(res.status, 401, `${method.toUpperCase()} ${path} should require auth`)
  }
})
