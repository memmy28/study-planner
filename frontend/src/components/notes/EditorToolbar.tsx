import { useState } from 'react'
import { useEditorState, type Editor } from '@tiptap/react'
import { Box, Divider, IconButton, Menu, MenuItem, Select, Tooltip } from '@mui/material'
import {
  ArrowUUpLeftIcon,
  ArrowUUpRightIcon,
  CodeBlockIcon,
  CodeIcon,
  HighlighterIcon,
  ListBulletsIcon,
  ListChecksIcon,
  ListNumbersIcon,
  TextBIcon,
  TextItalicIcon,
  TextStrikethroughIcon,
  TextUnderlineIcon,
} from '@phosphor-icons/react'
import DrawingInsertButton from './DrawingInsertButton.tsx'
import FileInsertButtons from './FileInsertButtons.tsx'
import ToolButton from './ToolButton.tsx'

const HEADING_LEVELS = [1, 2, 3] as const

const HIGHLIGHT_COLORS = {
  Gelb: 'rgba(255, 204, 0, 0.4)',
  Grün: 'rgba(52, 199, 89, 0.4)',
  Blau: 'rgba(50, 173, 230, 0.4)',
  Lila: 'rgba(175, 82, 222, 0.4)',
  Rot: 'rgba(255, 69, 58, 0.4)',
}

interface EditorToolbarProps {
  editor: Editor
  onInsertFiles: (files: File[]) => void
}

const ToolDivider = () => <Divider orientation="vertical" flexItem sx={{ mx: 0.25 }} />

export default function EditorToolbar({ editor, onInsertFiles }: EditorToolbarProps) {
  const [highlightAnchor, setHighlightAnchor] = useState<HTMLElement | null>(null)
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      heading: HEADING_LEVELS.find((level) => current.isActive('heading', { level })) ?? 0,
      bold: current.isActive('bold'),
      italic: current.isActive('italic'),
      underline: current.isActive('underline'),
      strike: current.isActive('strike'),
      highlight: current.isActive('highlight'),
      bulletList: current.isActive('bulletList'),
      orderedList: current.isActive('orderedList'),
      taskList: current.isActive('taskList'),
      code: current.isActive('code'),
      codeBlock: current.isActive('codeBlock'),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
    }),
  })

  const chain = () => editor.chain().focus()

  function setHeading(value: number) {
    const level = HEADING_LEVELS.find((item) => item === value)
    if (level) chain().setHeading({ level }).run()
    else chain().setParagraph().run()
  }

  function setHighlight(color: string | null) {
    setHighlightAnchor(null)
    if (color) chain().setHighlight({ color }).run()
    else chain().unsetHighlight().run()
  }

  return (
    <Box
      role="toolbar"
      aria-label="Formatierung"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 2,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 0.125,
        px: 1,
        py: 0.75,
        bgcolor: 'background.paper',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Select
        size="small"
        variant="standard"
        disableUnderline
        value={state.heading}
        onChange={(event) => setHeading(Number(event.target.value))}
        inputProps={{ 'aria-label': 'Textart' }}
        MenuProps={{ disableRestoreFocus: true }}
        sx={{ minWidth: 108, px: 1, fontSize: 14 }}
      >
        <MenuItem value={0}>Text</MenuItem>
        {HEADING_LEVELS.map((level) => (
          <MenuItem key={level} value={level}>
            Überschrift {level}
          </MenuItem>
        ))}
      </Select>
      <ToolDivider />
      <ToolButton label="Fett" active={state.bold} onClick={() => chain().toggleBold().run()}>
        <TextBIcon />
      </ToolButton>
      <ToolButton label="Kursiv" active={state.italic} onClick={() => chain().toggleItalic().run()}>
        <TextItalicIcon />
      </ToolButton>
      <ToolButton
        label="Unterstrichen"
        active={state.underline}
        onClick={() => chain().toggleUnderline().run()}
      >
        <TextUnderlineIcon />
      </ToolButton>
      <ToolButton
        label="Durchgestrichen"
        active={state.strike}
        onClick={() => chain().toggleStrike().run()}
      >
        <TextStrikethroughIcon />
      </ToolButton>
      <Tooltip title="Markieren">
        <IconButton
          size="small"
          aria-label="Markieren"
          aria-haspopup="menu"
          onMouseDown={(event) => event.preventDefault()}
          onClick={(event) => setHighlightAnchor(event.currentTarget)}
          sx={state.highlight ? { color: 'primary.main', bgcolor: 'action.selected' } : undefined}
        >
          <HighlighterIcon />
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={highlightAnchor}
        open={highlightAnchor !== null}
        onClose={() => setHighlightAnchor(null)}
        disableRestoreFocus
      >
        {Object.entries(HIGHLIGHT_COLORS).map(([name, color]) => (
          <MenuItem key={name} onClick={() => setHighlight(color)}>
            <Box component="span" sx={{ bgcolor: color, px: 0.75, borderRadius: 0.5 }}>
              {name}
            </Box>
          </MenuItem>
        ))}
        <MenuItem onClick={() => setHighlight(null)}>Keine Markierung</MenuItem>
      </Menu>
      <ToolDivider />
      <ToolButton
        label="Aufzählung"
        active={state.bulletList}
        onClick={() => chain().toggleBulletList().run()}
      >
        <ListBulletsIcon />
      </ToolButton>
      <ToolButton
        label="Nummerierung"
        active={state.orderedList}
        onClick={() => chain().toggleOrderedList().run()}
      >
        <ListNumbersIcon />
      </ToolButton>
      <ToolButton
        label="Checkliste"
        active={state.taskList}
        onClick={() => chain().toggleTaskList().run()}
      >
        <ListChecksIcon />
      </ToolButton>
      <ToolDivider />
      <ToolButton
        label="Code im Text"
        active={state.code}
        onClick={() => chain().toggleCode().run()}
      >
        <CodeIcon />
      </ToolButton>
      <ToolButton
        label="Codeabschnitt"
        active={state.codeBlock}
        onClick={() => chain().toggleCodeBlock().run()}
      >
        <CodeBlockIcon />
      </ToolButton>
      <ToolDivider />
      <FileInsertButtons onSelect={onInsertFiles} />
      <DrawingInsertButton editor={editor} />
      <ToolDivider />
      <ToolButton
        label="Rückgängig"
        disabled={!state.canUndo}
        onClick={() => chain().undo().run()}
      >
        <ArrowUUpLeftIcon />
      </ToolButton>
      <ToolButton
        label="Wiederholen"
        disabled={!state.canRedo}
        onClick={() => chain().redo().run()}
      >
        <ArrowUUpRightIcon />
      </ToolButton>
    </Box>
  )
}
