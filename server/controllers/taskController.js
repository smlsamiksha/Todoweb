const Task = require('../models/Task')
const ApiError = require('../utils/ApiError')

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

async function getTasks(req, res, next) {
  try {
    const query = { user: req.user.id }

    if (req.query.search) {
      query.title = { $regex: escapeRegex(String(req.query.search)), $options: 'i' }
    }
    if (['Pending', 'Completed'].includes(req.query.status)) {
      query.status = req.query.status
    }
    if (['Low', 'Medium', 'High'].includes(req.query.priority)) {
      query.priority = req.query.priority
    }

    const order = req.query.order === 'desc' ? -1 : 1
    const sortField = req.query.sort === 'createdAt' ? 'createdAt' : 'dueDate'

    const tasks = await Task.find(query).sort({ [sortField]: order, _id: 1 })
    res.status(200).json({ success: true, data: tasks })
  } catch (error) {
    next(error)
  }
}

async function getTask(req, res, next) {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user.id })
    if (!task) throw new ApiError(404, 'Task not found.')
    res.status(200).json({ success: true, data: task })
  } catch (error) {
    next(error)
  }
}

async function createTask(req, res, next) {
  try {
    const task = await Task.create({ ...req.body, user: req.user.id })
    res.status(201).json({ success: true, data: task })
  } catch (error) {
    next(error)
  }
}

async function updateTask(req, res, next) {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { returnDocument: 'after', runValidators: true },
    )
    if (!task) throw new ApiError(404, 'Task not found.')
    res.status(200).json({ success: true, data: task })
  } catch (error) {
    next(error)
  }
}

async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id })
    if (!task) throw new ApiError(404, 'Task not found.')
    res.status(200).json({ success: true, data: { message: 'Task deleted.' } })
  } catch (error) {
    next(error)
  }
}

async function updateStatus(req, res, next) {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { status: req.body.status },
      { returnDocument: 'after', runValidators: true },
    )
    if (!task) throw new ApiError(404, 'Task not found.')
    res.status(200).json({ success: true, data: task })
  } catch (error) {
    next(error)
  }
}

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, updateStatus }
