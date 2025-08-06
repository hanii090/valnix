import { Document, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx'

export interface WordExportOptions {
  title: string
  content: string
  author?: string
  subject?: string
  includeBranding?: boolean
}

export async function exportToWord(options: WordExportOptions): Promise<Blob> {
  const {
    title,
    content,
    author = 'Valnix AI',
    subject = 'Business Analysis Report',
    includeBranding = true
  } = options

  // Parse markdown content to structured text
  const sections = parseMarkdownContent(content)

  // Create document
  const doc = new Document({
    properties: {
      title,
      author,
      subject,
      creator: 'Valnix - AI Business Planning Platform'
    },
    sections: [{
      children: [
        // Header
        ...(includeBranding ? [
          new Paragraph({
            children: [
              new TextRun({
                text: 'Valnix AI Business Analysis',
                bold: true,
                size: 24,
                color: '2563EB'
              })
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 }
          })
        ] : []),

        // Title
        new Paragraph({
          children: [
            new TextRun({
              text: title,
              bold: true,
              size: 32
            })
          ],
          heading: HeadingLevel.TITLE,
          spacing: { after: 600 }
        }),

        // Content sections
        ...sections
      ]
    }]
  })

  // Generate blob
  return new Blob([await doc.export()], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  })
}

function parseMarkdownContent(content: string): Paragraph[] {
  const lines = content.split('\n')
  const paragraphs: Paragraph[] = []

  for (const line of lines) {
    const trimmedLine = line.trim()
    
    if (!trimmedLine) {
      continue
    }

    // Headers
    if (trimmedLine.startsWith('# ')) {
      paragraphs.push(new Paragraph({
        children: [
          new TextRun({
            text: trimmedLine.substring(2),
            bold: true,
            size: 28
          })
        ],
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 400, after: 200 }
      }))
    } else if (trimmedLine.startsWith('## ')) {
      paragraphs.push(new Paragraph({
        children: [
          new TextRun({
            text: trimmedLine.substring(3),
            bold: true,
            size: 24
          })
        ],
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 300, after: 150 }
      }))
    } else if (trimmedLine.startsWith('### ')) {
      paragraphs.push(new Paragraph({
        children: [
          new TextRun({
            text: trimmedLine.substring(4),
            bold: true,
            size: 20
          })
        ],
        heading: HeadingLevel.HEADING_3,
        spacing: { before: 200, after: 100 }
      }))
    } else if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
      // Bullet points
      paragraphs.push(new Paragraph({
        children: [
          new TextRun({
            text: '• ' + trimmedLine.substring(2)
          })
        ],
        spacing: { after: 100 }
      }))
    } else if (trimmedLine.startsWith('**') && trimmedLine.endsWith('**')) {
      // Bold text
      paragraphs.push(new Paragraph({
        children: [
          new TextRun({
            text: trimmedLine.substring(2, trimmedLine.length - 2),
            bold: true
          })
        ],
        spacing: { after: 150 }
      }))
    } else {
      // Regular paragraph
      paragraphs.push(new Paragraph({
        children: [
          new TextRun({
            text: trimmedLine
          })
        ],
        spacing: { after: 150 }
      }))
    }
  }

  return paragraphs
}

export function downloadWordFile(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename.endsWith('.docx') ? filename : `${filename}.docx`
  document.body.appendChild(a)
  a.click()
  window.URL.revokeObjectURL(url)
  document.body.removeChild(a)
}
