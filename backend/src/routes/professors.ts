import { Router } from 'express'
import { findProfessors } from '../modules.ts'

const router = Router()

router.get('/', (req, res) => {
  res.json(findProfessors(req.user.id))
})

export default router
