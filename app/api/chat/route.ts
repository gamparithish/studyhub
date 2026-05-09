import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const { message, userId } = await request.json()

    if (!message || !userId) {
      return NextResponse.json(
        { success: false, error: "Missing message or userId" },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    console.log("API KEY LENGTH:", process.env.ANTHROPIC_API_KEY?.length)
    const { data: { user } } = await supabase.auth.getUser()

    if (!user || user.id !== userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const claudeResponse = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY!,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 1000,
        system: "You are StudyHub AI, a helpful and encouraging study assistant. Help students understand complex concepts in simple terms. Always be patient, supportive, and educational.",
        messages: [{ role: "user", content: message }]
      })
    })

    const claudeData = await claudeResponse.json()
    const text = claudeData.content?.[0]?.text || "I could not process that. Please try again."

    const { data, error } = await supabase
      .from("ai_chat_history")
      .insert({
        user_id: userId,
        message: message,
        response: text,
        context: null,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ success: true, response: text, id: null })
    }

    return NextResponse.json({ success: true, response: text, id: data.id })

  } catch (error) {
    console.error("AI Tutor error:", error)
    return NextResponse.json(
      { success: false, error: "Failed to generate response" },
      { status: 500 }
    )
  }
}