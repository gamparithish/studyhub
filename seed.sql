-- ============================================
-- StudyHub Seed Data
-- Run this AFTER schema.sql
-- ============================================

-- ============================================
-- SEED: achievements (10 records)
-- ============================================
insert into public.achievements (name, description, xp_reward) values
('First Login', 'Welcome to StudyHub! You have taken your first step.', 10),
('Quiz Master', 'Complete your first quiz successfully.', 50),
('Study Streak', 'Study 7 days in a row without missing a day.', 100),
('Top Student', 'Score 100% on any quiz.', 75),
('Collaborator', 'Join your first study room.', 25),
('Resource Creator', 'Share your first resource with the community.', 30),
('Course Explorer', 'Browse all available courses on the platform.', 20),
('AI Learner', 'Have your first conversation with the AI tutor.', 15),
('Team Player', 'Participate in 5 different study rooms.', 60),
('Knowledge Sharer', 'Have your resource liked by 10 other students.', 80);

-- ============================================
-- SEED: courses (10 records)
-- ============================================
insert into public.courses (title, description, category, difficulty, is_published) values
('Introduction to Python', 'Learn Python programming from scratch. Covers variables, loops, functions, and OOP.', 'Programming', 'beginner', true),
('Web Development Basics', 'HTML, CSS and JavaScript fundamentals for building modern websites.', 'Web Development', 'beginner', true),
('Data Structures & Algorithms', 'Arrays, linked lists, trees, graphs, sorting and searching algorithms.', 'Computer Science', 'intermediate', true),
('Database Design & SQL', 'Learn relational database design, normalization, and SQL query writing.', 'Database', 'intermediate', true),
('Machine Learning 101', 'Introduction to ML concepts including supervised and unsupervised learning.', 'AI/ML', 'advanced', true),
('React.js Fundamentals', 'Build modern user interfaces with React, hooks, and state management.', 'Web Development', 'intermediate', true),
('Computer Networks', 'OSI model, TCP/IP, HTTP protocols, and network security fundamentals.', 'Networking', 'intermediate', true),
('Operating Systems', 'Process management, memory allocation, file systems, and concurrency.', 'Computer Science', 'advanced', true),
('Calculus for Engineers', 'Differential and integral calculus with engineering applications.', 'Mathematics', 'intermediate', true),
('Digital Marketing', 'SEO, social media marketing, content strategy, and analytics.', 'Business', 'beginner', true);

-- ============================================
-- SEED: study_rooms (10 records)
-- ============================================
insert into public.study_rooms (name, description, is_active, is_private, max_participants) values
('Python Study Group', 'Weekly Python coding practice and problem solving session.', true, false, 10),
('Web Dev Workshop', 'Collaborative web development learning and project building.', true, false, 8),
('Algorithm Crack', 'Daily algorithm challenges and interview prep.', true, false, 15),
('Database Masters', 'SQL practice and database design discussions.', true, false, 10),
('ML Research Group', 'Machine learning paper reviews and implementation.', true, false, 12),
('React Builders', 'Building React projects together and sharing best practices.', true, false, 8),
('Exam Prep Room', 'General exam preparation and past paper discussions.', true, false, 20),
('Math Help Desk', 'Calculus and mathematics help and tutoring.', true, false, 10),
('Project Collaboration', 'Team up for university project work and peer review.', true, false, 6),
('General Study Hall', 'Open study room for all subjects and discussions.', true, false, 30);
