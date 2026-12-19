const ApiError = require('../utils/ApiError')

function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`))
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message)
    return res.status(400).json({ success: false, message: messages.join(' ') })
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid identifier format.' })
  }

  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: 'That email is already registered.' })
  }

  const status = err.statusCode || 500
  const message = status === 500 ? 'Something went wrong on the server.' : err.message
  if (status === 500) console.error(err)
  res.status(status).json({ success: false, message })
}

module.exports = { notFound, errorHandler }
