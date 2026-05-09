# Running StudyHub Locally on Your System

## Prerequisites

Before starting, ensure you have these installed on your local machine:

### Required Software
1. **Node.js** (v18.17 or higher)
   - Download from: https://nodejs.org/
   - Verify: `node --version`

2. **pnpm** (Package Manager)
   - Install: `npm install -g pnpm`
   - Verify: `pnpm --version`

3. **Git** (for version control)
   - Download from: https://git-scm.com/
   - Verify: `git --version`

4. **A Code Editor** (recommended)
   - VS Code: https://code.visualstudio.com/
   - Or any editor you prefer

---

## Step-by-Step Setup Guide

### Step 1: Download the Project

**Option A: Download as ZIP**
1. Download the project files as ZIP from v0
2. Extract the ZIP file to your desired location
3. Open terminal in the extracted folder

**Option B: Using Git (if you have it)**
```bash
git clone <repository-url>
cd studyhub
```

### Step 2: Install Dependencies

Open terminal in the project folder and run:

```bash
pnpm install
```

This will install all required packages. It may take 2-5 minutes.

**What it does:**
- Installs Next.js
- Installs React and dependencies
- Installs Supabase client
- Installs UI components and styling

---

### Step 3: Set Up Environment Variables

The project needs environment variables to connect to Supabase.

#### Create `.env.local` file:

1. In the project root folder, create a file named `.env.local`
2. Add the following variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

#### Where to get these values:

1. Go to your Supabase project dashboard
2. Click **Settings** in the left sidebar
3. Click **API** in the menu
4. Copy the values:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon/public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

#### Your `.env.local` should look like:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

⚠️ **Important:** Never commit `.env.local` to Git - it contains secrets!

---

### Step 4: Start the Development Server

In your terminal (in the project folder), run:

```bash
pnpm dev
```

Output should look like:
```
  ▲ Next.js 15.0.0
  - Local:        http://localhost:3000
  - Environments: .env.local
✓ Ready in 2.1s
```

---

### Step 5: Open in Browser

Open your web browser and go to:

```
http://localhost:3000
```

You should see the StudyHub landing page! 🎉

---

## Testing the Application

### Create a Test Account

1. Click **Sign Up** on the landing page
2. Enter:
   - Email: `test@example.com`
   - Password: `TestPassword123!`
   - Full Name: `Test User`
3. Click **Create Account**
4. Check your email for verification link (Supabase sends it)
5. Click the verification link
6. You're logged in! ✅

### Explore Features

1. **Dashboard** - View your stats and progress
2. **Courses** - Browse available courses
3. **Resources** - View study materials
4. **Quizzes** - Take interactive quizzes
5. **Study Rooms** - Join or create study sessions
6. **AI Tutor** - Chat with the AI assistant
7. **Profile** - View your achievements

---

## Stopping the Server

To stop the development server:

1. In your terminal, press: **`Ctrl + C`** (Windows/Linux) or **`Cmd + C`** (Mac)

---

## Troubleshooting

### Issue: "Port 3000 is already in use"

**Solution 1:** Kill the process using port 3000
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :3000
kill -9 <PID>
```

**Solution 2:** Use a different port
```bash
pnpm dev -p 3001
```

---

### Issue: "Cannot find module 'next'"

**Solution:** Reinstall dependencies
```bash
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

---

### Issue: Environment variables not loading

**Solution:** 
1. Make sure `.env.local` file is in the project root
2. Restart the dev server: `Ctrl + C` then `pnpm dev`
3. Make sure there are no spaces around `=` in `.env.local`

---

### Issue: "Failed to connect to Supabase"

**Solution:**
1. Check your Supabase credentials in `.env.local`
2. Verify Supabase project is active
3. Check internet connection
4. Try again with fresh credentials from Supabase dashboard

---

### Issue: Database tables missing

**Solution:**
The database schema should already exist. If it doesn't:
1. Go to Supabase dashboard
2. Go to SQL Editor
3. Run the SQL files in the `database/` folder (if available)
4. Or follow instructions in DATABASE_SETUP.md

---

## Project Structure

```
studyhub/
├── app/                    # Next.js app directory
│   ├── auth/              # Authentication pages
│   ├── (dashboard)/       # Protected dashboard pages
│   ├── api/               # Backend API routes
│   └── page.tsx           # Landing page
├── components/            # React components
├── lib/                   # Utilities and helpers
│   ├── supabase/         # Supabase client setup
│   └── types.ts          # TypeScript types
├── public/               # Static files
├── .env.local            # Environment variables (create this)
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript config
└── README.md             # Full documentation
```

---

## Useful Commands

```bash
# Start development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Run linting
pnpm lint

# Format code
pnpm format

# Install a new package
pnpm add <package-name>

# Remove a package
pnpm remove <package-name>
```

---

## Deployment (Next Steps)

When you're ready to go live, see **DEPLOYMENT.md** for instructions on:
- Deploying to Vercel (recommended - 5 minutes)
- Deploying to other platforms
- Setting up custom domains
- Environment variables for production

---

## Getting Help

If you run into issues:

1. **Check the documentation files:**
   - README.md - Full documentation
   - QUICK_START.md - Feature overview
   - PROJECT_SUMMARY.md - What's included

2. **Check console errors:**
   - Open browser Developer Tools: `F12` or `Cmd + Option + I`
   - Check the Console tab for errors
   - Check the Network tab for failed requests

3. **Check the terminal:**
   - Look for error messages in the terminal where you ran `pnpm dev`
   - Red text usually indicates errors

4. **Restart everything:**
   - Stop the server: `Ctrl + C`
   - Clear cache: `rm -rf .next`
   - Restart: `pnpm dev`

---

## Quick Checklist

Before showing your professor:

- [ ] Node.js and pnpm installed
- [ ] Project downloaded and extracted
- [ ] Dependencies installed (`pnpm install`)
- [ ] `.env.local` created with Supabase keys
- [ ] Dev server running (`pnpm dev`)
- [ ] Can access http://localhost:3000
- [ ] Can sign up and log in
- [ ] Can view courses and resources
- [ ] Can take a quiz
- [ ] All features working

---

## Summary

```bash
# One-time setup (2-3 minutes)
pnpm install

# Create .env.local with Supabase keys

# Run the app (every time)
pnpm dev

# Then open:
http://localhost:3000
```

That's it! Your StudyHub is running locally! 🚀

---

## Next Steps

1. Explore all the features
2. Test the functionality
3. Prepare your demo for the professor
4. When ready, deploy to Vercel (see DEPLOYMENT.md)

Good luck! 🎓
