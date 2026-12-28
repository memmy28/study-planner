import { Router, type Request, type Response } from 'express'
import { moduleSchema } from '../moduleSchema.ts'
import {
  deleteModule,
  findModule,
  findModules,
  saveModule,
  semestersShareOwnStudyCourse,
} from '../modules.ts'

const router = Router()

function handleSave(req: Request, res: Response, existingId: number | null) {
  const result = moduleSchema.safeParse(req.body)
  if (!result.success) return res.status(400).json({ error: result.error.issues[0].message })
  if (!semestersShareOwnStudyCourse(req.user.id, result.data.semesterIds)) {
    return res.status(404).json({ error: 'Semester nicht gefunden.' })
  }

  const moduleId = saveModule(req.user.id, existingId, result.data)
  res.status(existingId === null ? 201 : 200).json(findModule(req.user.id, moduleId))
}

router.get('/', (req, res) => {
  res.json(findModules(req.user.id))
})

router.get('/:id', (req, res) => {
  const module = findModule(req.user.id, Number(req.params.id))
  if (!module) return res.status(404).json({ error: 'Modul nicht gefunden.' })
  res.json(module)
})

router.post('/', (req, res) => {
  handleSave(req, res, null)
})

router.put('/:id', (req, res) => {
  const module = findModule(req.user.id, Number(req.params.id))
  if (!module) return res.status(404).json({ error: 'Modul nicht gefunden.' })
  handleSave(req, res, module.id)
})

router.delete('/:id', (req, res) => {
  if (!deleteModule(req.user.id, Number(req.params.id))) {
    return res.status(404).json({ error: 'Modul nicht gefunden.' })
  }
  res.status(204).end()
})

export default router
