import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { generateAIResponse, generateFollowUp } from '@/lib/openrouter'
import { supabase } from '@/lib/supabase'
import { checkUsageLimit, incrementUsage } from '@/lib/usage'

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
    const { toolName, userInput, analysisId, followUpQuestion } = body

    if (!toolName || (!userInput && !followUpQuestion)) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check usage limits (only for new analyses, not follow-ups)
    if (!followUpQuestion) {
      const usageCheck = await checkUsageLimit(user.id)
      
      if (!usageCheck.canUse) {
        return NextResponse.json(
          { 
            error: 'Usage limit exceeded',
            usage: usageCheck
          },
          { status: 429 }
        )
      }
    }

    let result: { markdown: string; rawJson: any }

    if (followUpQuestion && analysisId) {
      // Handle follow-up question
      const { data: originalAnalysis } = await supabase
        .from('analysis')
        .select('markdown_output')
        .eq('id', analysisId)
        .eq('user_id', user.id)
        .single()

      if (!originalAnalysis) {
        return NextResponse.json(
          { error: 'Original analysis not found' },
          { status: 404 }
        )
      }

      result = await generateFollowUp(
        originalAnalysis.markdown_output,
        followUpQuestion,
        toolName
      )

      // Update the original analysis with follow-up
      const updatedMarkdown = `${originalAnalysis.markdown_output}\n\n---\n\n## Follow-up: ${followUpQuestion}\n\n${result.markdown}`
      
      await supabase
        .from('analysis')
        .update({
          markdown_output: updatedMarkdown,
          raw_json: {
            ...result.rawJson,
            hasFollowUps: true
          }
        })
        .eq('id', analysisId)
        .eq('user_id', user.id)

    } else {
      // Handle new analysis
      result = await generateAIResponse(toolName, userInput)

      // Save to database
      const { data: analysis, error: dbError } = await supabase
        .from('analysis')
        .insert({
          user_id: user.id,
          tool_name: toolName,
          inputs: { userInput },
          markdown_output: result.markdown,
          raw_json: result.rawJson
        })
        .select()
        .single()

      if (dbError) {
        console.error('Database error:', dbError)
        return NextResponse.json(
          { error: 'Failed to save analysis' },
          { status: 500 }
        )
      }

      // Increment usage count
      await incrementUsage(user.id)

      // Add analysis ID to result
      result.rawJson.analysisId = analysis.id
    }

    return NextResponse.json({
      success: true,
      markdown: result.markdown,
      metadata: result.rawJson
    })

  } catch (error) {
    console.error('AI generation error:', error)
    
    if (error instanceof Error && error.message.includes('usage limit')) {
      return NextResponse.json(
        { error: error.message },
        { status: 429 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to generate analysis' },
      { status: 500 }
    )
  }
}
