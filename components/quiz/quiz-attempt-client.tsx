"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import type { Quiz, QuizQuestion } from "@/lib/types"
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Trophy,
} from "lucide-react"

interface QuizAttemptClientProps {
  quiz: Quiz
  questions: QuizQuestion[]
  userId: string
}

export function QuizAttemptClient({ quiz, questions, userId }: QuizAttemptClientProps) {
  const router = useRouter()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [timeLeft, setTimeLeft] = useState(quiz.time_limit_minutes * 60)
  const [submitted, setSubmitted] = useState(false)
  const [result, setResult] = useState<{
    score: number
    totalPoints: number
    passed: boolean
  } | null>(null)

  const currentQuestion = questions[currentIndex]
  const progress = ((currentIndex + 1) / questions.length) * 100
  const answeredCount = Object.keys(answers).length

  const submitQuiz = useCallback(async () => {
    if (submitted) return
    setSubmitted(true)

    let score = 0
    let totalPoints = 0

    questions.forEach((question) => {
      totalPoints += question.points
      if (answers[question.id] === question.correct_answer) {
        score += question.points
      }
    })

    const percentage = totalPoints > 0 ? (score / totalPoints) * 100 : 0
    const passed = percentage >= quiz.passing_score

    setResult({ score, totalPoints, passed })

    const supabase = createClient()
    await supabase.from("quiz_attempts").insert({
      quiz_id: quiz.id,
      user_id: userId,
      score,
      total_points: totalPoints,
      answers,
      completed_at: new Date().toISOString(),
      time_taken_seconds: quiz.time_limit_minutes * 60 - timeLeft,
    })

    // Award XP
    const xpEarned = passed ? Math.round(score * 1.5) : Math.round(score * 0.5)
    const { data: profile } = await supabase
      .from("profiles")
      .select("xp_points")
      .eq("id", userId)
      .single()

    if (profile) {
      await supabase
        .from("profiles")
        .update({ xp_points: profile.xp_points + xpEarned })
        .eq("id", userId)
    }
  }, [submitted, questions, answers, quiz, userId, timeLeft])

  useEffect(() => {
    if (submitted) return

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          submitQuiz()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [submitted, submitQuiz])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const handleAnswer = (questionId: string, answerIndex: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answerIndex }))
  }

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1)
    }
  }

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1)
    }
  }

  if (submitted && result) {
    const percentage = Math.round((result.score / result.totalPoints) * 100)
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <Card className={cn(
          "border-2",
          result.passed ? "border-green-500" : "border-destructive"
        )}>
          <CardHeader className="text-center">
            <div className={cn(
              "mx-auto mb-4 h-16 w-16 rounded-full flex items-center justify-center",
              result.passed ? "bg-green-500/10" : "bg-destructive/10"
            )}>
              {result.passed ? (
                <Trophy className="h-8 w-8 text-green-500" />
              ) : (
                <AlertCircle className="h-8 w-8 text-destructive" />
              )}
            </div>
            <CardTitle className="text-2xl">
              {result.passed ? "Congratulations!" : "Keep Practicing!"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div>
              <p className="text-5xl font-bold">{percentage}%</p>
              <p className="text-muted-foreground mt-1">
                {result.score} / {result.totalPoints} points
              </p>
            </div>
            <div className="p-4 bg-secondary rounded-lg">
              <p className="text-sm text-muted-foreground">
                {result.passed
                  ? `You passed! Required: ${quiz.passing_score}%`
                  : `You need ${quiz.passing_score}% to pass. Try again!`}
              </p>
            </div>
            <div className="flex gap-4 justify-center">
              <Button variant="outline" onClick={() => router.push("/quizzes")}>
                Back to Quizzes
              </Button>
              <Button onClick={() => router.push(`/quizzes/${quiz.id}`)}>
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Review Answers */}
        <Card>
          <CardHeader>
            <CardTitle>Review Your Answers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {questions.map((question, index) => {
              const userAnswer = answers[question.id]
              const isCorrect = userAnswer === question.correct_answer
              const options = question.options as string[]

              return (
                <div key={question.id} className="p-4 border rounded-lg">
                  <div className="flex items-start gap-3 mb-3">
                    <span className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                      isCorrect ? "bg-green-500/10 text-green-600" : "bg-destructive/10 text-destructive"
                    )}>
                      {index + 1}
                    </span>
                    <p className="font-medium flex-1">{question.question_text}</p>
                    {isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-destructive" />
                    )}
                  </div>
                  <div className="ml-9 space-y-2">
                    {options.map((option, optIndex) => (
                      <div
                        key={optIndex}
                        className={cn(
                          "p-2 rounded text-sm",
                          optIndex === question.correct_answer && "bg-green-500/10 text-green-700",
                          optIndex === userAnswer && optIndex !== question.correct_answer && "bg-destructive/10 text-destructive"
                        )}
                      >
                        {option}
                        {optIndex === question.correct_answer && " (Correct)"}
                        {optIndex === userAnswer && optIndex !== question.correct_answer && " (Your answer)"}
                      </div>
                    ))}
                    {question.explanation && (
                      <p className="text-sm text-muted-foreground mt-2 italic">
                        {question.explanation}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>
    )
  }

  const options = currentQuestion.options as string[]

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">{quiz.title}</h1>
          <p className="text-sm text-muted-foreground">
            Question {currentIndex + 1} of {questions.length}
          </p>
        </div>
        <div className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-lg",
          timeLeft < 60 ? "bg-destructive/10 text-destructive" : "bg-secondary"
        )}>
          <Clock className="h-5 w-5" />
          {formatTime(timeLeft)}
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <Progress value={progress} className="h-2" />
        <p className="text-sm text-muted-foreground text-right">
          {answeredCount} of {questions.length} answered
        </p>
      </div>

      {/* Question */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{currentQuestion.question_text}</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={answers[currentQuestion.id]?.toString()}
            onValueChange={(value) => handleAnswer(currentQuestion.id, parseInt(value))}
            className="space-y-3"
          >
            {options.map((option, index) => (
              <div
                key={index}
                className={cn(
                  "flex items-center space-x-3 p-4 rounded-lg border cursor-pointer transition-colors",
                  answers[currentQuestion.id] === index
                    ? "border-primary bg-primary/5"
                    : "hover:bg-secondary"
                )}
                onClick={() => handleAnswer(currentQuestion.id, index)}
              >
                <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                  {option}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentIndex === 0}
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Previous
        </Button>

        <div className="flex gap-1">
          {questions.map((q, index) => (
            <button
              key={q.id}
              onClick={() => setCurrentIndex(index)}
              className={cn(
                "w-8 h-8 rounded text-sm font-medium transition-colors",
                currentIndex === index && "bg-primary text-primary-foreground",
                currentIndex !== index && answers[q.id] !== undefined && "bg-secondary",
                currentIndex !== index && answers[q.id] === undefined && "bg-muted"
              )}
            >
              {index + 1}
            </button>
          ))}
        </div>

        {currentIndex === questions.length - 1 ? (
          <Button onClick={submitQuiz} disabled={submitted}>
            Submit Quiz
          </Button>
        ) : (
          <Button onClick={handleNext}>
            Next
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  )
}
