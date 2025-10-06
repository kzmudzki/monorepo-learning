# 🧶 Crochet Courses Platform - Boilerplate

A production-ready, full-stack boilerplate for selling online courses. Built with **Next.js**, **Payload CMS**, **Stripe**, and **Cloudflare Stream**.

---

## ✨ Features

### For Students

- 🎥 Watch course videos
- 💳 Purchase courses via Stripe
- 📱 Responsive design (mobile-friendly)
- 🔒 Secure video streaming with access control

### For Creators

- 📝 Create and manage courses via Payload CMS
- 🎬 Upload videos to Cloudflare Stream
- 💰 Receive payments via Stripe
- ✅ Course approval workflow (admin moderation)

### For Admins

- 👥 Manage users and roles
- ✅ Approve/reject courses
- 📊 View all purchases
- 🔐 Full access control

---

## 🏗️ Tech Stack

| Layer          | Technology               | Purpose                       |
| -------------- | ------------------------ | ----------------------------- |
| **Frontend**   | Next.js 14+ (App Router) | Public pages + API routes     |
| **CMS**        | Payload CMS              | Content management + Admin UI |
| **Database**   | PostgreSQL               | Data storage                  |
| **Payments**   | Stripe Checkout          | Payment processing            |
| **Videos**     | Cloudflare Stream        | Video hosting + streaming     |
| **Deployment** | Vercel + Railway         | Hosting                       |
| **Monorepo**   | Turborepo                | Workspace management          |

---

## 📁 Project Structure

```
crochet-courses-platform/
├── apps/
│   ├── web/                          # Next.js App
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── page.tsx          # Home page
│   │   │   │   ├── layout.tsx        # Root layout
│   │   │   │   └── api/              # API Routes
│   │   │   │       ├── payments/
│   │   │   │       │   ├── checkout/ # Stripe checkout
│   │   │   │       │   └── webhook/  # Stripe webhook
│   │   │   │       └── videos/
│   │   │   │           ├── upload-url/      # Get CF upload URL
│   │   │   │           └── [id]/stream/     # Get signed stream URL
│   │   │   └── lib/
│   │   │       ├── stripe.ts         # Stripe client
│   │   │       ├── cloudflare.ts     # Cloudflare helpers
│   │   │       └── payload.ts        # Payload API client
│   │   ├── package.json
│   │   └── next.config.js
│   │
│   └── cms/                          # Payload CMS
│       ├── src/
│       │   ├── collections/
│       │   │   ├── Users.ts          # User collection
│       │   │   ├── Courses.ts        # Course collection
│       │   │   ├── Videos.ts         # Video collection
│       │   │   ├── Purchases.ts      # Purchase collection
│       │   │   └── Media.ts          # Media/images
│       │   ├── payload.config.ts     # Payload config
│       │   └── server.ts             # Express server
│       └── package.json
│
├── packages/
│   └── shared/                       # Shared types
│       └── src/
│           └── types/
│               └── index.ts          # TypeScript types
│
├── package.json                      # Root package.json
├── turbo.json                        # Turborepo config
├── vercel.json                       # Vercel deployment
└── railway.toml                      # Railway deployment
```

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

```bash
# Copy example files
cp apps/web/env.example apps/web/.env.local
cp apps/cms/env.example apps/cms/.env

# Edit the files with your credentials
```

### 3. Start Development Servers

```bash
npm run dev
```

This starts:

- **Next.js** on `http://localhost:3000`
- **Payload CMS** on `http://localhost:3001`

### 4. Create Admin Account

1. Go to `http://localhost:3001/admin`
2. Create your admin account
3. Start managing courses!

📖 **Full setup guide:** See [SETUP.md](./SETUP.md)

---

## 🎯 What's Included

### ✅ Next.js API Routes

All fully functional and ready to use:

- **`/api/payments/checkout`** - Create Stripe checkout session
- **`/api/payments/webhook`** - Handle Stripe webhooks
- **`/api/videos/upload-url`** - Get Cloudflare upload URL
- **`/api/videos/[id]/stream`** - Get signed video stream URL (with access control)

