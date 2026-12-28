import cookieParser from 'cookie-parser'
import express, { type NextFunction, type Request, type Response } from 'express'
import appRouter from './routes/app.ts'
import authRouter from './routes/auth.ts'
import filesRouter from './routes/files.ts'
import gradingPartsRouter from './routes/gradingParts.ts'
import linksRouter from './routes/links.ts'
import modulesRouter from './routes/modules.ts'
import noteSectionsRouter from './routes/noteSections.ts'
import notesRouter from './routes/notes.ts'
import professorsRouter from './routes/professors.ts'
import semestersRouter from './routes/semesters.ts'
import studyCoursesRouter from './routes/studyCourses.ts'
import tasksRouter from './routes/tasks.ts'
import userRouter from './routes/user.ts'
import { requireUser } from './session.ts'

const app = express()
const port = Number(process.env.PORT ?? 3001)

app.use(express.json({ limit: '5mb' }))
app.use(cookieParser())
app.use('/api/app', requireUser, appRouter)
app.use('/api/auth', authRouter)
app.use('/api/files', requireUser, filesRouter)
app.use('/api/grading-parts', requireUser, gradingPartsRouter)
app.use('/api/links', requireUser, linksRouter)
app.use('/api/modules', requireUser, modulesRouter)
app.use('/api/note-sections', requireUser, noteSectionsRouter)
app.use('/api/notes', requireUser, notesRouter)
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
  if (status === 413) {
    return res.status(413).json({ error: 'Das ist zu groß zum Speichern.' })
  }
  if (status >= 500) console.error(err)
  res.status(status).json({ error: status >= 500 ? 'Etwas ist schiefgelaufen.' : err.message })
})

app.listen(port, '127.0.0.1', (err) => {
  if (err) throw err
  console.log(`Backend running on http://localhost:${port}`)
})
