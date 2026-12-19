import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dueAt, isOverdue, isUpcoming, formatDue, formatDate } from './dates.js'

function daysFromNow(days, hour = 12, minute = 0) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(hour, minute, 0, 0)
  return date
}

function toInputDate(date) {
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function toInputTime(date) {
  const pad = (value) => String(value).padStart(2, '0')
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function task(overrides = {}) {
  const due = daysFromNow(0, 9, 0)
  return {
    title: 'Task',
    status: 'Pending',
    dueDate: toInputDate(due),
    dueTime: toInputTime(due),
    ...overrides,
  }
}

test('dueAt combines due date and due time into a single Date', () => {
  const value = task({ dueDate: '2030-01-15', dueTime: '10:30' })
  const at = dueAt(value)
  assert.equal(at.getFullYear(), 2030)
  assert.equal(at.getHours(), 10)
  assert.equal(at.getMinutes(), 30)
})

test('dueAt returns null when there is no due date', () => {
  assert.equal(dueAt({ dueDate: '', dueTime: '' }), null)
  assert.equal(dueAt({}), null)
})

test('isOverdue is true only for pending tasks whose due date/time has passed', () => {
  const past = daysFromNow(-1)
  const future = daysFromNow(1)

  assert.equal(isOverdue(task({ dueDate: toInputDate(past), dueTime: toInputTime(past) })), true)
  assert.equal(isOverdue(task({ dueDate: toInputDate(future), dueTime: toInputTime(future) })), false)
  assert.equal(
    isOverdue(task({ status: 'Completed', dueDate: toInputDate(past), dueTime: toInputTime(past) })),
    false,
  )
  assert.equal(isOverdue(task({ dueDate: '', dueTime: '' })), false)
})

test('isUpcoming is true for pending tasks due within the next seven days', () => {
  const msPerDay = 24 * 60 * 60 * 1000
  const inTwoDays = new Date(Date.now() + 2 * msPerDay)
  const inSevenDays = new Date(Date.now() + 7 * msPerDay)
  const inEightDays = new Date(Date.now() + 8 * msPerDay)
  const yesterday = new Date(Date.now() - 1 * msPerDay)

  assert.equal(isUpcoming(task({ dueDate: toInputDate(inTwoDays), dueTime: toInputTime(inTwoDays) })), true)
  assert.equal(
    isUpcoming(task({ dueDate: toInputDate(inSevenDays), dueTime: toInputTime(inSevenDays) })),
    true,
  )
  assert.equal(
    isUpcoming(task({ dueDate: toInputDate(inEightDays), dueTime: toInputTime(inEightDays) })),
    false,
  )
  assert.equal(isUpcoming(task({ dueDate: toInputDate(yesterday), dueTime: toInputTime(yesterday) })), false)
  assert.equal(
    isUpcoming(task({ status: 'Completed', dueDate: toInputDate(inTwoDays), dueTime: toInputTime(inTwoDays) })),
    false,
  )
  assert.equal(isUpcoming(task({ dueDate: '', dueTime: '' })), false)
})

test('formatDue and formatDate render readable dates', () => {
  assert.equal(formatDate('2030-01-15'), '15 Jan 2030')
  assert.equal(formatDue(task({ dueDate: '2030-01-15', dueTime: '10:30' })), '15 Jan 2030, 10:30')
  assert.equal(formatDue(task({ dueDate: '', dueTime: '' })), 'No due date')
})