### ✅ Payload CMS Collections

Pre-configured with access control:

- **Users** - User management with roles (user, creator, admin)
- **Courses** - Course content management
- **Videos** - Video metadata (Cloudflare IDs, order, etc.)
- **Purchases** - Purchase records (auto-created via webhook)
- **Media** - Image uploads (thumbnails, etc.)

### ✅ TypeScript Types

Shared types across frontend and backend:

- `User`, `Course`, `Video`, `Purchase`
- API request/response types
- Stripe and Cloudflare types

### ✅ Deployment Configs

Ready-to-deploy configurations:

- `vercel.json` - Deploy Next.js to Vercel
- `railway.toml` - Deploy Payload CMS to Railway

---

## 💰 Monthly Costs (Estimated)

For **~1,000 users**:

| Service                | Cost             | Notes                        |
| ---------------------- | ---------------- | ---------------------------- |
| Vercel (Next.js)       | $0-20            | Free tier usually sufficient |
| Railway (Payload + DB) | $20-50           | Includes PostgreSQL          |
| Cloudflare Stream      | $5-20            | $5/1000 minutes watched      |
| Stripe                 | 2.9% + $0.30/txn | Per transaction only         |
| **Total**              | **$25-90/mo**    | + transaction fees           |

---

## 🛠️ Development

### Run Specific App

```bash
# Next.js only
cd apps/web
npm run dev

# Payload CMS only
cd apps/cms
npm run dev
```

### Build for Production

```bash
# Build all apps
npm run build

# Build specific app
cd apps/web && npm run build
cd apps/cms && npm run build
```

### Linting

```bash
npm run lint
```

---

## 📚 Documentation

| Document                                                       | Description                               |
| -------------------------------------------------------------- | ----------------------------------------- |
| **[SETUP.md](./SETUP.md)**                                     | Complete setup guide with troubleshooting |
| **[TECH_STACK_PROPOSAL.md](./TECH_STACK_PROPOSAL.md)**         | Full architecture details and decisions   |
| **[PAYLOAD_CMS_INTEGRATION.md](./PAYLOAD_CMS_INTEGRATION.md)** | Payload CMS integration guide             |
| **[ARCHITECTURE_SUMMARY.md](./ARCHITECTURE_SUMMARY.md)**       | Quick architecture reference              |
| **[FAQ.md](./FAQ.md)**                                         | Common questions and answers              |

---

## 🔐 Security Features

- ✅ Signed video URLs (prevent unauthorized access)
- ✅ Stripe webhook signature verification
- ✅ Role-based access control (RBAC)
- ✅ Purchase verification before video streaming
- ✅ HTTP-only cookies (if you add auth)
- ✅ Environment variable protection

---

## 🎓 Use Cases

This boilerplate is perfect for:

- 🧶 Craft/hobby courses (crochet, knitting, sewing)
- 🎨 Art/design courses
- 💻 Programming tutorials
- 🎵 Music lessons
- 🏋️ Fitness programs
- 📚 Educational content
- 🍳 Cooking classes

**Any online course platform where you need:**

- Video content delivery
- Payment processing
- Creator/student roles
- Admin moderation

---

## 🚀 Deployment

### Deploy to Production

```bash
# Deploy Next.js to Vercel
vercel

# Deploy Payload CMS to Railway
railway up
```

📖 See [SETUP.md](./SETUP.md) for detailed deployment instructions.

---

## 🤝 Contributing

This is a boilerplate project. Feel free to:

1. Fork it
2. Customize for your needs
3. Build something awesome!

---

## 📝 License

MIT License - feel free to use for personal or commercial projects.

---

## 🆘 Support

- Check [SETUP.md](./SETUP.md) for troubleshooting
- Read [FAQ.md](./FAQ.md) for common questions
- Review the code - it's well-commented!

---

**Built with ❤️ for course creators**

Start building your course platform today! 🎉
