import { DAY_LABELS, INTERVAL_LABELS } from '../labels.ts'
import type { Day, Lecture } from '../types.ts'
import FieldGrid from './FieldGrid.tsx'
import FormField from './FormField.tsx'
import ListSection from './ListSection.tsx'
import SelectField from './SelectField.tsx'

const createLecture = (): Lecture => ({
  id: null,
  day: '' as Day,
  startTime: '',
  endTime: '',
  room: '',
  interval: 'weekly',
  additionalInformation: '',
})

interface LecturesSectionProps {
  lectures: Lecture[]
  onChange: (lectures: Lecture[]) => void
}

export default function LecturesSection({ lectures, onChange }: LecturesSectionProps) {
  return (
    <ListSection
      itemName="Vorlesung"
      items={lectures}
      createItem={createLecture}
      onChange={onChange}
      renderItem={(lecture, update) => (
        <>
          <FieldGrid>
            <SelectField
              label="Wochentag"
              value={lecture.day}
              options={DAY_LABELS}
              onChange={(day) => update({ day })}
            />
            <FormField
              label="Beginn"
              type="time"
              value={lecture.startTime}
              onChange={(startTime) => update({ startTime })}
              required
            />
            <FormField
              label="Ende"
              type="time"
              value={lecture.endTime}
              onChange={(endTime) => update({ endTime })}
              required
            />
            <FormField label="Raum" value={lecture.room} onChange={(room) => update({ room })} />
            <SelectField
              label="Rhythmus"
              value={lecture.interval}
              options={INTERVAL_LABELS}
              onChange={(interval) => update({ interval })}
            />
          </FieldGrid>
          <FormField
            label="Weitere Informationen"
            value={lecture.additionalInformation}
            onChange={(additionalInformation) => update({ additionalInformation })}
            multiline
          />
        </>
      )}
    />
  )
}
