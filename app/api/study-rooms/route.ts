import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const { data: rooms, error } = await supabase
      .from('study_rooms')
      .select(`
        *,
        profiles:host_id(full_name, avatar_url),
        room_participants(id)
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(rooms)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    
    const { data: room, error } = await supabase
      .from('study_rooms')
      .insert({
        name: body.name,
        description: body.description,
        host_id: user.id,
        is_private: body.is_private || false,
        max_participants: body.max_participants || 10
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    // Auto-join the host
    await supabase
      .from('room_participants')
      .insert({
        room_id: room.id,
        user_id: user.id
      })

    return NextResponse.json(room, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
