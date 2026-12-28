import { useRef, type ReactNode } from 'react'
import { IconButton, Tooltip, type IconButtonProps } from '@mui/material'

interface FileInputButtonProps extends Pick<IconButtonProps, 'size' | 'sx'> {
  label: string
  accept?: string
  children: ReactNode
  onSelect: (files: File[]) => void
}

export default function FileInputButton({
  label,
  accept,
  children,
  onSelect,
  ...buttonProps
}: FileInputButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <>
      <Tooltip title={label}>
        <IconButton {...buttonProps} aria-label={label} onClick={() => inputRef.current?.click()}>
          {children}
        </IconButton>
      </Tooltip>
      <input
        ref={inputRef}
        type="file"
        hidden
        multiple
        accept={accept}
        aria-label={label}
        onChange={(event) => {
          onSelect([...(event.target.files ?? [])])
          event.target.value = ''
        }}
      />
    </>
  )
}
