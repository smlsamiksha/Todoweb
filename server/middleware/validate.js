const ApiError = require('../utils/ApiError')

const EMAIL_RE = /^\S+@\S+\.\S+$/

function asString(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function requireFields(fields) {
  return (req, res, next) => {
    const missing = fields.filter((field) => !asString(req.body?.[field]))
    if (missing.length > 0) {
      return next(new ApiError(400, `Missing required field(s): ${missing.join(', ')}.`))
    }
    next()
  }
}

function validateRegister(req, res, next) {
  try {
    const name = asString(req.body?.name)
    const email = asString(req.body?.email)
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    const confirmPassword = typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : ''

    if (name.length < 2 || name.length > 60) {
      throw new ApiError(400, 'Name must be between 2 and 60 characters.')
    }
    if (!EMAIL_RE.test(email)) {
      throw new ApiError(400, 'Enter a valid email address.')
    }
    if (password.length < 6 || password.length > 72) {
      throw new ApiError(400, 'Password must be between 6 and 72 characters.')
    }
    if (password !== confirmPassword) {
      throw new ApiError(400, 'Passwords do not match.')
    }

    req.body = { name, email: email.toLowerCase(), password }
    next()
  } catch (error) {
    next(error)
  }
}

function validateLogin(req, res, next) {
  try {
    const email = asString(req.body?.email)
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    if (!email || !password) throw new ApiError(400, 'Email and password are required.')
    if (!EMAIL_RE.test(email)) throw new ApiError(400, 'Enter a valid email address.')
    req.body = { email: email.toLowerCase(), password }
    next()
  } catch (error) {
    next(error)
  }
}

function validateTask(req, res, next) {
  try {
    const body = req.body || {}
    const title = asString(body.title)
    const description = typeof body.description === 'string' ? body.description.trim() : ''
    const priority = ['Low', 'Medium', 'High'].includes(body.priority) ? body.priority : null
    const dueDate = asString(body.dueDate)
    const dueTime = asString(body.dueTime)

    if (!title) throw new ApiError(400, 'Title is required.')
    if (title.length > 120) throw new ApiError(400, 'Title must be 120 characters or fewer.')
    if (description.length > 1000) throw new ApiError(400, 'Description must be 1000 characters or fewer.')
    if (!priority) throw new ApiError(400, 'Priority must be Low, Medium or High.')

    if (dueDate) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || Number.isNaN(new Date(`${dueDate}T00:00:00`).getTime())) {
        throw new ApiError(400, 'Due date must be a valid date in YYYY-MM-DD format.')
      }
      if (dueTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(dueTime)) {
        throw new ApiError(400, 'Due time must be a valid time in HH:MM format.')
      }
    } else if (dueTime) {
      throw new ApiError(400, 'A due date is required when a due time is provided.')
    }

    if (body.status && !['Pending', 'Completed'].includes(body.status)) {
      throw new ApiError(400, 'Status must be Pending or Completed.')
    }

    req.body = { title, description, priority, dueDate, dueTime }
    next()
  } catch (error) {
    next(error)
  }
}

function validateStatus(req, res, next) {
  const status = req.body?.status
  if (!['Pending', 'Completed'].includes(status)) {
    return next(new ApiError(400, 'Status must be Pending or Completed.'))
  }
  next()
}

function validateProfileUpdate(req, res, next) {
  try {
    const name = asString(req.body?.name)
    const email = asString(req.body?.email)
    if (name.length < 2 || name.length > 60) {
      throw new ApiError(400, 'Name must be between 2 and 60 characters.')
    }
    if (!EMAIL_RE.test(email)) throw new ApiError(400, 'Enter a valid email address.')
    req.body = { name, email: email.toLowerCase() }
    next()
  } catch (error) {
    next(error)
  }
}

function validatePasswordChange(req, res, next) {
  try {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : ''
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : ''
    const confirmPassword = typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : ''
    if (!currentPassword || !newPassword || !confirmPassword) {
      throw new ApiError(400, 'Current password, new password and confirmation are required.')
    }
    if (newPassword.length < 6 || newPassword.length > 72) {
      throw new ApiError(400, 'New password must be between 6 and 72 characters.')
    }
    if (newPassword !== confirmPassword) {
      throw new ApiError(400, 'New password and confirmation do not match.')
    }
    if (newPassword === currentPassword) {
      throw new ApiError(400, 'New password must be different from the current password.')
    }
    next()
  } catch (error) {
    next(error)
  }
}

module.exports = {
  requireFields,
  validateRegister,
  validateLogin,
  validateTask,
  validateStatus,
  validateProfileUpdate,
  validatePasswordChange,
}
