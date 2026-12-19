const bcrypt = require('bcryptjs')
const User = require('../models/User')
const ApiError = require('../utils/ApiError')

async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user.id)
    if (!user) throw new ApiError(404, 'User not found.')
    res.status(200).json({ success: true, data: user.toSafeObject() })
  } catch (error) {
    next(error)
  }
}

async function updateProfile(req, res, next) {
  try {
    const { name, email } = req.body

    const existing = await User.findOne({ email, _id: { $ne: req.user.id } })
    if (existing) throw new ApiError(409, 'That email is already registered to another account.')

    const user = await User.findByIdAndUpdate(req.user.id, { name, email }, { returnDocument: 'after', runValidators: true })
    if (!user) throw new ApiError(404, 'User not found.')

    res.status(200).json({ success: true, data: user.toSafeObject() })
  } catch (error) {
    next(error)
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body

    const user = await User.findById(req.user.id).select('+password')
    if (!user) throw new ApiError(404, 'User not found.')

    const match = await bcrypt.compare(currentPassword, user.password)
    if (!match) throw new ApiError(400, 'Current password is incorrect.')

    user.password = await bcrypt.hash(newPassword, 10)
    await user.save()

    res.status(200).json({ success: true, data: { message: 'Password updated successfully.' } })
  } catch (error) {
    next(error)
  }
}

module.exports = { getProfile, updateProfile, changePassword }
