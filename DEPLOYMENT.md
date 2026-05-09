# StudyHub - Deployment Guide

## Deploy to Vercel (Recommended for Professor Demo)

### Option 1: Deploy via Vercel CLI (Fastest)

```bash
# Install Vercel CLI if you haven't already
npm i -g vercel

# Navigate to project
cd /vercel/share/v0-project

# Deploy
vercel

# Follow prompts:
# - Select "Y" to link to existing project or create new
# - Select project scope
# - Keep default settings
```

Your app will be live at `https://[your-project].vercel.app`

### Option 2: Deploy via GitHub

```bash
# Initialize git if not already done
git init
git add .
git commit -m "Initial commit - StudyHub"

# Push to GitHub
git push -u origin main

# In Vercel dashboard:
# - Click "New Project"
# - Import from GitHub
# - Select repository
# - Deploy
```

### Option 3: Manual Deploy via Docker

```bash
# Create Dockerfile
cat > Dockerfile << 'EOF'
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
EOF

# Build Docker image
docker build -t studyhub .

# Run container
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_SUPABASE_URL=your_url \
  -e NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key \
  studyhub
```

## Environment Variables Setup

Add these to Vercel/hosting platform:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Get these from your Supabase project settings.

## Database Backup

To backup your Supabase database:

```bash
# Export from Supabase dashboard:
# 1. Go to Supabase Dashboard
# 2. Select your project
# 3. Go to Settings > Backups
# 4. Download backup
```

## Production Checklist

- [ ] Set up custom domain (optional)
- [ ] Enable HTTPS (automatic on Vercel)
- [ ] Configure environment variables
- [ ] Test all features in production
- [ ] Set up monitoring
- [ ] Enable email verification in Supabase
- [ ] Configure backup schedule
- [ ] Set up rate limiting (if needed)

## Going Live for Professor

Your current instance is already running at:
- **Local**: http://localhost:3000
- **To go live globally**: Deploy to Vercel (2-3 minutes)

Click the deploy button in your v0 project for instant deployment!

## Performance Tips

1. **Enable Supabase Caching**
   - For frequently accessed resources
   - Set cache-control headers on API routes

2. **Use CDN for Static Assets**
   - Vercel automatically serves via CDN
   - Images optimized with next/image

3. **Database Optimization**
   - Add indexes on frequently queried columns
   - Use RLS policies (already set up)
   - Monitor Supabase analytics

4. **Code Optimization**
   - Already using Next.js optimizations
   - React 19 with automatic batching
   - Turbopack for fast builds

## Monitoring

Monitor your app with:
- **Vercel Analytics**: Built-in
- **Supabase Dashboard**: Database performance
- **Browser DevTools**: Client-side performance

## Support

For issues during deployment:
1. Check Vercel logs: `vercel logs`
2. Check Supabase status page
3. Review environment variables
4. Clear cache and rebuild: `vercel rebuild`
