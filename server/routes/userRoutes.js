const express = require('express')
const { getProfile, updateProfile, changePassword } = require('../controllers/userController')
const { protect } = require('../middleware/auth')
const { validateProfileUpdate, validatePasswordChange } = require('../middleware/validate')

const router = express.Router()

router.use(protect)

router.get('/profile', getProfile)
router.put('/profile', validateProfileUpdate, updateProfile)
router.patch('/change-password', validatePasswordChange, changePassword)

module.exports = router
