import express from 'express'
import tasksRouter from './routes/tasks.js'

const app = express()
const port = process.env.PORT ?? 3001

app.use(express.json())
app.use('/api/tasks', tasksRouter)

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' })
})

// Any error thrown in a route ends up here.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err)
  const status = err.status ?? 500
  if (status >= 500) console.error(err)
  res.status(status).json({ error: status >= 500 ? 'Something went wrong' : err.message })
})

// 127.0.0.1 means only this computer can reach the backend.
app.listen(port, '127.0.0.1', (err) => {
  if (err) throw err
  console.log(`Backend running on http://localhost:${port}`)
})
