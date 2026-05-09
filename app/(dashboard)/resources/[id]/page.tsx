import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Eye, Heart, Calendar, BookOpen } from "lucide-react"
import { LikeButton } from "@/components/resources/like-button"

export default async function ResourceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: resource } = await supabase
    .from("resources")
    .select("*, courses(title, id)")
    .eq("id", id)
    .single()

  if (!resource) {
    notFound()
  }

  // Check if user has liked this resource
  let hasLiked = false
  if (user) {
    const { data: like } = await supabase
      .from("resource_likes")
      .select("id")
      .eq("resource_id", id)
      .eq("user_id", user.id)
      .single()
    hasLiked = !!like
  }

  // Increment view count
  await supabase
    .from("resources")
    .update({ views_count: resource.views_count + 1 })
    .eq("id", id)

  const resourceTypeColors = {
    note: "bg-blue-500/10 text-blue-600",
    flashcard: "bg-purple-500/10 text-purple-600",
    video: "bg-red-500/10 text-red-600",
    document: "bg-orange-500/10 text-orange-600",
    quiz: "bg-green-500/10 text-green-600",
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <Button variant="ghost" size="sm" asChild className="mb-4">
          <Link href="/resources">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Resources
          </Link>
        </Button>

        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Badge
                variant="secondary"
                className={resourceTypeColors[resource.resource_type as keyof typeof resourceTypeColors] || "bg-gray-500/10 text-gray-600"}
              >
                {resource.resource_type}
              </Badge>
              {resource.courses && (
                <Link href={`/courses/${resource.courses.id}`}>
                  <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
                    <BookOpen className="mr-1 h-3 w-3" />
                    {resource.courses.title}
                  </Badge>
                </Link>
              )}
            </div>
            <h1 className="text-3xl font-bold">{resource.title}</h1>
            <p className="text-muted-foreground mt-2">{resource.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-6 mt-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Eye className="h-4 w-4" />
            <span>{resource.views_count + 1} views</span>
          </div>
          <div className="flex items-center gap-1">
            <Heart className="h-4 w-4" />
            <span>{resource.likes_count} likes</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>{new Date(resource.created_at).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Content</CardTitle>
          {user && (
            <LikeButton
              resourceId={id}
              initialLiked={hasLiked}
              initialCount={resource.likes_count}
            />
          )}
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none dark:prose-invert">
            {resource.content ? (
              <div className="whitespace-pre-wrap">{resource.content}</div>
            ) : (
              <p className="text-muted-foreground">No content available for this resource.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
