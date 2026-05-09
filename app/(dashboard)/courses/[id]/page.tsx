import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, FileText, Brain, ArrowLeft, Eye, Heart } from "lucide-react"

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: course } = await supabase
    .from("courses")
    .select("*")
    .eq("id", id)
    .single()

  if (!course) {
    notFound()
  }

  const { data: resources } = await supabase
    .from("resources")
    .select("*")
    .eq("course_id", id)
    .order("created_at", { ascending: false })

  const { data: quizzes } = await supabase
    .from("quizzes")
    .select("*")
    .eq("course_id", id)
    .eq("is_published", true)
    .order("created_at", { ascending: false })

  const difficultyColors = {
    beginner: "bg-green-500/10 text-green-600",
    intermediate: "bg-yellow-500/10 text-yellow-600",
    advanced: "bg-red-500/10 text-red-600",
  }

  const resourceTypeIcons = {
    note: FileText,
    flashcard: BookOpen,
    video: BookOpen,
    document: FileText,
    quiz: Brain,
  }

  return (
    <div className="space-y-8">
      <div>
        <Button variant="ghost" size="sm" asChild className="mb-4">
          <Link href="/courses">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Courses
          </Link>
        </Button>

        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Badge
                variant="secondary"
                className={difficultyColors[course.difficulty as keyof typeof difficultyColors]}
              >
                {course.difficulty}
              </Badge>
              {course.category && (
                <Badge variant="outline">{course.category}</Badge>
              )}
            </div>
            <h1 className="text-3xl font-bold">{course.title}</h1>
            <p className="text-muted-foreground mt-2 max-w-2xl">
              {course.description}
            </p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="resources" className="space-y-6">
        <TabsList>
          <TabsTrigger value="resources">
            <FileText className="mr-2 h-4 w-4" />
            Resources ({resources?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="quizzes">
            <Brain className="mr-2 h-4 w-4" />
            Quizzes ({quizzes?.length || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="resources" className="space-y-4">
          {resources && resources.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {resources.map((resource) => {
                const Icon = resourceTypeIcons[resource.resource_type as keyof typeof resourceTypeIcons] || FileText
                return (
                  <Link key={resource.id} href={`/resources/${resource.id}`}>
                    <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
                      <CardHeader className="pb-3">
                        <div className="flex items-start gap-3">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Icon className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1">
                            <CardTitle className="text-lg">{resource.title}</CardTitle>
                            <Badge variant="secondary" className="mt-1 text-xs">
                              {resource.resource_type}
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <CardDescription className="line-clamp-2">
                          {resource.description}
                        </CardDescription>
                        <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {resource.views_count}
                          </div>
                          <div className="flex items-center gap-1">
                            <Heart className="h-3 w-3" />
                            {resource.likes_count}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">No resources available for this course yet</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="quizzes" className="space-y-4">
          {quizzes && quizzes.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {quizzes.map((quiz) => (
                <Card key={quiz.id} className="h-full">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Brain className="h-5 w-5 text-primary" />
                      </div>
                      <Badge
                        variant="secondary"
                        className={difficultyColors[quiz.difficulty as keyof typeof difficultyColors]}
                      >
                        {quiz.difficulty}
                      </Badge>
                    </div>
                    <CardTitle className="mt-4">{quiz.title}</CardTitle>
                    <CardDescription>{quiz.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-muted-foreground">
                        {quiz.time_limit_minutes} min • {quiz.passing_score}% to pass
                      </div>
                      <Button asChild>
                        <Link href={`/quizzes/${quiz.id}`}>Start Quiz</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Brain className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">No quizzes available for this course yet</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
