import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { FileText, Eye, Heart, Search, BookOpen, Brain, Video, File } from "lucide-react"

export default async function ResourcesPage() {
  const supabase = await createClient()

  const { data: resources } = await supabase
    .from("resources")
    .select("*, courses(title)")
    .eq("is_public", true)
    .order("created_at", { ascending: false })

  const resourceTypeIcons = {
    note: FileText,
    flashcard: BookOpen,
    video: Video,
    document: File,
    quiz: Brain,
  }

  const resourceTypeColors = {
    note: "bg-blue-500/10 text-blue-600",
    flashcard: "bg-purple-500/10 text-purple-600",
    video: "bg-red-500/10 text-red-600",
    document: "bg-orange-500/10 text-orange-600",
    quiz: "bg-green-500/10 text-green-600",
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Study Resources</h1>
          <p className="text-muted-foreground mt-1">
            Browse notes, flashcards, and study materials
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search resources..." className="pl-9" />
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {resources?.map((resource) => {
          const Icon = resourceTypeIcons[resource.resource_type as keyof typeof resourceTypeIcons] || FileText
          const colorClass = resourceTypeColors[resource.resource_type as keyof typeof resourceTypeColors] || "bg-gray-500/10 text-gray-600"
          
          return (
            <Link key={resource.id} href={`/resources/${resource.id}`}>
              <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <Badge variant="secondary" className={colorClass}>
                      {resource.resource_type}
                    </Badge>
                  </div>
                  <CardTitle className="mt-4 line-clamp-1">{resource.title}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {resource.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Eye className="h-4 w-4" />
                        <span>{resource.views_count}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Heart className="h-4 w-4" />
                        <span>{resource.likes_count}</span>
                      </div>
                    </div>
                    {resource.courses && (
                      <Badge variant="outline" className="text-xs">
                        {resource.courses.title}
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {(!resources || resources.length === 0) && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No resources available yet</p>
        </div>
      )}
    </div>
  )
}
