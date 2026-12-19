const jwt = require('jsonwebtoken')
const User = require('../models/User')
const ApiError = require('../utils/ApiError')

async function protect(req, res, next) {
  try {
    const token = req.cookies?.token
    if (!token) throw new ApiError(401, 'Authentication required. Please log in.')

    let payload
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET)
    } catch {
      throw new ApiError(401, 'Your session is invalid or has expired. Please log in again.')
    }

    const user = await User.findById(payload.id)
    if (!user) throw new ApiError(401, 'Your account no longer exists.')

    req.user = { id: user._id.toString(), name: user.name, email: user.email }
    next()
  } catch (error) {
    next(error)
  }
}

module.exports = { protect }
