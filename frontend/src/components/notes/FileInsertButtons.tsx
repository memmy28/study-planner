import { ImageIcon, PaperclipIcon } from '@phosphor-icons/react'
import FileInputButton from './FileInputButton.tsx'

export default function FileInsertButtons({ onSelect }: { onSelect: (files: File[]) => void }) {
  return (
    <>
      <FileInputButton label="Bilder einfügen" accept="image/*" size="small" onSelect={onSelect}>
        <ImageIcon />
      </FileInputButton>
      <FileInputButton label="Dokument einfügen" size="small" onSelect={onSelect}>
        <PaperclipIcon />
      </FileInputButton>
    </>
  )
}
