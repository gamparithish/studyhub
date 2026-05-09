# StudyHub — Interactive Collaborative Learning Platform

## Team Members
- Student 1: Chandrasekhar Sanapala
- Student 2: Rithish Gampa
- Student 3: Sai Charitha

---

## Project Overview
StudyHub is a full-stack web application that provides an interactive learning platform for university students. It includes course management, quizzes, AI-powered tutoring, study rooms, gamification, and role-based access control.

---

## Tech Stack

### Frontend
- Next.js 15 (React 19)
- TypeScript
- Tailwind CSS
- shadcn/ui

### Backend
- Next.js API Routes (REST API)
- Supabase (PostgreSQL)
- JWT Authentication via Supabase Auth

### Database
- PostgreSQL (via Supabase)
- 12 tables with Row Level Security (RLS)

### Third-Party API
- **Anthropic Claude API** — Powers the AI Study Tutor feature

---

## How to Run Locally

### Prerequisites
- Node.js v18+
- pnpm (`npm install -g pnpm`)
- Supabase account (free at supabase.com)
- Anthropic API key (free at console.anthropic.com)

### Step 1: Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/studyhub.git
cd studyhub
```

### Step 2: Install Dependencies
```bash
pnpm install
```

### Step 3: Set Up Environment Variables
Create a `.env.local` file in the root directory:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
ANTHROPIC_API_KEY=your_anthropic_api_key
```

### Step 4: Set Up the Database
1. Go to your Supabase project dashboard
2. Open the SQL Editor
3. Copy and paste the contents of `/database/schema.sql`
4. Click Run
5. Then run `/database/seed.sql` for sample data

### Step 5: Run the Development Server
```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## API Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/courses` | Get all published courses | No |
| POST | `/api/courses` | Create a new course | Admin/Tutor |
| GET | `/api/quizzes` | Get all published quizzes | No |
| POST | `/api/quizzes` | Create a new quiz | Admin/Tutor |
| POST | `/api/quizzes/submit` | Submit quiz answers | Student |
| GET | `/api/resources` | Get all resources | No |
| POST | `/api/resources` | Create a resource | Logged In |
| POST | `/api/resources/like` | Like a resource | Logged In |
| GET | `/api/study-rooms` | Get all study rooms | No |
| POST | `/api/study-rooms` | Create a study room | Logged In |
| POST | `/api/study-rooms/join` | Join a study room | Logged In |
| GET | `/api/achievements` | Get all achievements | Logged In |
| POST | `/api/ai-tutor` | Chat with AI tutor | Logged In |
| GET | `/api/profile` | Get user profile | Logged In |

### Sample API Request/Response

**POST /api/ai-tutor**
```json
Request:
{
  "message": "Explain recursion in programming",
  "userId": "user-uuid-here"
}

Response:
{
  "success": true,
  "response": "Recursion is when a function calls itself...",
  "id": "chat-uuid-here"
}
```

**POST /api/quizzes/submit**
```json
Request:
{
  "quizId": "quiz-uuid-here",
  "answers": [0, 1, 2, 1]
}

Response:
{
  "success": true,
  "score": 80,
  "totalPoints": 100,
  "passed": true
}
```

---

## Pages

| Page | Path | Access |
|------|------|--------|
| Landing Page | `/` | Public |
| Login | `/auth/login` | Public |
| Register | `/auth/sign-up` | Public |
| Dashboard | `/dashboard` | All Roles |
| Courses | `/courses` | All Roles |
| Resources | `/resources` | All Roles |
| Quizzes | `/quizzes` | All Roles |
| Study Rooms | `/study-rooms` | All Roles |
| AI Tutor | `/ai-tutor` | All Roles |
| Leaderboard | `/leaderboard` | All Roles |
| Achievements | `/achievements` | All Roles |
| Create Course | `/create-course` | Admin/Tutor |
| Create Quiz | `/create-quiz` | Admin/Tutor |
| Admin Panel | `/admin` | Admin Only |
| Profile | `/profile` | All Roles |

---

## Authentication & RBAC

StudyHub implements JWT-based authentication via Supabase Auth with 3 roles:

| Role | Permissions |
|------|------------|
| **Admin** | Full access — manage users, courses, quizzes, view analytics |
| **Tutor** | Create/publish courses and quizzes, manage resources |
| **Student** | Browse courses, take quizzes, join study rooms, use AI tutor |

---

## Database Schema

12 tables: `profiles`, `courses`, `resources`, `quizzes`, `quiz_questions`, `quiz_attempts`, `study_rooms`, `room_participants`, `achievements`, `user_achievements`, `resource_likes`, `ai_chat_history`

See `/database/schema.sql` for full schema.

---

## Third-Party API Integration

**Anthropic Claude API** is integrated as the AI Study Tutor:
- Endpoint: `/api/ai-tutor`
- Model: `claude-haiku-4-5-20251001`
- Feature: Students can ask any academic question and receive intelligent responses
- Chat history is saved to the database per user

---

## References
- Topping, K. J. (2005). Trends in Peer Learning. Educational Psychology, 25(6), 631-645.
- Deterding, S. (2012). Gamification: Designing for Motivation. Interactions, 19(4), 14-17.
- Next.js Documentation: https://nextjs.org/docs
- Supabase Documentation: https://supabase.com/docs
- Anthropic API Documentation: https://docs.anthropic.com
