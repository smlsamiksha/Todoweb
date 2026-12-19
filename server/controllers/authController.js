const bcrypt = require('bcryptjs')
const User = require('../models/User')
const ApiError = require('../utils/ApiError')
const { signToken, setTokenCookie, clearTokenCookie } = require('../utils/generateToken')

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body

    const existing = await User.findOne({ email })
    if (existing) throw new ApiError(409, 'An account with this email already exists.')

    const hashed = await bcrypt.hash(password, 10)
    const user = await User.create({ name, email, password: hashed })

    setTokenCookie(res, signToken(user._id.toString()))
    res.status(201).json({ success: true, data: user.toSafeObject() })
  } catch (error) {
    next(error)
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body

    const user = await User.findOne({ email }).select('+password')
    if (!user) throw new ApiError(401, 'Invalid email or password.')

    const match = await bcrypt.compare(password, user.password)
    if (!match) throw new ApiError(401, 'Invalid email or password.')

    setTokenCookie(res, signToken(user._id.toString()))
    res.status(200).json({ success: true, data: user.toSafeObject() })
  } catch (error) {
    next(error)
  }
}

function logout(req, res) {
  clearTokenCookie(res)
  res.status(200).json({ success: true, data: { message: 'Logged out successfully.' } })
}

function me(req, res) {
  res.status(200).json({ success: true, data: req.user })
}

module.exports = { register, login, logout, me }
