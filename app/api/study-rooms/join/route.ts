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
    const { roomId } = body

    // Check if already joined
    const { data: existingParticipant } = await supabase
      .from('room_participants')
      .select('id')
      .eq('room_id', roomId)
      .eq('user_id', user.id)
      .single()

    if (existingParticipant) {
      // Leave room
      const { error: deleteError } = await supabase
        .from('room_participants')
        .delete()
        .eq('room_id', roomId)
        .eq('user_id', user.id)

      if (deleteError) {
        return NextResponse.json({ error: deleteError.message }, { status: 400 })
      }

      return NextResponse.json({ joined: false })
    } else {
      // Join room
      const { error: insertError } = await supabase
        .from('room_participants')
        .insert({ room_id: roomId, user_id: user.id })

      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 400 })
      }

      return NextResponse.json({ joined: true })
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
