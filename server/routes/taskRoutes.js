const express = require('express')
const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  updateStatus,
} = require('../controllers/taskController')
const { protect } = require('../middleware/auth')
const { validateTask, validateStatus } = require('../middleware/validate')

const router = express.Router()

router.use(protect)

router.route('/').get(getTasks).post(validateTask, createTask)
router.route('/:id').get(getTask).put(validateTask, updateTask).delete(deleteTask)
router.patch('/:id/status', validateStatus, updateStatus)

module.exports = router
