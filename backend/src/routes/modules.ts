import { Router, type Request, type Response } from 'express'
import { moduleSchema, moduleStatusSchema } from '../moduleSchema.ts'
import {
  deleteModule,
  findModule,
  findModules,
  saveModule,
  setModuleStatus,
  semestersShareOwnStudyCourse,
} from '../modules.ts'
import { createNoteSection, findNoteSections, orderNoteSections } from '../notes.ts'
import { getName } from '../validation.ts'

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

router.patch('/:id', (req, res) => {
  const module = findModule(req.user.id, Number(req.params.id))
  if (!module) return res.status(404).json({ error: 'Modul nicht gefunden.' })
  const result = moduleStatusSchema.safeParse(req.body?.status)
  if (!result.success) return res.status(400).json({ error: result.error.issues[0].message })

  setModuleStatus(module.id, result.data)
  res.json({ ...module, status: result.data })
})

router.get('/:id/note-sections', (req, res) => {
  const module = findModule(req.user.id, Number(req.params.id))
  if (!module) return res.status(404).json({ error: 'Modul nicht gefunden.' })
  res.json(findNoteSections(module.id))
})

router.post('/:id/note-sections', (req, res) => {
  const module = findModule(req.user.id, Number(req.params.id))
  if (!module) return res.status(404).json({ error: 'Modul nicht gefunden.' })
  const name = getName(req.body?.name)
  if (!name) return res.status(400).json({ error: 'Bitte gib einen Namen ein.' })
  res.status(201).json(createNoteSection(module.id, name))
})

router.put('/:id/note-sections/order', (req, res) => {
  const module = findModule(req.user.id, Number(req.params.id))
  if (!module) return res.status(404).json({ error: 'Modul nicht gefunden.' })

  const ids: unknown = req.body?.ids
  const existingIds = findNoteSections(module.id).map(({ id }) => id)
  if (
    !Array.isArray(ids) ||
    ids.length !== existingIds.length ||
    !existingIds.every((id) => ids.includes(id))
  ) {
    return res
      .status(409)
      .json({ error: 'Die Notizbereiche haben sich geändert. Lade die Seite neu.' })
  }
  orderNoteSections(module.id, ids)
  res.status(204).end()
})

router.delete('/:id', (req, res) => {
  if (!deleteModule(req.user.id, Number(req.params.id))) {
    return res.status(404).json({ error: 'Modul nicht gefunden.' })
  }
  res.status(204).end()
})

export default router
