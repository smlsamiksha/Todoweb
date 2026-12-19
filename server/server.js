require('dotenv').config()
const express = require('express')
const cookieParser = require('cookie-parser')
const cors = require('cors')
const authRoutes = require('./routes/authRoutes')
const taskRoutes = require('./routes/taskRoutes')
const userRoutes = require('./routes/userRoutes')
const { notFound, errorHandler } = require('./middleware/errorHandler')

const app = express()

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  }),
)
app.use(express.json())
app.use(cookieParser())

app.use('/api/auth', authRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/users', userRoutes)

app.use(notFound)
app.use(errorHandler)

if (require.main === module) {
  const connectDB = require('./config/db')
  connectDB()
    .then(() => {
      const port = process.env.PORT || 5000
      app.listen(port, () => console.log(`Server running on http://localhost:${port}`))
    })
    .catch((error) => {
      console.error(`Failed to start server: ${error.message}`)
      process.exit(1)
    })
}

module.exports = app
