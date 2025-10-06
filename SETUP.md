# 🚀 Setup Guide - Crochet Courses Platform

This guide will help you set up and run the boilerplate locally.

---

## 📋 Prerequisites

Before you begin, ensure you have:

- **Node.js 18+** installed
- **PostgreSQL** database (local or cloud)
- **npm** or **yarn** package manager
- **Stripe account** (for payments)
- **Cloudflare account** (for video streaming)

---

## 🏗️ Project Structure

```
crochet-courses-platform/
├── apps/
│   ├── web/              # Next.js frontend + API routes
│   └── cms/              # Payload CMS
├── packages/
│   └── shared/           # Shared TypeScript types
├── package.json          # Root package.json with workspaces
└── turbo.json            # Turborepo configuration
```

---

## 📦 Installation

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <your-repo-url>
cd crochet-courses-platform

# Install all dependencies (root + all apps)
npm install
```

This will install dependencies for:
- Root monorepo
- `apps/web` (Next.js)
- `apps/cms` (Payload CMS)
- `packages/shared` (Shared types)

---

### 2. Set Up Environment Variables

#### For Next.js App (`apps/web/.env.local`)

Create `apps/web/.env.local` from the example:

```bash
cd apps/web
cp env.example .env.local
```

Edit `.env.local`:

```env
# Payload CMS
NEXT_PUBLIC_PAYLOAD_URL=http://localhost:3001
PAYLOAD_API_KEY=your-payload-api-key

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Cloudflare Stream
CLOUDFLARE_ACCOUNT_ID=your-account-id
CLOUDFLARE_API_TOKEN=your-api-token
CLOUDFLARE_STREAM_SIGNING_KEY=your-signing-key
CLOUDFLARE_CUSTOMER_CODE=your-customer-code

# App URL
NEXT_PUBLIC_URL=http://localhost:3000
```

#### For Payload CMS (`apps/cms/.env`)

Create `apps/cms/.env` from the example:

```bash
cd apps/cms
cp env.example .env
```

Edit `.env`:

```env
# Database (PostgreSQL)
DATABASE_URI=postgresql://postgres:password@localhost:5432/crochet_courses

# Payload
PAYLOAD_SECRET=your-super-secret-key-change-this-to-something-random
PAYLOAD_PORT=3001
PAYLOAD_URL=http://localhost:3001

# CORS (for Next.js frontend)
CORS_ORIGIN=http://localhost:3000
```

---

### 3. Set Up PostgreSQL Database

#### Option A: Local PostgreSQL

```bash
# Create database
psql -U postgres
CREATE DATABASE crochet_courses;
\q
```

#### Option B: Railway (Cloud)

1. Go to [railway.app](https://railway.app)
2. Create new project → Add PostgreSQL
3. Copy connection string
4. Paste into `DATABASE_URI` in `apps/cms/.env`

#### Option C: Supabase (Cloud)

1. Go to [supabase.com](https://supabase.com)
2. Create new project
3. Get connection string from Settings → Database
4. Paste into `DATABASE_URI`

---

## 🎬 Running the Project

### Development Mode

You have two options:

#### Option 1: Run All Apps Together (Recommended)

```bash
# From root directory
npm run dev
```

This starts:
- Next.js on `http://localhost:3000`
- Payload CMS on `http://localhost:3001`

#### Option 2: Run Apps Separately

```bash
# Terminal 1 - Next.js
cd apps/web
npm run dev

# Terminal 2 - Payload CMS
cd apps/cms
npm run dev
```

---

## 🎨 Accessing the Apps

### Next.js Frontend
- URL: **http://localhost:3000**
- This is your public-facing app

### Payload CMS Admin Panel
- URL: **http://localhost:3001/admin**
- First time: Create your admin account
- Use this to manage courses, users, and content

---

## 🔑 Getting API Keys

### Stripe

