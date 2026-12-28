import { Link as RouterLink, useNavigate } from 'react-router'
import {
  Box,
  Chip,
  Link,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { getModuleAccent, getModuleColors } from '../color.ts'
import { GRADING_PART_KIND_LABELS, MODULE_STATUS_LABELS } from '../labels.ts'
import type { Module } from '../types.ts'

const getKinds = (module: Module) => [
  ...new Set(module.grades.flatMap(({ parts }) => parts.map(({ kind }) => kind))),
]

export default function ModuleTable({ modules }: { modules: Module[] }) {
  const navigate = useNavigate()

  if (modules.length === 0) {
    return (
      <Typography sx={{ color: 'text.secondary' }}>
        Dieses Semester hat noch keine Module.
      </Typography>
    )
  }

  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Modul</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Professor</TableCell>
            <TableCell>Mail</TableCell>
            <TableCell>Leistungsnachweise</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {modules.map((module) => {
            const { id, name, color, status, professor } = module
            const kinds = getKinds(module)
            return (
              <TableRow
                key={id}
                hover
                onClick={() => navigate(`/modul/${id}`)}
                sx={{ cursor: 'pointer', '&:last-child td': { border: 0 } }}
              >
                <TableCell>
                  <Link
                    component={RouterLink}
                    to={`/modul/${id}`}
                    onClick={(event) => event.stopPropagation()}
                    underline="hover"
                    sx={{ color: 'text.primary', fontWeight: 600 }}
                  >
                    {name}
                  </Link>
                </TableCell>
                <TableCell>
                  <Chip size="small" label={MODULE_STATUS_LABELS[status]} />
                </TableCell>
                <TableCell>{professor?.name ?? '–'}</TableCell>
                <TableCell>
                  {professor?.mail ? (
                    <Link
                      href={`mailto:${professor.mail}`}
                      onClick={(event) => event.stopPropagation()}
                      sx={getModuleAccent(color)}
                    >
                      {professor.mail}
                    </Link>
                  ) : (
                    '–'
                  )}
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {kinds.length === 0 && '–'}
                    {kinds.map((kind) => (
                      <Chip
                        key={kind}
                        size="small"
                        label={GRADING_PART_KIND_LABELS[kind]}
                        sx={getModuleColors(color)}
                      />
                    ))}
                  </Box>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
