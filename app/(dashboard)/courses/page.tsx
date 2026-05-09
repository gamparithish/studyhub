import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Users, Clock } from "lucide-react"

export default async function CoursesPage() {
  const supabase = await createClient()

  const { data: courses } = await supabase
    .from("courses")
    .select("*, resources(count), quizzes(count)")
    .eq("is_published", true)
    .order("created_at", { ascending: false })

  const difficultyColors = {
    beginner: "bg-green-500/10 text-green-600",
    intermediate: "bg-yellow-500/10 text-yellow-600",
    advanced: "bg-red-500/10 text-red-600",
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Courses</h1>
        <p className="text-muted-foreground mt-1">
          Explore our collection of courses across various subjects
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses?.map((course) => (
          <Link key={course.id} href={`/courses/${course.id}`}>
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <BookOpen className="h-6 w-6 text-primary" />
                  </div>
                  <Badge
                    variant="secondary"
                    className={difficultyColors[course.difficulty as keyof typeof difficultyColors]}
                  >
                    {course.difficulty}
                  </Badge>
                </div>
                <CardTitle className="mt-4">{course.title}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {course.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <BookOpen className="h-4 w-4" />
                    <span>{course.resources?.[0]?.count || 0} resources</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{course.quizzes?.[0]?.count || 0} quizzes</span>
                  </div>
                </div>
                {course.category && (
                  <Badge variant="outline" className="mt-3">
                    {course.category}
                  </Badge>
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {(!courses || courses.length === 0) && (
        <div className="text-center py-12">
          <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No courses available yet</p>
        </div>
      )}
    </div>
  )
}
