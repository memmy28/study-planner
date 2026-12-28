import path from 'node:path'

export type FileKind = 'image' | 'pdf' | 'other'

const IMAGE_TYPES: Record<string, string> = {
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
}

const getExtension = (name: string) => path.extname(name).toLowerCase()

export function getFileKind(name: string): FileKind {
  const extension = getExtension(name)
  if (extension in IMAGE_TYPES) return 'image'
  return extension === '.pdf' ? 'pdf' : 'other'
}

// Everything the browser could run as a page, such as HTML, is only offered as a download.
export function getFileHeaders(name: string) {
  const kind = getFileKind(name)
  const encodedName = encodeURIComponent(name).replace(
    /['()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  )
  const contentTypes = {
    image: IMAGE_TYPES[getExtension(name)],
    pdf: 'application/pdf',
    other: 'application/octet-stream',
  }
  return {
    'Content-Type': contentTypes[kind],
    'Content-Disposition': `${kind === 'other' ? 'attachment' : 'inline'}; filename*=UTF-8''${encodedName}`,
    'X-Content-Type-Options': 'nosniff',
    // SVG files can contain scripts. The sandbox would break the PDF viewer of the browser.
    ...(kind === 'image' && {
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    }),
  }
}
