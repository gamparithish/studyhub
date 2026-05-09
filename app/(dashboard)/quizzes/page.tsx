import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Brain, Clock, Target, Trophy } from "lucide-react"

export default async function QuizzesPage() {
  const supabase = await createClient()

  const { data: quizzes } = await supabase
    .from("quizzes")
    .select("*, courses(title), quiz_questions(count)")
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
        <h1 className="text-3xl font-bold">Quizzes</h1>
        <p className="text-muted-foreground mt-1">
          Test your knowledge with interactive quizzes
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {quizzes?.map((quiz) => (
          <Card key={quiz.id} className="h-full flex flex-col">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Brain className="h-6 w-6 text-primary" />
                </div>
                <Badge
                  variant="secondary"
                  className={difficultyColors[quiz.difficulty as keyof typeof difficultyColors]}
                >
                  {quiz.difficulty}
                </Badge>
              </div>
              <CardTitle className="mt-4">{quiz.title}</CardTitle>
              <CardDescription className="line-clamp-2">
                {quiz.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-end">
              <div className="grid grid-cols-3 gap-2 mb-4 text-sm">
                <div className="flex flex-col items-center p-2 bg-secondary rounded-lg">
                  <Clock className="h-4 w-4 mb-1 text-muted-foreground" />
                  <span className="font-medium">{quiz.time_limit_minutes}</span>
                  <span className="text-xs text-muted-foreground">minutes</span>
                </div>
                <div className="flex flex-col items-center p-2 bg-secondary rounded-lg">
                  <Target className="h-4 w-4 mb-1 text-muted-foreground" />
                  <span className="font-medium">{quiz.passing_score}%</span>
                  <span className="text-xs text-muted-foreground">to pass</span>
                </div>
                <div className="flex flex-col items-center p-2 bg-secondary rounded-lg">
                  <Trophy className="h-4 w-4 mb-1 text-muted-foreground" />
                  <span className="font-medium">{quiz.quiz_questions?.[0]?.count || 0}</span>
                  <span className="text-xs text-muted-foreground">questions</span>
                </div>
              </div>
              {quiz.courses && (
                <Badge variant="outline" className="mb-3 w-fit">
                  {quiz.courses.title}
                </Badge>
              )}
              <Button asChild className="w-full">
                <Link href={`/quizzes/${quiz.id}`}>Start Quiz</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {(!quizzes || quizzes.length === 0) && (
        <div className="text-center py-12">
          <Brain className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No quizzes available yet</p>
        </div>
      )}
    </div>
  )
}
