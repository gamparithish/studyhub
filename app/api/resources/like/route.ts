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
    const { resourceId } = body
    
    // Check if already liked
    const { data: existingLike } = await supabase
      .from('resource_likes')
      .select('id')
      .eq('resource_id', resourceId)
      .eq('user_id', user.id)
      .single()

    if (existingLike) {
      // Unlike
      const { error: deleteError } = await supabase
        .from('resource_likes')
        .delete()
        .eq('resource_id', resourceId)
        .eq('user_id', user.id)

      if (deleteError) {
        return NextResponse.json({ error: deleteError.message }, { status: 400 })
      }

      // Decrease likes count
      const { data: resource } = await supabase
        .from('resources')
        .select('likes_count')
        .eq('id', resourceId)
        .single()

      await supabase
        .from('resources')
        .update({ likes_count: Math.max(0, (resource?.likes_count || 1) - 1) })
        .eq('id', resourceId)

      return NextResponse.json({ liked: false })
    } else {
      // Like
      const { error: insertError } = await supabase
        .from('resource_likes')
        .insert({ resource_id: resourceId, user_id: user.id })

      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 400 })
      }

      // Increase likes count
      const { data: resource } = await supabase
        .from('resources')
        .select('likes_count')
        .eq('id', resourceId)
        .single()

      await supabase
        .from('resources')
        .update({ likes_count: (resource?.likes_count || 0) + 1 })
        .eq('id', resourceId)

      return NextResponse.json({ liked: true })
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
