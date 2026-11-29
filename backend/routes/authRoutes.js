const express = require('express')

const {
  registerUser,
  loginUser,
  getMe
} = require('../controllers/authController')

const { protect, adminOnly } = require('../middleware/authMiddleware')

const router = express.Router()

// Register User
router.post('/register', registerUser)

// Login User
router.post('/login', loginUser)

// Get Logged-in User Profile
router.get('/me', protect, getMe)

// Admin Test Route
router.get('/admin', protect, adminOnly, (req, res) => {
  res.json({
    message: 'Welcome Admin! Access granted.'
  })
})

module.exports = router