import { useState } from 'react'
import { Autocomplete, TextField } from '@mui/material'
import type { Professor } from '../types.ts'
import FieldGrid from './FieldGrid.tsx'
import FormField from './FormField.tsx'

const emptyProfessor: Professor = { id: null, name: '', mail: '', consultationHours: '' }

const normalize = (name: string) => name.trim().toLowerCase()

function getHelperText(professor: Professor | null) {
  if (professor?.id) return 'Änderungen gelten für alle Module dieses Professors.'
  return professor?.name.trim() ? 'Wird als neuer Professor angelegt.' : undefined
}

interface ProfessorFieldsProps {
  professor: Professor | null
  professors: Professor[]
  onChange: (professor: Professor | null) => void
}

export default function ProfessorFields({ professor, professors, onChange }: ProfessorFieldsProps) {
  const [typedName, setTypedName] = useState(professor?.name ?? '')

  function update(changes: Partial<Professor>) {
    const next = { ...(professor ?? emptyProfessor), ...changes }
    onChange(next.name || next.mail || next.consultationHours ? next : null)
  }

  function choose(chosen: Professor | null) {
    setTypedName(chosen?.name ?? '')
    onChange(chosen)
  }

  function typeName(name: string) {
    setTypedName(name)
    const match = professors.find((known) => normalize(known.name) === normalize(name))
    if (match) {
      if (match.id !== professor?.id) onChange(match)
      return
    }
    // The other fields still belong to the known professor, so a new one starts without them.
    update(professor?.id ? { ...emptyProfessor, name } : { name })
  }

  return (
    <FieldGrid>
      <Autocomplete
        freeSolo
        size="small"
        options={professors}
        value={professors.find(({ id }) => id === professor?.id) ?? null}
        inputValue={typedName}
        getOptionLabel={(option) => (typeof option === 'string' ? option : option.name)}
        getOptionKey={(option) => (typeof option === 'string' ? option : (option.id ?? option.name))}
        onChange={(_event, option) => {
          if (typeof option !== 'string') choose(option)
        }}
        onInputChange={(_event, name, reason) => {
          if (reason === 'input') typeName(name)
        }}
        onBlur={() => setTypedName(professor?.name ?? '')}
        renderInput={(params) => (
          <TextField
            {...params}
            label="Name des Professors"
            required={professor !== null}
            helperText={getHelperText(professor)}
          />
        )}
      />
      <FormField
        label="Mail"
        type="email"
        value={professor?.mail ?? ''}
        onChange={(mail) => update({ mail })}
      />
      <FormField
        label="Sprechzeiten"
        value={professor?.consultationHours ?? ''}
        onChange={(consultationHours) => update({ consultationHours })}
      />
    </FieldGrid>
  )
}
