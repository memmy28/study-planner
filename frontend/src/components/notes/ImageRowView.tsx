import { useState } from 'react'
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react'
import { Box, ButtonBase, IconButton, Tooltip } from '@mui/material'
import { PlusIcon, XIcon } from '@phosphor-icons/react'
import { getFileUrl } from '../../api/notes.ts'
import type { FileReference } from './fileNodes.ts'
import FileInputButton from './FileInputButton.tsx'
import ImageDialog from './ImageDialog.tsx'
import { useNoteUpload } from './noteUpload.ts'

const overlayButtonSx = {
  bgcolor: 'background.default',
  '&:hover, &.Mui-focusVisible': { bgcolor: 'background.default', color: 'primary.main' },
}

export default function ImageRowView({
  node,
  selected,
  updateAttributes,
  deleteNode,
}: NodeViewProps) {
  const uploadFiles = useNoteUpload()
  const images = node.attrs.images as FileReference[]
  const [enlarged, setEnlarged] = useState(images[0])
  const [dialogOpen, setDialogOpen] = useState(false)

  async function addImages(files: File[]) {
    const added = (await uploadFiles(files)).filter(({ kind }) => kind === 'image')
    if (added.length === 0) return
    updateAttributes({
      images: [...images, ...added.map(({ id, name }) => ({ fileId: id, name }))],
    })
  }

  function enlarge(image: FileReference) {
    setEnlarged(image)
    setDialogOpen(true)
  }

  function removeImage(index: number) {
    if (images.length === 1) return deleteNode()
    updateAttributes({ images: images.toSpliced(index, 1) })
  }

  return (
    <NodeViewWrapper>
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 1,
          my: 1.5,
          borderRadius: 1,
          outline: selected ? '2px solid' : 'none',
          outlineColor: 'primary.main',
          '& .image-action': { opacity: 0, transition: 'opacity 0.15s' },
          '&:hover .image-action, &:focus-within .image-action': { opacity: 1 },
          '@media (hover: none)': { '& .image-action': { opacity: 1 } },
        }}
      >
        {images.map(({ fileId, name }, index) => (
          <Box
            key={fileId}
            className="image-frame"
            sx={{ position: 'relative', flex: '1 1 0', minWidth: 80 }}
          >
            <ButtonBase
              disableRipple
              aria-label={`${name} vergrößern`}
              onClick={() => enlarge({ fileId, name })}
              sx={{
                display: 'block',
                width: '100%',
                borderRadius: 1,
                cursor: 'zoom-in',
                '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' },
              }}
            >
              <Box
                component="img"
                src={getFileUrl(fileId)}
                alt={name}
                draggable={false}
                onLoad={({ currentTarget }) => {
                  // Growing by aspect ratio gives all images in a row the same height.
                  const { naturalWidth, naturalHeight } = currentTarget
                  const frame = currentTarget.closest<HTMLElement>('.image-frame')!
                  frame.style.flexGrow = String(naturalWidth / naturalHeight || 1)
                }}
                sx={{ display: 'block', width: '100%', borderRadius: 1 }}
              />
            </ButtonBase>
            <Tooltip title="Bild aus der Notiz entfernen">
              <IconButton
                className="image-action"
                size="small"
                aria-label={`${name} aus der Notiz entfernen`}
                onClick={() => removeImage(index)}
                sx={{ ...overlayButtonSx, position: 'absolute', top: 6, right: 6 }}
              >
                <XIcon size={16} />
              </IconButton>
            </Tooltip>
          </Box>
        ))}
        <Box className="image-action" sx={{ position: 'absolute', bottom: 6, right: 6 }}>
          <FileInputButton
            label="Bild daneben einfügen"
            accept="image/*"
            size="small"
            sx={overlayButtonSx}
            onSelect={addImages}
          >
            <PlusIcon size={16} />
          </FileInputButton>
        </Box>
      </Box>
      {enlarged && (
        <ImageDialog image={enlarged} open={dialogOpen} onClose={() => setDialogOpen(false)} />
      )}
    </NodeViewWrapper>
  )
}
