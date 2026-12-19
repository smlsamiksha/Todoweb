const mongoose = require('mongoose')

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [120, 'Title must be 120 characters or fewer'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Description must be 1000 characters or fewer'],
    },
    priority: {
      type: String,
      enum: {
        values: ['Low', 'Medium', 'High'],
        message: 'Priority must be Low, Medium or High',
      },
      default: 'Medium',
    },
    dueDate: {
      type: String,
      default: '',
      validate: {
        validator: (value) => value === '' || /^\d{4}-\d{2}-\d{2}$/.test(value),
        message: 'Due date must be in YYYY-MM-DD format',
      },
    },
    dueTime: {
      type: String,
      default: '',
      validate: {
        validator: (value) => value === '' || /^([01]\d|2[0-3]):[0-5]\d$/.test(value),
        message: 'Due time must be in HH:MM format',
      },
    },
    status: {
      type: String,
      enum: ['Pending', 'Completed'],
      default: 'Pending',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true },
)

taskSchema.virtual('dueAt').get(function dueAt() {
  if (!this.dueDate) return null
  return new Date(`${this.dueDate}T${this.dueTime || '23:59'}`)
})

taskSchema.set('toJSON', { virtuals: true })
taskSchema.set('toObject', { virtuals: true })

module.exports = mongoose.model('Task', taskSchema)
