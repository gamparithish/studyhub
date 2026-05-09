export type UserRole = "admin" | "tutor" | "student" | "guest"
export type ResourceType = "note" | "flashcard" | "video" | "document" | "quiz"
export type DifficultyLevel = "beginner" | "intermediate" | "advanced"

export interface Profile {
  id: string
  email: string | null
  full_name: string | null
  avatar_url: string | null
  role: UserRole
  bio: string | null
  skills: string[] | null
  xp_points: number
  streak_days: number
  last_active: string
  created_at: string
  updated_at: string
}

export interface Course {
  id: string
  title: string
  description: string | null
  category: string | null
  difficulty: DifficultyLevel
  thumbnail_url: string | null
  created_by: string | null
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface Resource {
  id: string
  title: string
  description: string | null
  content: string | null
  resource_type: ResourceType
  course_id: string | null
  created_by: string | null
  is_public: boolean
  views_count: number
  likes_count: number
  created_at: string
  updated_at: string
  courses?: Course
}

export interface Quiz {
  id: string
  title: string
  description: string | null
  course_id: string | null
  created_by: string | null
  time_limit_minutes: number
  passing_score: number
  difficulty: DifficultyLevel
  is_published: boolean
  created_at: string
  updated_at: string
  courses?: Course
  quiz_questions?: QuizQuestion[]
}

export interface QuizQuestion {
  id: string
  quiz_id: string
  question_text: string
  options: string[]
  correct_answer: number
  explanation: string | null
  points: number
  order_index: number
  created_at: string
}

export interface QuizAttempt {
  id: string
  quiz_id: string
  user_id: string
  score: number
  total_points: number
  answers: Record<string, number> | null
  completed_at: string | null
  time_taken_seconds: number | null
  created_at: string
  quizzes?: Quiz
}

export interface StudyRoom {
  id: string
  name: string
  description: string | null
  host_id: string | null
  is_active: boolean
  is_private: boolean
  max_participants: number
  created_at: string
  updated_at: string
  profiles?: Profile
  room_participants?: RoomParticipant[]
}

export interface RoomParticipant {
  id: string
  room_id: string
  user_id: string
  joined_at: string
  left_at: string | null
  profiles?: Profile
}

export interface Achievement {
  id: string
  name: string
  description: string | null
  icon_url: string | null
  xp_reward: number
  criteria: Record<string, unknown> | null
  created_at: string
}

export interface UserAchievement {
  id: string
  user_id: string
  achievement_id: string
  earned_at: string
  achievements?: Achievement
}

export interface AIChatMessage {
  id: string
  user_id: string
  message: string
  response: string | null
  context: Record<string, unknown> | null
  created_at: string
}
