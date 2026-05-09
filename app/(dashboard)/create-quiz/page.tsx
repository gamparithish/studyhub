"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Brain, Plus, Trash2 } from "lucide-react"

export default function CreateQuizPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [courses, setCourses] = useState<any[]>([])
  const [form, setForm] = useState({
    title: "",
    description: "",
    course_id: "",
    difficulty: "beginner",
    time_limit_minutes: 30,
    passing_score: 70,
  })
  const [questions, setQuestions] = useState([
    { question_text: "", options: ["", "", "", ""], correct_answer: 0, explanation: "" }
  ])

  useEffect(() => {
    const fetchCourses = async () => {
      const supabase = createClient()
      const { data } = await supabase.from("courses").select("id, title").eq("is_published", true)
      setCourses(data || [])
    }
    fetchCourses()
  }, [])

  const addQuestion = () => {
    setQuestions([...questions, {
      question_text: "", options: ["", "", "", ""], correct_answer: 0, explanation: ""
    }])
  }

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index))
  }

  const updateQuestion = (index: number, field: string, value: any) => {
    const updated = [...questions]
    updated[index] = { ...updated[index], [field]: value }
    setQuestions(updated)
  }

  const updateOption = (qIndex: number, oIndex: number, value: string) => {
    const updated = [...questions]
    updated[qIndex].options[oIndex] = value
    setQuestions(updated)
  }

  const handleSubmit = async () => {
    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { data: quiz, error } = await supabase.from("quizzes").insert({
      title: form.title,
      description: form.description,
      course_id: form.course_id || null,
      difficulty: form.difficulty,
      time_limit_minutes: form.time_limit_minutes,
      passing_score: form.passing_score,
      is_published: true,
      created_by: user?.id,
    }).select().single()

    if (error) {
      alert("Error creating quiz: " + error.message)
      setLoading(false)
      return
    }

    const questionsToInsert = questions.map((q, index) => ({
      quiz_id: quiz.id,
      question_text: q.question_text,
      options: q.options,
      correct_answer: q.correct_answer,
      explanation: q.explanation,
      points: 10,
      order_index: index,
    }))

    const { error: qError } = await supabase.from("quiz_questions").insert(questionsToInsert)

    setLoading(false)
    if (!qError) {
      alert("Quiz created successfully!")
      router.push("/quizzes")
    } else {
      alert("Error adding questions: " + qError.message)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Brain className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Create Quiz</h1>
          <p className="text-muted-foreground">Add a quiz with questions for students</p>
        </div>
      </div>

      {/* Quiz Details */}
      <Card>
        <CardHeader><CardTitle>Quiz Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Quiz Title</Label>
            <Input
              placeholder="e.g. Python Basics Quiz"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <textarea
              className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="What is this quiz about?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Link to Course (Optional)</Label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.course_id}
                onChange={(e) => setForm({ ...form, course_id: e.target.value })}
              >
                <option value="">No course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label>Difficulty</Label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>Time Limit (minutes)</Label>
              <Input
                type="number"
                value={form.time_limit_minutes}
                onChange={(e) => setForm({ ...form, time_limit_minutes: Number(e.target.value) })}
              />
            </div>

            <div className="space-y-2">
              <Label>Passing Score (%)</Label>
              <Input
                type="number"
                value={form.passing_score}
                onChange={(e) => setForm({ ...form, passing_score: Number(e.target.value) })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Questions */}
      {questions.map((q, qIndex) => (
        <Card key={qIndex}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Question {qIndex + 1}</CardTitle>
              {questions.length > 1 && (
                <Button variant="ghost" size="sm" onClick={() => removeQuestion(qIndex)}>
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Question Text</Label>
              <Input
                placeholder="Enter your question"
                value={q.question_text}
                onChange={(e) => updateQuestion(qIndex, "question_text", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Options (select the correct answer)</Label>
              {q.options.map((option, oIndex) => (
                <div key={oIndex} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`correct_${qIndex}`}
                    checked={q.correct_answer === oIndex}
                    onChange={() => updateQuestion(qIndex, "correct_answer", oIndex)}
                    className="h-4 w-4"
                  />
                  <Input
                    placeholder={`Option ${oIndex + 1}`}
                    value={option}
                    onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                  />
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <Label>Explanation (shown after answer)</Label>
              <Input
                placeholder="Why is this the correct answer?"
                value={q.explanation}
                onChange={(e) => updateQuestion(qIndex, "explanation", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
      ))}

      <Button variant="outline" className="w-full" onClick={addQuestion}>
        <Plus className="h-4 w-4 mr-2" />
        Add Another Question
      </Button>

      <Button
        className="w-full"
        onClick={handleSubmit}
        disabled={loading || !form.title || questions.some(q => !q.question_text)}
      >
        {loading ? "Creating..." : "Create & Publish Quiz"}
      </Button>
    </div>
  )
}