"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Loader2, UserPlus, UserMinus, Trash2 } from "lucide-react"

interface JoinLeaveButtonProps {
  roomId: string
  userId: string
  isParticipant: boolean
  isHost: boolean
  isFull: boolean
}

export function JoinLeaveButton({
  roomId,
  userId,
  isParticipant,
  isHost,
  isFull,
}: JoinLeaveButtonProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleJoin = async () => {
    setLoading(true)
    const supabase = createClient()

    await supabase.from("room_participants").insert({
      room_id: roomId,
      user_id: userId,
    })

    router.refresh()
    setLoading(false)
  }

  const handleLeave = async () => {
    setLoading(true)
    const supabase = createClient()

    await supabase
      .from("room_participants")
      .update({ left_at: new Date().toISOString() })
      .eq("room_id", roomId)
      .eq("user_id", userId)

    router.refresh()
    setLoading(false)
  }

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this room?")) return

    setLoading(true)
    const supabase = createClient()

    await supabase.from("study_rooms").delete().eq("id", roomId)

    router.push("/study-rooms")
    router.refresh()
    setLoading(false)
  }

  if (isHost) {
    return (
      <Button variant="destructive" onClick={handleDelete} disabled={loading}>
        {loading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Trash2 className="mr-2 h-4 w-4" />
        )}
        Delete Room
      </Button>
    )
  }

  if (isParticipant) {
    return (
      <Button variant="outline" onClick={handleLeave} disabled={loading}>
        {loading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <UserMinus className="mr-2 h-4 w-4" />
        )}
        Leave Room
      </Button>
    )
  }

  return (
    <Button onClick={handleJoin} disabled={loading || isFull}>
      {loading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <UserPlus className="mr-2 h-4 w-4" />
      )}
      {isFull ? "Room Full" : "Join Room"}
    </Button>
  )
}
