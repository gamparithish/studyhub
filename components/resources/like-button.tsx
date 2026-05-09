"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Heart } from "lucide-react"
import { cn } from "@/lib/utils"

interface LikeButtonProps {
  resourceId: string
  initialLiked: boolean
  initialCount: number
}

export function LikeButton({ resourceId, initialLiked, initialCount }: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked)
  const [count, setCount] = useState(initialCount)
  const [loading, setLoading] = useState(false)

  const handleLike = async () => {
    setLoading(true)
    const supabase = createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setLoading(false)
      return
    }

    if (liked) {
      // Unlike
      await supabase
        .from("resource_likes")
        .delete()
        .eq("resource_id", resourceId)
        .eq("user_id", user.id)

      await supabase
        .from("resources")
        .update({ likes_count: count - 1 })
        .eq("id", resourceId)

      setLiked(false)
      setCount((c) => c - 1)
    } else {
      // Like
      await supabase.from("resource_likes").insert({
        resource_id: resourceId,
        user_id: user.id,
      })

      await supabase
        .from("resources")
        .update({ likes_count: count + 1 })
        .eq("id", resourceId)

      setLiked(true)
      setCount((c) => c + 1)
    }

    setLoading(false)
  }

  return (
    <Button
      variant={liked ? "default" : "outline"}
      size="sm"
      onClick={handleLike}
      disabled={loading}
    >
      <Heart
        className={cn("mr-2 h-4 w-4", liked && "fill-current")}
      />
      {count}
    </Button>
  )
}
