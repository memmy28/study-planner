import { FormControlLabel, Switch } from '@mui/material'
import { isSubmission } from '../format.ts'
import { GRADE_STATUS_LABELS, GRADING_PART_KIND_LABELS } from '../labels.ts'
import type { Grade, GradingPart, GradingPartKind } from '../types.ts'
import FieldGrid from './FieldGrid.tsx'
import FormField from './FormField.tsx'
import GradeSelect from './GradeSelect.tsx'
import ListSection from './ListSection.tsx'
import SelectField from './SelectField.tsx'

const createPart = (): GradingPart => ({
  id: null,
  kind: '' as GradingPartKind,
  deadline: false,
  date: null,
  startTime: null,
  endTime: null,
  room: '',
  partlyGrade: null,
  done: false,
})

const createGrade = (): Grade => ({
  id: null,
  status: 'not_finished',
  finalGrade: null,
  parts: [createPart()],
})

interface GradesSectionProps {
  grades: Grade[]
  onChange: (grades: Grade[]) => void
}

export default function GradesSection({ grades, onChange }: GradesSectionProps) {
  return (
    <ListSection
      itemName="Versuch"
      items={grades}
      createItem={createGrade}
      onChange={onChange}
      renderItem={(grade, updateGrade) => (
        <>
          <FieldGrid>
            <SelectField
              label="Status"
              value={grade.status}
              options={GRADE_STATUS_LABELS}
              onChange={(status) => updateGrade({ status })}
            />
            <GradeSelect
              label="Endnote"
              value={grade.finalGrade}
              onChange={(finalGrade) => updateGrade({ finalGrade })}
            />
          </FieldGrid>
          <ListSection
            itemName="Leistungsnachweis"
            items={grade.parts}
            createItem={createPart}
            onChange={(parts) => updateGrade({ parts })}
            renderItem={(part, updatePart) => (
              <>
                <FieldGrid>
                  <SelectField
                    label="Art"
                    value={part.kind}
                    options={GRADING_PART_KIND_LABELS}
                    onChange={(kind) =>
                      updatePart({ kind, deadline: kind !== 'exam' && part.deadline })
                    }
                  />
                  <FormField
                    label="Datum"
                    type="date"
                    value={part.date ?? ''}
                    onChange={(date) => updatePart({ date: date || null })}
                  />
                  <FormField
                    label={isSubmission(part) ? 'Abgabe bis' : 'Beginn'}
                    type="time"
                    value={part.startTime ?? ''}
                    onChange={(startTime) => updatePart({ startTime: startTime || null })}
                  />
                  {!isSubmission(part) && (
                    <FormField
                      label="Ende"
                      type="time"
                      value={part.endTime ?? ''}
                      onChange={(endTime) => updatePart({ endTime: endTime || null })}
                    />
                  )}
                  <FormField
                    label="Raum"
                    value={part.room}
                    onChange={(room) => updatePart({ room })}
                  />
                  <GradeSelect
                    label="Teilnote"
                    value={part.partlyGrade}
                    onChange={(partlyGrade) => updatePart({ partlyGrade })}
                  />
                </FieldGrid>
                {part.kind !== 'exam' && (
                  <FormControlLabel
                    control={
                      <Switch
                        checked={part.deadline}
                        onChange={(event) =>
                          updatePart({
                            deadline: event.target.checked,
                            endTime: event.target.checked ? null : part.endTime,
                          })
                        }
                      />
                    }
                    label="Abgabefrist statt festem Termin"
                  />
                )}
              </>
            )}
          />
        </>
      )}
    />
  )
}
