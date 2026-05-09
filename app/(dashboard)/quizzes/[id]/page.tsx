import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Brain, Clock, Target, Trophy, ArrowLeft, BookOpen } from "lucide-react"

export default async function QuizDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: quiz } = await supabase
    .from("quizzes")
    .select("*, courses(title, id), quiz_questions(count)")
    .eq("id", id)
    .single()

  if (!quiz) {
    notFound()
  }

  // Get user's previous attempts
  const { data: attempts } = await supabase
    .from("quiz_attempts")
    .select("*")
    .eq("quiz_id", id)
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(5)

  const bestScore = attempts?.length
    ? Math.max(...attempts.map((a) => (a.total_points > 0 ? (a.score / a.total_points) * 100 : 0)))
    : null

  const difficultyColors = {
    beginner: "bg-green-500/10 text-green-600",
    intermediate: "bg-yellow-500/10 text-yellow-600",
    advanced: "bg-red-500/10 text-red-600",
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <Button variant="ghost" size="sm" asChild className="mb-4">
          <Link href="/quizzes">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Quizzes
          </Link>
        </Button>

        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Badge
                variant="secondary"
                className={difficultyColors[quiz.difficulty as keyof typeof difficultyColors]}
              >
                {quiz.difficulty}
              </Badge>
              {quiz.courses && (
                <Link href={`/courses/${quiz.courses.id}`}>
                  <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
                    <BookOpen className="mr-1 h-3 w-3" />
                    {quiz.courses.title}
                  </Badge>
                </Link>
              )}
            </div>
            <h1 className="text-3xl font-bold">{quiz.title}</h1>
            <p className="text-muted-foreground mt-2">{quiz.description}</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="h-6 w-6 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">{quiz.time_limit_minutes}</p>
            <p className="text-sm text-muted-foreground">Minutes</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Target className="h-6 w-6 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">{quiz.passing_score}%</p>
            <p className="text-sm text-muted-foreground">To Pass</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Brain className="h-6 w-6 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">{quiz.quiz_questions?.[0]?.count || 0}</p>
            <p className="text-sm text-muted-foreground">Questions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Trophy className="h-6 w-6 mx-auto mb-2 text-yellow-500" />
            <p className="text-2xl font-bold">
              {bestScore !== null ? `${Math.round(bestScore)}%` : "--"}
            </p>
            <p className="text-sm text-muted-foreground">Best Score</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ready to Begin?</CardTitle>
          <CardDescription>
            You have {quiz.time_limit_minutes} minutes to complete this quiz. 
            Make sure you have a stable internet connection before starting.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>Once you start, the timer will begin counting down</li>
            <li>You can navigate between questions freely</li>
            <li>Your progress is saved automatically</li>
            <li>You need {quiz.passing_score}% or higher to pass</li>
          </ul>
          <Button size="lg" className="w-full" asChild>
            <Link href={`/quizzes/${id}/attempt`}>
              <Brain className="mr-2 h-5 w-5" />
              Start Quiz
            </Link>
          </Button>
        </CardContent>
      </Card>

      {attempts && attempts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Previous Attempts</CardTitle>
            <CardDescription>Your recent quiz attempts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {attempts.map((attempt) => {
                const percentage = attempt.total_points > 0
                  ? Math.round((attempt.score / attempt.total_points) * 100)
                  : 0
                const passed = percentage >= quiz.passing_score
                return (
                  <div
                    key={attempt.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-secondary"
                  >
                    <div>
                      <p className="font-medium">
                        Score: {attempt.score}/{attempt.total_points} ({percentage}%)
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(attempt.created_at).toLocaleDateString()} at{" "}
                        {new Date(attempt.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                    <Badge variant={passed ? "default" : "destructive"}>
                      {passed ? "Passed" : "Failed"}
                    </Badge>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
