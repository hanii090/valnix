import { ImageResponse } from 'next/og'
import type { NextRequest } from 'next/server'
import fs from 'node:fs/promises'
import path from 'node:path'
import matter from 'gray-matter'

export const runtime = 'nodejs'

export const size = {
  width: 1200,
  height: 630,
}

export const contentType = 'image/png'

async function getTitle(slug: string) {
  try {
    const blogDir = path.join(process.cwd(), 'src', 'content', 'blog')
    const file = await fs.readFile(path.join(blogDir, `${slug}.mdx`), 'utf8')
    const { data } = matter(file)
    return String(data.title || slug)
  } catch {
    return slug
  }
}

export default async function opengraphImage(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const title = await getTitle(slug)
  const brandBg = '#0C0C0F'
  const brandGradStart = '#F7A400'
  const brandGradEnd = '#FFCC70'

  return new ImageResponse(
    (
      <div
        style={{
          width: size.width,
          height: size.height,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: brandBg,
          color: 'white',
          padding: 48,
          fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system',
        }}
      >
        <div style={{ fontSize: 28, opacity: 0.8 }}>Valnix Blog</div>
        <div style={{ fontSize: 64, lineHeight: 1.1, fontWeight: 800 }}>{title}</div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ fontSize: 24, opacity: 0.85 }}>valnix.com</div>
          <div
            style={{
              width: 320,
              height: 16,
              borderRadius: 9999,
              background: `linear-gradient(90deg, ${brandGradStart}, ${brandGradEnd})`,
            }}
          />
        </div>
      </div>
    ),
    { ...size }
  )
}
