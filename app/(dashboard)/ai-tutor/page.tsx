import { createClient } from "@/lib/supabase/server"
import { AIChatInterface } from "@/components/ai-tutor/chat-interface"

export default async function AITutorPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Get recent chat history
  const { data: chatHistory } = await supabase
    .from("ai_chat_history")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: true })
    .limit(50)

  return (
    <div className="h-[calc(100vh-8rem)]">
      <AIChatInterface userId={user!.id} initialHistory={chatHistory || []} />
    </div>
  )
}
