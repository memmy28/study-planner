import { useRef, useState } from 'react'
import { ButtonBase, InputBase } from '@mui/material'
import type { Task } from '../types.ts'

interface TaskTitleProps {
  task: Task
  onRename: (title: string) => Promise<boolean>
}

export default function TaskTitle({ task, onRename }: TaskTitleProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const cancelled = useRef(false)

  async function finish() {
    const title = draft?.trim()
    const unchanged = !title || title === task.title
    if (cancelled.current || unchanged || (await onRename(title))) setDraft(null)
    cancelled.current = false
  }

  if (draft === null) {
    return (
      <ButtonBase
        disableRipple
        aria-label={`${task.title} bearbeiten`}
        onClick={() => setDraft(task.title)}
        sx={{
          minWidth: 0,
          font: 'inherit',
          textAlign: 'left',
          overflowWrap: 'anywhere',
          textDecoration: task.done ? 'line-through' : 'none',
          borderRadius: 0.5,
          cursor: 'text',
          '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' },
        }}
      >
        {task.title}
      </ButtonBase>
    )
  }

  return (
    <InputBase
      autoFocus
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={finish}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== 'Escape') return
        event.stopPropagation()
        cancelled.current = event.key === 'Escape'
        ;(event.target as HTMLInputElement).blur()
      }}
      inputProps={{ 'aria-label': 'ToDo bearbeiten' }}
      sx={{
        flex: '1 1 160px',
        font: 'inherit',
        borderBottom: 1,
        borderColor: 'primary.main',
        '& input': { p: 0, height: 'auto' },
      }}
    />
  )
}
