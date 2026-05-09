"use client"

import { useState, useRef, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import type { AIChatMessage } from "@/lib/types"
import { Sparkles, Send, Loader2, User, Trash2 } from "lucide-react"

interface AIChatInterfaceProps {
  userId: string
  initialHistory: AIChatMessage[]
}

const suggestedQuestions = [
  "Explain the concept of recursion in programming",
  "What are the key differences between SQL and NoSQL databases?",
  "How does machine learning work at a high level?",
  "Help me understand the Pythagorean theorem",
]

export function AIChatInterface({ userId, initialHistory }: AIChatInterfaceProps) {
  const [messages, setMessages] = useState<AIChatMessage[]>(initialHistory)
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSubmit = async (message: string) => {
    if (!message.trim() || loading) return

    const userMessage = message.trim()
    setInput("")
    setLoading(true)

    // Add user message immediately
    const tempUserMessage: AIChatMessage = {
      id: `temp-${Date.now()}`,
      user_id: userId,
      message: userMessage,
      response: null,
      context: null,
      created_at: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, tempUserMessage])

    try {
      const response = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage, userId }),
      })

      const data = await response.json()

      if (data.success) {
        // Update with actual response
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === tempUserMessage.id
              ? { ...msg, id: data.id, response: data.response }
              : msg
          )
        )
      } else {
        // Handle error
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === tempUserMessage.id
              ? { ...msg, response: "Sorry, I encountered an error. Please try again." }
              : msg
          )
        )
      }
    } catch {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === tempUserMessage.id
            ? { ...msg, response: "Sorry, I encountered an error. Please try again." }
            : msg
        )
      )
    }

    setLoading(false)
  }

  const handleClearHistory = async () => {
    if (!confirm("Are you sure you want to clear your chat history?")) return

    const supabase = createClient()
    await supabase.from("ai_chat_history").delete().eq("user_id", userId)
    setMessages([])
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="border-b flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>AI Study Tutor</CardTitle>
              <CardDescription>Ask me anything about your studies</CardDescription>
            </div>
          </div>
          {messages.length > 0 && (
            <Button variant="ghost" size="sm" onClick={handleClearHistory}>
              <Trash2 className="h-4 w-4 mr-2" />
              Clear
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <Sparkles className="h-12 w-12 text-primary mb-4" />
              <h3 className="font-medium text-lg mb-2">How can I help you today?</h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-md">
                {"I'm your AI study assistant. Ask me questions about any subject and I'll help you understand better."}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 w-full max-w-xl">
                {suggestedQuestions.map((question, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    className="text-left h-auto py-3 px-4"
                    onClick={() => handleSubmit(question)}
                  >
                    <span className="line-clamp-2 text-sm">{question}</span>
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className="space-y-4">
                  {/* User message */}
                  <div className="flex justify-end">
                    <div className="flex items-start gap-2 max-w-[80%]">
                      <div className="p-3 rounded-lg bg-primary text-primary-foreground">
                        <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                      </div>
                      <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                        <User className="h-4 w-4" />
                      </div>
                    </div>
                  </div>

                  {/* AI response */}
                  {msg.response && (
                    <div className="flex justify-start">
                      <div className="flex items-start gap-2 max-w-[80%]">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Sparkles className="h-4 w-4 text-primary" />
                        </div>
                        <div className="p-3 rounded-lg bg-secondary">
                          <p className="text-sm whitespace-pre-wrap">{msg.response}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Loading state */}
                  {!msg.response && loading && msg.id.startsWith("temp-") && (
                    <div className="flex justify-start">
                      <div className="flex items-start gap-2">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Sparkles className="h-4 w-4 text-primary" />
                        </div>
                        <div className="p-3 rounded-lg bg-secondary">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Input */}
        <div className="p-4 border-t">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSubmit(input)
            }}
            className="flex gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              disabled={loading}
              className="flex-1"
            />
            <Button type="submit" disabled={loading || !input.trim()}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  )
}
