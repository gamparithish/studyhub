"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Loader2 } from "lucide-react"

interface CreateRoomDialogProps {
  userId: string
}

export function CreateRoomDialog({ userId }: CreateRoomDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [isPrivate, setIsPrivate] = useState(false)
  const [maxParticipants, setMaxParticipants] = useState(10)
  const router = useRouter()

  const handleCreate = async () => {
    if (!name.trim()) return

    setLoading(true)
    const supabase = createClient()

    const { data, error } = await supabase
      .from("study_rooms")
      .insert({
        name: name.trim(),
        description: description.trim() || null,
        host_id: userId,
        is_private: isPrivate,
        max_participants: maxParticipants,
        is_active: true,
      })
      .select()
      .single()

    if (!error && data) {
      // Add host as participant
      await supabase.from("room_participants").insert({
        room_id: data.id,
        user_id: userId,
      })

      setOpen(false)
      setName("")
      setDescription("")
      setIsPrivate(false)
      setMaxParticipants(10)
      router.refresh()
      router.push(`/study-rooms/${data.id}`)
    }

    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Room
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Study Room</DialogTitle>
          <DialogDescription>
            Create a new study room for collaborative learning
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Room Name</Label>
            <Input
              id="name"
              placeholder="e.g., Calculus Study Group"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="What will you be studying?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="max">Max Participants</Label>
            <Input
              id="max"
              type="number"
              min={2}
              max={50}
              value={maxParticipants}
              onChange={(e) => setMaxParticipants(parseInt(e.target.value) || 10)}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="private">Private Room</Label>
              <p className="text-sm text-muted-foreground">
                Only invited members can join
              </p>
            </div>
            <Switch
              id="private"
              checked={isPrivate}
              onCheckedChange={setIsPrivate}
            />
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={loading || !name.trim()}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Room
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
