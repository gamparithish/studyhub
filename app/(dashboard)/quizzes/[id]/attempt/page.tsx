import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { QuizAttemptClient } from "@/components/quiz/quiz-attempt-client"

export default async function QuizAttemptPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    notFound()
  }

  const { data: quiz } = await supabase
    .from("quizzes")
    .select("*")
    .eq("id", id)
    .single()

  if (!quiz) {
    notFound()
  }

  const { data: questions } = await supabase
    .from("quiz_questions")
    .select("*")
    .eq("quiz_id", id)
    .order("order_index", { ascending: true })

  if (!questions || questions.length === 0) {
    notFound()
  }

  return (
    <QuizAttemptClient
      quiz={quiz}
      questions={questions}
      userId={user.id}
    />
  )
}
