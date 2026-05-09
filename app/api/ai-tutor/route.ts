import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const { message, userId } = await request.json()

    if (!message || !userId) {
      return NextResponse.json({ success: false, error: "Missing message or userId" }, { status: 400 })
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user || user.id !== userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const apiKey = process.env.ANTHROPIC_API_KEY
    console.log("API KEY LENGTH:", apiKey?.length)
    console.log("API KEY START:", apiKey?.substring(0, 20))

    const claudeResponse = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey!,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 1000,
        system: "You are StudyHub AI, a helpful study assistant for university students.",
        messages: [{ role: "user", content: message }]
      })
    })

    console.log("Claude status:", claudeResponse.status)
    const claudeData = await claudeResponse.json()
    console.log("Claude data:", JSON.stringify(claudeData))

    const text = claudeData.content?.[0]?.text || "Could not process. Please try again."

    const { data, error } = await supabase
      .from("ai_chat_history")
      .insert({ user_id: userId, message: message, response: text, context: null })
      .select()
      .single()

    return NextResponse.json({ success: true, response: text, id: data?.id || null })

  } catch (error) {
    console.error("AI Tutor error:", error)
    return NextResponse.json({ success: false, error: "Failed to generate response" }, { status: 500 })
  }
}