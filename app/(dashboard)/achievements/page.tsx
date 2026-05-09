import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, Lock, Star, Zap, Target, Users, BookOpen, Flame } from "lucide-react"
import { cn } from "@/lib/utils"

const achievementIcons: Record<string, React.ElementType> = {
  "First Steps": Star,
  "Quiz Master": Trophy,
  "Perfect Score": Target,
  "Study Streak": Flame,
  "Knowledge Seeker": BookOpen,
  "Contributor": BookOpen,
  "Room Host": Users,
  "Social Learner": Users,
}

export default async function AchievementsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: achievements } = await supabase
    .from("achievements")
    .select("*")
    .order("xp_reward", { ascending: true })

  const { data: userAchievements } = await supabase
    .from("user_achievements")
    .select("achievement_id, earned_at")
    .eq("user_id", user!.id)

  const earnedIds = new Set(userAchievements?.map((ua) => ua.achievement_id) || [])
  const earnedMap = new Map(
    userAchievements?.map((ua) => [ua.achievement_id, ua.earned_at]) || []
  )

  const totalXP = achievements
    ?.filter((a) => earnedIds.has(a.id))
    .reduce((sum, a) => sum + a.xp_reward, 0) || 0

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Achievements</h1>
          <p className="text-muted-foreground mt-1">
            Track your progress and unlock badges
          </p>
        </div>
        <Card className="w-fit">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="h-12 w-12 rounded-lg bg-yellow-500/10 flex items-center justify-center">
              <Trophy className="h-6 w-6 text-yellow-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{earnedIds.size}/{achievements?.length || 0}</p>
              <p className="text-sm text-muted-foreground">
                Achievements Earned (+{totalXP} XP)
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {achievements?.map((achievement) => {
          const isEarned = earnedIds.has(achievement.id)
          const earnedAt = earnedMap.get(achievement.id)
          const Icon = achievementIcons[achievement.name] || Star

          return (
            <Card
              key={achievement.id}
              className={cn(
                "relative overflow-hidden transition-all",
                isEarned ? "border-yellow-500/50 bg-yellow-500/5" : "opacity-75"
              )}
            >
              {isEarned && (
                <div className="absolute top-2 right-2">
                  <Badge className="bg-yellow-500 text-yellow-950">Earned</Badge>
                </div>
              )}
              <CardHeader>
                <div className={cn(
                  "h-14 w-14 rounded-xl flex items-center justify-center",
                  isEarned ? "bg-yellow-500/20" : "bg-secondary"
                )}>
                  {isEarned ? (
                    <Icon className="h-7 w-7 text-yellow-500" />
                  ) : (
                    <Lock className="h-7 w-7 text-muted-foreground" />
                  )}
                </div>
                <CardTitle className="mt-4">{achievement.name}</CardTitle>
                <CardDescription>{achievement.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-sm">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    <span className="font-medium">+{achievement.xp_reward} XP</span>
                  </div>
                  {isEarned && earnedAt && (
                    <p className="text-xs text-muted-foreground">
                      {new Date(earnedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