1. Go to [stripe.com/dashboard](https://dashboard.stripe.com)
2. Get your **Publishable Key** and **Secret Key** from API keys section
3. For webhook secret:
   ```bash
   # Install Stripe CLI
   stripe listen --forward-to localhost:3000/api/payments/webhook
   # Copy the webhook signing secret (whsec_...)
   ```

### Cloudflare Stream

1. Go to [dash.cloudflare.com](https://dash.cloudflare.com)
2. Navigate to Stream
3. Get:
   - **Account ID** from URL
   - **API Token** from API Tokens
   - **Customer Code** from Stream settings
   - **Signing Key** (generate in Stream settings)

---

## 📚 Next Steps

### 1. Create Your First Admin User

1. Go to `http://localhost:3001/admin`
2. Fill in the registration form
3. Your first user will be an admin by default

### 2. Update User Role to Creator

1. Log in to Payload CMS admin
2. Go to Users collection
3. Find your user
4. Change role to **Creator**
5. Save

### 3. Create Your First Course

1. In Payload admin, go to **Courses**
2. Click **Create New**
3. Fill in:
   - Title
   - Slug (URL-friendly, e.g., "beginner-crochet")
   - Description
   - Price
   - Upload thumbnail (optional)
   - Set status to **Draft**
4. Save

### 4. Upload a Video

#### Step 1: Get Upload URL
```bash
curl -X POST http://localhost:3000/api/videos/upload-url \
  -H "Content-Type: application/json" \
  -d '{"maxDurationSeconds": 3600}'
```

Response:
```json
{
  "uploadUrl": "https://upload.cloudflarestream.com/...",
  "videoId": "abc123..."
}
```

#### Step 2: Upload Video to Cloudflare
```bash
curl -X POST "<uploadUrl>" \
  -F file=@/path/to/video.mp4
```

#### Step 3: Add Video to Payload
1. Go to Payload admin → **Videos**
2. Create new video
3. Paste the `videoId` into **Cloudflare Video ID** field
4. Set title, order, etc.

#### Step 4: Link Video to Course
1. Go to your course
2. In the **Videos** array, add the video you just created
3. Save

### 5. Test the Payment Flow

1. Make sure Stripe webhook is listening:
   ```bash
   stripe listen --forward-to localhost:3000/api/payments/webhook
   ```

2. Call the checkout API:
   ```bash
   curl -X POST http://localhost:3000/api/payments/checkout \
     -H "Content-Type: application/json" \
     -d '{"courseId": "your-course-id"}'
   ```

3. You'll get a Stripe checkout URL - open it in browser
4. Use test card: `4242 4242 4242 4242`
5. After payment, check Payload admin → **Purchases**

---

## 🧪 Testing API Endpoints

### Payment Checkout
```bash
curl -X POST http://localhost:3000/api/payments/checkout \
  -H "Content-Type: application/json" \
  -d '{"courseId": "123"}'
```

### Get Video Upload URL
```bash
curl -X POST http://localhost:3000/api/videos/upload-url \
  -H "Content-Type: application/json" \
  -d '{"maxDurationSeconds": 3600}'
```

### Get Video Stream URL
```bash
curl http://localhost:3000/api/videos/video-id-123/stream
```

---

## 🚀 Deployment

### Deploy Next.js to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

### Deploy Payload CMS to Railway

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Deploy
railway up

# Add PostgreSQL
railway add postgresql

# Set environment variables in Railway dashboard
```

---

## 🔧 Troubleshooting

### Port Already in Use

If you see "Port 3000 already in use":

```bash
# Kill process on port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Kill process on port 3000 (Mac/Linux)
lsof -ti:3000 | xargs kill -9
```

### Database Connection Error

- Check `DATABASE_URI` is correct
- Ensure PostgreSQL is running
- Try connecting with psql to verify credentials

### Stripe Webhook Not Working

- Make sure Stripe CLI is running: `stripe listen --forward-to localhost:3000/api/payments/webhook`
- Check `STRIPE_WEBHOOK_SECRET` matches the CLI output

### Cloudflare Videos Not Playing

- Verify all Cloudflare env variables are set
- Check signing key is correct
- Ensure video has finished processing in Cloudflare dashboard

---

## 📖 Documentation

- [TECH_STACK_PROPOSAL.md](./TECH_STACK_PROPOSAL.md) - Full architecture details
- [PAYLOAD_CMS_INTEGRATION.md](./PAYLOAD_CMS_INTEGRATION.md) - Payload CMS integration guide
- [ARCHITECTURE_SUMMARY.md](./ARCHITECTURE_SUMMARY.md) - Quick architecture overview
- [FAQ.md](./FAQ.md) - Frequently asked questions

---

## 🆘 Need Help?

1. Check the [FAQ](./FAQ.md)
2. Review API route files in `apps/web/src/app/api/`
3. Check Payload collections in `apps/cms/src/collections/`
4. Look at shared types in `packages/shared/src/types/`

---

**Happy coding! 🎉**

