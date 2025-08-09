import { ImageResponse } from 'next/og'
import type { NextRequest } from 'next/server'
import { TOOLS } from '@/lib/constants'

export const runtime = 'edge'

export const size = {
  width: 1200,
  height: 630,
}

export const contentType = 'image/png'

export default async function opengraphImage(req: NextRequest, { params }: { params: Promise<{ tool: string }> }) {
  const { tool } = await params
  const toolInfo = TOOLS.find((t) => t.id === tool)
  const title = toolInfo?.name || 'Valnix Tool'
  const desc = toolInfo?.shortDescription || 'AI tool for founders'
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
        <div style={{ fontSize: 28, opacity: 0.8 }}>Valnix Tools</div>
        <div style={{ fontSize: 56, lineHeight: 1.1, fontWeight: 800 }}>{title}</div>
        <div style={{ fontSize: 28, opacity: 0.85 }}>{desc}</div>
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
