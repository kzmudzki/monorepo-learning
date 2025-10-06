# 🎯 Getting Started - Quick 5-Minute Setup

The fastest way to get the boilerplate running!

---

## ⚡ Quick Start (5 minutes)

### 1. Install Everything

```bash
npm install
```

This installs dependencies for all apps in the monorepo.

### 2. Set Up PostgreSQL

**Option A: Use Railway (Easiest)**

1. Go to [railway.app](https://railway.app)
2. Sign up (free)
3. New Project → Add PostgreSQL
4. Copy the "PostgreSQL Connection URL"

**Option B: Local PostgreSQL**

```bash
# If you have PostgreSQL installed locally
psql -U postgres
CREATE DATABASE crochet_courses;
\q
```

### 3. Create Environment Files

```bash
# Copy env examples
cp apps/web/env.example apps/web/.env.local
cp apps/cms/env.example apps/cms/.env
```

### 4. Edit Payload CMS Environment

Edit `apps/cms/.env`:

```env
# Paste your Railway connection string OR use local
DATABASE_URI=postgresql://postgres:password@localhost:5432/crochet_courses

# Generate a random secret (or use this for testing)
PAYLOAD_SECRET=my-super-secret-jwt-key-change-in-production

PAYLOAD_PORT=3001
PAYLOAD_URL=http://localhost:3001
CORS_ORIGIN=http://localhost:3000
```

### 5. Edit Next.js Environment (Optional for now)

Edit `apps/web/.env.local`:

```env
# Payload CMS URL
NEXT_PUBLIC_PAYLOAD_URL=http://localhost:3001

# Leave these empty for now (add later when you need payments/videos)
PAYLOAD_API_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_API_TOKEN=
CLOUDFLARE_STREAM_SIGNING_KEY=
CLOUDFLARE_CUSTOMER_CODE=

NEXT_PUBLIC_URL=http://localhost:3000
```

### 6. Start Development Servers

```bash
npm run dev
```

Wait 10-15 seconds for both apps to start.

### 7. Create Admin Account

1. Open `http://localhost:3001/admin`
2. You'll see a "Create First User" form
3. Fill in:
   - Email: `admin@example.com`
   - Password: `password` (change in production!)
   - Name: `Admin`
4. Click "Create"

**🎉 You're done!**

---

## 🎮 What to Do Next

### Explore Payload CMS Admin

Go to `http://localhost:3001/admin` and:

1. **Create a Course**
   - Click "Courses" in sidebar
   - Click "Create New"
   - Fill in title, slug, price, description
   - Save as Draft

2. **Manage Users**
   - Click "Users"
   - See your admin account
   - Can change roles here

3. **Explore Collections**
   - Check out Videos, Purchases, Media

### Check the Next.js Frontend

Go to `http://localhost:3000`:
- You'll see the homepage
- API routes are available at `/api/*`

---

## 🔧 Testing API Endpoints (Without Stripe/Cloudflare)

### Test Payload CMS API

```bash
# Get all courses
curl http://localhost:3001/api/courses

# Get all users
curl http://localhost:3001/api/users
```

---

## 🚀 Add Payments & Videos Later

When you're ready to add Stripe and Cloudflare:

1. **Get Stripe Keys**
   - Sign up at [stripe.com](https://stripe.com)
   - Get test keys from dashboard
   - Add to `apps/web/.env.local`

2. **Get Cloudflare Stream**
   - Sign up at [cloudflare.com](https://cloudflare.com)
   - Enable Stream
   - Get credentials from dashboard
   - Add to `apps/web/.env.local`

3. **Generate Payload API Key**
   - In Payload admin, go to Settings
   - Generate API key
   - Add to `apps/web/.env.local`

📖 See [SETUP.md](./SETUP.md) for detailed instructions.

---

## ❓ Troubleshooting

### "Port already in use"

```bash
# Kill the process (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or change the port in package.json
```

### "Cannot connect to database"

- Check `DATABASE_URI` is correct
- If using Railway, make sure you copied the full connection string
- If local, ensure PostgreSQL is running

### Payload admin not loading

- Wait 15-20 seconds after running `npm run dev`
- Check terminal for errors
- Make sure port 3001 is not in use

---

## 📁 Key Files to Know

| File | Purpose |
|------|---------|
| `apps/web/src/app/page.tsx` | Homepage |
| `apps/web/src/app/api/` | All API routes |
| `apps/cms/src/collections/` | Payload collections |
| `apps/cms/src/payload.config.ts` | Payload configuration |
| `packages/shared/src/types/` | Shared TypeScript types |

---

## 🎓 Learn More

- [SETUP.md](./SETUP.md) - Complete setup with Stripe/Cloudflare
- [PROJECT_README.md](./PROJECT_README.md) - Full project overview
- [TECH_STACK_PROPOSAL.md](./TECH_STACK_PROPOSAL.md) - Architecture details

---

**Happy coding! 🎉**

Got it working? Start building your course platform! 🚀

