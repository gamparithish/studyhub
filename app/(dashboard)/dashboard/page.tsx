import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  BookOpen,
  Brain,
  Users,
  Trophy,
  Flame,
  ArrowRight,
  Clock,
  Target,
} from "lucide-react"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user!.id)
    .single()

  const { data: courses } = await supabase
    .from("courses")
    .select("*")
    .eq("is_published", true)
    .limit(4)

  const { data: quizzes } = await supabase
    .from("quizzes")
    .select("*, courses(title)")
    .eq("is_published", true)
    .limit(4)

  const { data: recentAttempts } = await supabase
    .from("quiz_attempts")
    .select("*, quizzes(title)")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(5)

  const { data: studyRooms } = await supabase
    .from("study_rooms")
    .select("*, profiles(full_name)")
    .eq("is_active", true)
    .limit(3)

  const stats = [
    {
      label: "XP Points",
      value: profile?.xp_points || 0,
      icon: Trophy,
      color: "text-yellow-500",
    },
    {
      label: "Study Streak",
      value: `${profile?.streak_days || 0} days`,
      icon: Flame,
      color: "text-orange-500",
    },
    {
      label: "Quizzes Taken",
      value: recentAttempts?.length || 0,
      icon: Brain,
      color: "text-primary",
    },
    {
      label: "Active Rooms",
      value: studyRooms?.length || 0,
      icon: Users,
      color: "text-green-500",
    },
  ]

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Welcome back, {profile?.full_name?.split(" ")[0] || "Learner"}!
          </h1>
          <p className="text-muted-foreground mt-1">
            {"Ready to continue your learning journey? Here's what's happening."}
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild>
            <Link href="/quizzes">
              <Brain className="mr-2 h-4 w-4" />
              Take a Quiz
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/ai-tutor">
              Ask AI Tutor
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg bg-secondary ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Quiz Attempts</CardTitle>
              <CardDescription>Your latest quiz performances</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/quizzes">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentAttempts && recentAttempts.length > 0 ? (
              <div className="space-y-4">
                {recentAttempts.map((attempt) => {
                  const percentage = attempt.total_points > 0
                    ? Math.round((attempt.score / attempt.total_points) * 100)
                    : 0
                  return (
                    <div key={attempt.id} className="flex items-center gap-4">
                      <div className="flex-1">
                        <p className="font-medium">{attempt.quizzes?.title || "Quiz"}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {new Date(attempt.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="w-24">
                        <Progress value={percentage} className="h-2" />
                      </div>
                      <div className="w-16 text-right">
                        <span className="font-medium">{percentage}%</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No quiz attempts yet</p>
                <Button variant="link" asChild className="mt-2">
                  <Link href="/quizzes">Take your first quiz</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Jump right into learning</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/courses">
                <BookOpen className="mr-2 h-4 w-4" />
                Browse Courses
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/resources">
                <Target className="mr-2 h-4 w-4" />
                Study Resources
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/study-rooms">
                <Users className="mr-2 h-4 w-4" />
                Join Study Room
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/achievements">
                <Trophy className="mr-2 h-4 w-4" />
                View Achievements
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Courses & Study Rooms */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Featured Courses */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Featured Courses</CardTitle>
              <CardDescription>Continue learning or start something new</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/courses">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {courses?.map((course) => (
                <Link
                  key={course.id}
                  href={`/courses/${course.id}`}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-secondary transition-colors"
                >
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <BookOpen className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{course.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {course.category} • {course.difficulty}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Active Study Rooms */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Active Study Rooms</CardTitle>
              <CardDescription>Join a room and study together</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/study-rooms">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {studyRooms?.map((room) => (
                <Link
                  key={room.id}
                  href={`/study-rooms/${room.id}`}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-secondary transition-colors"
                >
                  <div className="h-12 w-12 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <Users className="h-6 w-6 text-green-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{room.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Hosted by {room.profiles?.full_name || "Anonymous"}
                    </p>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {room.max_participants} max
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
