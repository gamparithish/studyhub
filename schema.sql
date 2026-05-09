-- ============================================
-- StudyHub Database Schema
-- PostgreSQL via Supabase
-- ============================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================
-- TABLE 1: profiles
-- ============================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  avatar_url text,
  role text default 'student',
  bio text,
  skills text[],
  xp_points integer default 0,
  streak_days integer default 0,
  last_active timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================
-- TABLE 2: courses
-- ============================================
create table public.courses (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text,
  category text,
  difficulty text default 'beginner',
  thumbnail_url text,
  created_by uuid references public.profiles(id),
  is_published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================
-- TABLE 3: resources
-- ============================================
create table public.resources (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text,
  content text,
  resource_type text default 'note',
  course_id uuid references public.courses(id),
  created_by uuid references public.profiles(id),
  is_public boolean default true,
  views_count integer default 0,
  likes_count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================
-- TABLE 4: quizzes
-- ============================================
create table public.quizzes (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text,
  course_id uuid references public.courses(id),
  created_by uuid references public.profiles(id),
  time_limit_minutes integer default 30,
  passing_score integer default 70,
  difficulty text default 'beginner',
  is_published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================
-- TABLE 5: quiz_questions
-- ============================================
create table public.quiz_questions (
  id uuid default uuid_generate_v4() primary key,
  quiz_id uuid references public.quizzes(id) on delete cascade,
  question_text text not null,
  options text[],
  correct_answer integer,
  explanation text,
  points integer default 10,
  order_index integer default 0,
  created_at timestamptz default now()
);

-- ============================================
-- TABLE 6: quiz_attempts
-- ============================================
create table public.quiz_attempts (
  id uuid default uuid_generate_v4() primary key,
  quiz_id uuid references public.quizzes(id),
  user_id uuid references public.profiles(id),
  score integer default 0,
  total_points integer default 0,
  answers jsonb,
  completed_at timestamptz,
  time_taken_seconds integer,
  created_at timestamptz default now()
);

-- ============================================
-- TABLE 7: study_rooms
-- ============================================
create table public.study_rooms (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  description text,
  host_id uuid references public.profiles(id),
  is_active boolean default true,
  is_private boolean default false,
  max_participants integer default 10,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================
-- TABLE 8: room_participants
-- ============================================
create table public.room_participants (
  id uuid default uuid_generate_v4() primary key,
  room_id uuid references public.study_rooms(id) on delete cascade,
  user_id uuid references public.profiles(id),
  joined_at timestamptz default now(),
  left_at timestamptz
);

-- ============================================
-- TABLE 9: achievements
-- ============================================
create table public.achievements (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  description text,
  icon_url text,
  xp_reward integer default 0,
  criteria jsonb,
  created_at timestamptz default now()
);

-- ============================================
-- TABLE 10: user_achievements
-- ============================================
create table public.user_achievements (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id),
  achievement_id uuid references public.achievements(id),
  earned_at timestamptz default now()
);

-- ============================================
-- TABLE 11: resource_likes
-- ============================================
create table public.resource_likes (
  id uuid default uuid_generate_v4() primary key,
  resource_id uuid references public.resources(id) on delete cascade,
  user_id uuid references public.profiles(id),
  created_at timestamptz default now()
);

-- ============================================
-- TABLE 12: ai_chat_history
-- ============================================
create table public.ai_chat_history (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id),
  message text not null,
  response text,
  context jsonb,
  created_at timestamptz default now()
);

-- ============================================
-- TRIGGER: Auto-create profile on signup
-- ============================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.resources enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.study_rooms enable row level security;
alter table public.room_participants enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.resource_likes enable row level security;
alter table public.ai_chat_history enable row level security;

-- Profiles policies
create policy "Profiles viewable by everyone" on public.profiles for select using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Courses policies
create policy "Published courses viewable by everyone" on public.courses for select using (is_published = true);
create policy "Authenticated users can create courses" on public.courses for insert with check (auth.uid() = created_by);
create policy "Creators can update own courses" on public.courses for update using (auth.uid() = created_by);

-- Resources policies
create policy "Public resources viewable by everyone" on public.resources for select using (is_public = true);
create policy "Authenticated users can create resources" on public.resources for insert with check (auth.uid() = created_by);

-- Quizzes policies
create policy "Published quizzes viewable by everyone" on public.quizzes for select using (is_published = true);
create policy "Authenticated users can create quizzes" on public.quizzes for insert with check (auth.uid() = created_by);

-- Quiz questions policies
create policy "Quiz questions viewable by everyone" on public.quiz_questions for select using (true);
create policy "Authenticated users can create questions" on public.quiz_questions for insert with check (true);

-- Quiz attempts policies
create policy "Users can view own attempts" on public.quiz_attempts for select using (auth.uid() = user_id);
create policy "Users can create attempts" on public.quiz_attempts for insert with check (auth.uid() = user_id);

-- Study rooms policies
create policy "Study rooms viewable by everyone" on public.study_rooms for select using (true);
create policy "Authenticated users can create rooms" on public.study_rooms for insert with check (auth.uid() = host_id);

-- Room participants policies
create policy "Participants viewable by everyone" on public.room_participants for select using (true);
create policy "Users can join rooms" on public.room_participants for insert with check (auth.uid() = user_id);

-- Achievements policies
create policy "Achievements viewable by everyone" on public.achievements for select using (true);
create policy "User achievements viewable by everyone" on public.user_achievements for select using (true);
create policy "System can grant achievements" on public.user_achievements for insert with check (auth.uid() = user_id);

-- Resource likes policies
create policy "Likes viewable by everyone" on public.resource_likes for select using (true);
create policy "Users can like resources" on public.resource_likes for insert with check (auth.uid() = user_id);

-- AI chat policies
create policy "Users can view own chat history" on public.ai_chat_history for select using (auth.uid() = user_id);
create policy "Users can create chat messages" on public.ai_chat_history for insert with check (auth.uid() = user_id);
