import cookieParser from 'cookie-parser'
import express, { type NextFunction, type Request, type Response } from 'express'
import authRouter from './routes/auth.ts'
import gradingPartsRouter from './routes/gradingParts.ts'
import modulesRouter from './routes/modules.ts'
import professorsRouter from './routes/professors.ts'
import semestersRouter from './routes/semesters.ts'
import studyCoursesRouter from './routes/studyCourses.ts'
import tasksRouter from './routes/tasks.ts'
import userRouter from './routes/user.ts'
import { requireUser } from './session.ts'

const app = express()
const port = Number(process.env.PORT ?? 3001)

app.use(express.json())
app.use(cookieParser())
app.use('/api/auth', authRouter)
app.use('/api/grading-parts', requireUser, gradingPartsRouter)
app.use('/api/modules', requireUser, modulesRouter)
app.use('/api/professors', requireUser, professorsRouter)
app.use('/api/semesters', requireUser, semestersRouter)
app.use('/api/study-courses', requireUser, studyCoursesRouter)
app.use('/api/tasks', requireUser, tasksRouter)
app.use('/api/user', requireUser, userRouter)

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' })
})

app.use((err: Error & { status?: number }, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) return next(err)
  const status = err.status ?? 500
  if (status >= 500) console.error(err)
  res.status(status).json({ error: status >= 500 ? 'Etwas ist schiefgelaufen.' : err.message })
})

app.listen(port, '127.0.0.1', (err) => {
  if (err) throw err
  console.log(`Backend running on http://localhost:${port}`)
})
