import { Router } from 'express'
import { setGradingPartDone } from '../modules.ts'

const router = Router()

router.patch('/:id', (req, res) => {
  const done: unknown = req.body?.done
  if (typeof done !== 'boolean') {
    return res.status(400).json({ error: '"done" muss true oder false sein.' })
  }
  if (!setGradingPartDone(req.user.id, Number(req.params.id), done)) {
    return res.status(404).json({ error: 'Leistungsnachweis nicht gefunden.' })
  }
  res.status(204).end()
})

export default router
