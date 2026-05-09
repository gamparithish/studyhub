import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { quizId, answers, timeSeconds } = body

    // Get quiz to calculate score
    const { data: quiz } = await supabase
      .from('quizzes')
      .select('*')
      .eq('id', quizId)
      .single()

    // Get questions to verify answers
    const { data: questions } = await supabase
      .from('quiz_questions')
      .select('*')
      .eq('quiz_id', quizId)
      .order('order_index', { ascending: true })

    let score = 0
    let totalPoints = 0

    questions?.forEach((question, index) => {
      totalPoints += question.points || 10
      if (answers[index] === question.correct_answer) {
        score += question.points || 10
      }
    })

    // Save attempt
    const { data: attempt, error } = await supabase
      .from('quiz_attempts')
      .insert({
        quiz_id: quizId,
        user_id: user.id,
        score,
        total_points: totalPoints,
        answers,
        completed_at: new Date().toISOString(),
        time_taken_seconds: timeSeconds
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    // Update user XP if passed
    const passed = score >= (quiz?.passing_score || 70)
    if (passed) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('xp_points')
        .eq('id', user.id)
        .single()

      await supabase
        .from('profiles')
        .update({ 
          xp_points: (profile?.xp_points || 0) + 100,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id)
    }

    return NextResponse.json({ attempt, passed, score, totalPoints }, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
