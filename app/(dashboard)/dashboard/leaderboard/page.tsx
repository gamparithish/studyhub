import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, Medal, Star, Zap, Flame } from "lucide-react"

export default async function LeaderboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: topUsers } = await supabase
    .from("profiles")
    .select("id, full_name, email, xp_points, streak_days, role")
    .order("xp_points", { ascending: false })
    .limit(10)

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="h-6 w-6 text-yellow-500" />
    if (index === 1) return <Medal className="h-6 w-6 text-gray-400" />
    if (index === 2) return <Medal className="h-6 w-6 text-amber-600" />
    return <span className="text-lg font-bold text-muted-foreground">#{index + 1}</span>
  }

  const getRankBg = (index: number) => {
    if (index === 0) return "border-yellow-500/50 bg-yellow-500/5"
    if (index === 1) return "border-gray-400/50 bg-gray-400/5"
    if (index === 2) return "border-amber-600/50 bg-amber-600/5"
    return ""
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
          <Trophy className="h-5 w-5 text-yellow-500" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Leaderboard</h1>
          <p className="text-muted-foreground">Top students ranked by XP points</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {topUsers?.slice(0, 3).map((u, index) => (
          <Card key={u.id} className={`text-center ${getRankBg(index)}`}>
            <CardContent className="pt-6 pb-4">
              <div className="flex justify-center mb-2">{getRankIcon(index)}</div>
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-primary">
                  {(u.full_name || u.email || "?")[0].toUpperCase()}
                </span>
              </div>
              <p className="font-semibold">{u.full_name || u.email}</p>
              <Badge variant="secondary" className="mt-1 capitalize">{u.role}</Badge>
              <div className="flex items-center justify-center gap-1 mt-3">
                <Zap className="h-4 w-4 text-yellow-500" />
                <span className="font-bold text-lg">{u.xp_points} XP</span>
              </div>
              <div className="flex items-center justify-center gap-1 mt-1 text-sm text-muted-foreground">
                <Flame className="h-3 w-3 text-orange-500" />
                <span>{u.streak_days} day streak</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5 text-yellow-500" />
            Full Rankings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {topUsers?.map((u, index) => (
              <div
                key={u.id}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  u.id === user?.id ? "bg-primary/10 border border-primary/20" : "bg-secondary/50"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-8 flex justify-center">{getRankIcon(index)}</div>
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="font-bold text-primary text-sm">
                      {(u.full_name || u.email || "?")[0].toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium">
                      {u.full_name || u.email}
                      {u.id === user?.id && <span className="ml-2 text-xs text-primary">(You)</span>}
                    </p>
                    <Badge variant="outline" className="text-xs capitalize">{u.role}</Badge>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Flame className="h-3 w-3 text-orange-500" />
                    <span>{u.streak_days}d</span>
                  </div>
                  <div className="flex items-center gap-1 font-bold">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    <span>{u.xp_points} XP</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}