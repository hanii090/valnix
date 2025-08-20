import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { getSupabasePublic } from '@/lib/supabase'
import { exportToPDF } from '@/lib/pdf-export'

export async function POST(req: NextRequest) {
  try {
    const user = await currentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { analysisId, customTitle } = body

    if (!analysisId) {
      return NextResponse.json(
        { error: 'Analysis ID is required' },
        { status: 400 }
      )
    }

    // Fetch the analysis
  const supabase = getSupabasePublic()
  const { data: analysis, error } = await supabase
      .from('analysis')
      .select('*')
      .eq('id', analysisId)
      .eq('user_id', user.id)
      .single()

    if (error || !analysis) {
      return NextResponse.json(
        { error: 'Analysis not found' },
        { status: 404 }
      )
    }

    // Generate PDF
    const title = customTitle || `${analysis.tool_name} - ${new Date(analysis.created_at).toLocaleDateString()}`
    
    const pdfBytes = await exportToPDF({
      title,
      content: analysis.markdown_output,
      author: user.firstName + ' ' + user.lastName || 'Valnix User',
      subject: `${analysis.tool_name} Analysis`,
      includeHeader: true,
      includeBranding: true
    })

    // Return PDF as response
    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf"`,
        'Content-Length': pdfBytes.length.toString(),
      },
    })

  } catch (error) {
    console.error('PDF export error:', error)
    return NextResponse.json(
      { error: 'Failed to generate PDF' },
      { status: 500 }
    )
  }
}
