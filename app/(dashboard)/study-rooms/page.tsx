import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Users, Lock, Unlock, UserCircle, Plus } from "lucide-react"
import { CreateRoomDialog } from "@/components/study-rooms/create-room-dialog"

export default async function StudyRoomsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: rooms } = await supabase
    .from("study_rooms")
    .select("*, profiles(full_name), room_participants(count)")
    .eq("is_active", true)
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Study Rooms</h1>
          <p className="text-muted-foreground mt-1">
            Join a room to study together with others
          </p>
        </div>
        <CreateRoomDialog userId={user!.id} />
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms?.map((room) => {
          const participantCount = room.room_participants?.[0]?.count || 0
          const isFull = participantCount >= room.max_participants

          return (
            <Card key={room.id} className="h-full flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="h-12 w-12 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <Users className="h-6 w-6 text-green-500" />
                  </div>
                  <div className="flex items-center gap-2">
                    {room.is_private ? (
                      <Lock className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Unlock className="h-4 w-4 text-muted-foreground" />
                    )}
                    <Badge variant={isFull ? "secondary" : "default"}>
                      {participantCount}/{room.max_participants}
                    </Badge>
                  </div>
                </div>
                <CardTitle className="mt-4">{room.name}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {room.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-end">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                  <UserCircle className="h-4 w-4" />
                  <span>Hosted by {room.profiles?.full_name || "Anonymous"}</span>
                </div>
                <Button asChild className="w-full" disabled={isFull}>
                  <Link href={`/study-rooms/${room.id}`}>
                    {isFull ? "Room Full" : "Join Room"}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {(!rooms || rooms.length === 0) && (
        <div className="text-center py-12">
          <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground mb-4">No active study rooms</p>
          <CreateRoomDialog userId={user!.id} />
        </div>
      )}
    </div>
  )
}
