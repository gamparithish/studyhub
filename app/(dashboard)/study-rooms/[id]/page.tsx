import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ArrowLeft, Users, Lock, Unlock, Crown } from "lucide-react"
import { JoinLeaveButton } from "@/components/study-rooms/join-leave-button"

export default async function StudyRoomDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: room } = await supabase
    .from("study_rooms")
    .select("*, profiles(full_name)")
    .eq("id", id)
    .single()

  if (!room) {
    notFound()
  }

  const { data: participants } = await supabase
    .from("room_participants")
    .select("*, profiles(full_name, email)")
    .eq("room_id", id)
    .is("left_at", null)

  const isParticipant = participants?.some((p) => p.user_id === user!.id)
  const isHost = room.host_id === user!.id

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <Button variant="ghost" size="sm" asChild className="mb-4">
          <Link href="/study-rooms">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Study Rooms
          </Link>
        </Button>

        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              {room.is_private ? (
                <Badge variant="secondary">
                  <Lock className="mr-1 h-3 w-3" />
                  Private
                </Badge>
              ) : (
                <Badge variant="outline">
                  <Unlock className="mr-1 h-3 w-3" />
                  Public
                </Badge>
              )}
              <Badge>
                <Users className="mr-1 h-3 w-3" />
                {participants?.length || 0}/{room.max_participants}
              </Badge>
            </div>
            <h1 className="text-3xl font-bold">{room.name}</h1>
            <p className="text-muted-foreground mt-2">{room.description}</p>
            <p className="text-sm text-muted-foreground mt-2">
              Hosted by {room.profiles?.full_name || "Anonymous"}
            </p>
          </div>
          <JoinLeaveButton
            roomId={id}
            userId={user!.id}
            isParticipant={isParticipant || false}
            isHost={isHost}
            isFull={(participants?.length || 0) >= room.max_participants}
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Participants */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Participants
            </CardTitle>
            <CardDescription>
              {participants?.length || 0} of {room.max_participants} spots filled
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {participants?.map((participant) => {
                const isHostParticipant = participant.user_id === room.host_id
                const initials = participant.profiles?.full_name
                  ?.split(" ")
                  .map((n: string) => n[0])
                  .join("")
                  .toUpperCase() || "U"

                return (
                  <div
                    key={participant.id}
                    className="flex items-center gap-3 p-2 rounded-lg bg-secondary"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {participant.profiles?.full_name || "Anonymous"}
                      </p>
                    </div>
                    {isHostParticipant && (
                      <Crown className="h-4 w-4 text-yellow-500" />
                    )}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Study Area */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Study Area</CardTitle>
            <CardDescription>
              Collaborative study space for room members
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isParticipant ? (
              <div className="min-h-[300px] flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg">
                <Users className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="font-medium mb-2">Welcome to the Study Room!</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  {"You're now part of this study room. Use the chat and collaboration features to study together with other members."}
                </p>
              </div>
            ) : (
              <div className="min-h-[300px] flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg">
                <Lock className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="font-medium mb-2">Join to Access</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  Join this study room to access the collaborative study space and interact with other members.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
