# Architecture Summary – Simplified Stack

## 🎉 The Simplified Approach

You're absolutely right - **NestJS is overkill** for this project! We're using **Next.js API Routes** for the custom API instead of a separate backend server.

---

## 🏗️ Final Architecture

```
┌─────────────────────────────────────────────┐
│           Next.js Application               │
│                                             │
│  📱 Frontend Pages                          │
│     • Course browsing                       │
│     • Video player                          │
│     • Checkout flow                         │
│                                             │
│  🔌 API Routes (app/api/)                   │
│     • /payments/checkout                    │
│     • /payments/webhook                     │
│     • /videos/upload-url                    │
│     • /videos/[id]/stream                   │
│                                             │
└──────────────┬──────────────────────────────┘
               │
      ┌────────┴────────┬───────────┐
      │                 │           │
      ▼                 ▼           ▼
┌──────────┐      ┌─────────┐  ┌──────────┐
│ Payload  │      │ Stripe  │  │Cloudflare│
│   CMS    │      │Payments │  │  Stream  │
│          │      │         │  │ (Videos) │
└────┬─────┘      └─────────┘  └──────────┘
     │
     ▼
┌──────────┐
│PostgreSQL│
└──────────┘
```

---

## 📦 Two-Server Setup

### 1. Next.js App (Vercel)

- **Frontend:** All public-facing pages
- **API Routes:** Payment and video logic
- **Deployment:** Vercel (free tier or $20/mo)

### 2. Payload CMS (Railway/Fly.io)

- **Content Management:** Courses, videos, users
- **Admin Panel:** Built-in UI for creators/admins
- **REST API:** Auto-generated endpoints
- **Deployment:** Railway ($20-50/mo with database)

**That's it!** Just 2 servers instead of 3.

---

## 🚀 Why This is Better

### ❌ Original Plan (Too Complex)

```
Next.js Frontend  →  Deploy to Vercel
    +
NestJS Backend    →  Deploy to Railway
    +
Payload CMS       →  Deploy to Railway
    +
PostgreSQL        →  Manage separately
```

**Result:** 3 codebases, 3 deployments, more complexity

### ✅ Simplified Plan (Just Right)

```
Next.js (Frontend + API Routes)  →  Deploy to Vercel
         +
Payload CMS (Content + Admin)    →  Deploy to Railway
```

**Result:** 2 codebases, 2 deployments, much simpler!

---

## 📁 Project Structure

```
crochet-courses-platform/
├── apps/
│   ├── web/                          # Next.js App
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── (pages)           # Frontend pages
│   │   │   │   │   ├── courses/
│   │   │   │   │   ├── dashboard/
│   │   │   │   │   └── watch/
│   │   │   │   └── api/              # API Routes ⭐
│   │   │   │       ├── payments/
│   │   │   │       │   ├── checkout/
│   │   │   │       │   │   └── route.ts
│   │   │   │       │   └── webhook/
│   │   │   │       │       └── route.ts
│   │   │   │       └── videos/
│   │   │   │           ├── upload-url/
│   │   │   │           │   └── route.ts
│   │   │   │           └── [id]/
│   │   │   │               └── stream/
│   │   │   │                   └── route.ts
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── lib/
│   │   └── package.json
│   │
│   └── cms/                          # Payload CMS
│       ├── src/
│       │   ├── collections/
│       │   │   ├── Users.ts
│       │   │   ├── Courses.ts
│       │   │   ├── Videos.ts
│       │   │   ├── Purchases.ts
│       │   │   └── Media.ts
│       │   ├── payload.config.ts
│       │   └── server.ts
│       └── package.json
│
└── packages/
    └── shared/                       # Shared types
        └── types/
```

---

## 🔌 Next.js API Routes

### 1. Payment Checkout

```typescript
// app/api/payments/checkout/route.ts
export async function POST(req: NextRequest) {
  const { courseId } = await req.json();

  // Fetch course from Payload
  const course = await fetch(`${PAYLOAD_URL}/api/courses/${courseId}`)
    .then(r => r.json());

  // Create Stripe session
  const session = await stripe.checkout.sessions.create({
    line_items: [{ price_data: { ... }, quantity: 1 }],
    metadata: { courseId, userId }
  });

  return NextResponse.json({ url: session.url });
}
```

### 2. Stripe Webhook

```typescript
// app/api/payments/webhook/route.ts
export async function POST(req: NextRequest) {
  // Verify signature
  const event = stripe.webhooks.constructEvent(...);

  if (event.type === 'checkout.session.completed') {
    // Create purchase in Payload
    await fetch(`${PAYLOAD_URL}/api/purchases`, {
      method: 'POST',
      body: JSON.stringify({ user, course, amount })
    });
  }

  return NextResponse.json({ received: true });
}
```

### 3. Video Upload URL

```typescript
// app/api/videos/upload-url/route.ts
export async function POST(req: NextRequest) {
  // Get Cloudflare upload URL
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/stream/direct_upload`,
    { method: 'POST', headers: { ... } }
  );

  const data = await response.json();
  return NextResponse.json({
    uploadUrl: data.result.uploadURL,
    videoId: data.result.uid
  });
}
```

### 4. Video Streaming (with Access Control)

```typescript
// app/api/videos/[id]/stream/route.ts
export async function GET(req: NextRequest, { params }) {
	// 1. Get video from Payload
	const video = await fetch(`${PAYLOAD_URL}/api/videos/${params.id}`);

	// 2. Check if user purchased the course
	const purchases = await fetch(`${PAYLOAD_URL}/api/purchases?where[user][equals]=${userId}&...`);

	if (purchases.docs.length === 0) {
		return NextResponse.json({ error: 'Not purchased' }, { status: 403 });
	}

	// 3. Generate signed URL
	const signedUrl = generateCloudflareSignedUrl(video.cloudflareVideoId);

	return NextResponse.json({ streamUrl: signedUrl });
}
```

---

## 💰 Cost Comparison

### With NestJS Backend (Original)

| Service           | Cost           |
| ----------------- | -------------- |
| Vercel (Next.js)  | $0-20          |
| Railway (NestJS)  | $20-50         |
| Railway (Payload) | $20-50         |
| **Total**         | **$40-120/mo** |

### With Next.js API Routes (Simplified)

| Service                | Cost          |
| ---------------------- | ------------- |
| Vercel (Next.js + API) | $0-20         |
| Railway (Payload)      | $20-50        |
| **Total**              | **$20-70/mo** |

**Savings:** $20-50/month + simpler architecture!

---

## ⏱️ Development Time Comparison

### With NestJS Backend

- Set up NestJS project: 1-2 days
- Configure modules, services, controllers: 2-3 days
- Implement payment endpoints: 2 days
- Implement video endpoints: 2 days
- Testing & deployment: 2 days
- **Total:** ~9-11 days

### With Next.js API Routes

- Create payment API routes: 1 day
- Create video API routes: 1 day
- Testing & deployment: 1 day
- **Total:** ~3 days

**Time Saved:** 6-8 days!

---

## ✅ What Each Part Does

### Next.js (Vercel)

✅ Frontend pages (course browsing, video player)
✅ API routes for payments (4 endpoints)
✅ API routes for videos (2 endpoints)
✅ Authentication checks (middleware)
✅ Fetch data from Payload CMS

### Payload CMS (Railway)

✅ Course content management (CRUD)
✅ Admin panel for creators/admins
✅ User management with roles
✅ File uploads (thumbnails)
✅ Content approval workflow
✅ Auto-generated REST API

### External Services

✅ Stripe (payment processing)
✅ Cloudflare Stream (video hosting)

---

## 🎓 When to Use Each Approach

### Use Next.js API Routes (✅ Recommended)

- Small to medium projects
- < 20 API endpoints
- Simple business logic
- Team knows Next.js well
- Want to minimize servers

### Use NestJS Backend (Only if)

- Very complex business logic (100+ endpoints)
- Need microservices architecture
- Multiple clients (web, mobile, desktop)
- Large team with dedicated backend developers
- Need advanced features (WebSockets, gRPC, etc.)

**For this project:** Next.js API Routes is perfect! ✅

---

## 🚀 Quick Start

### 1. Set Up Monorepo

```bash
npx create-turbo@latest crochet-courses-platform
cd crochet-courses-platform
```

### 2. Create Next.js App

```bash
cd apps
npx create-next-app@latest web
```

### 3. Create Payload CMS

```bash
npx create-payload-app@latest cms
```

### 4. Add API Routes

```bash
mkdir -p apps/web/src/app/api/payments/checkout
mkdir -p apps/web/src/app/api/payments/webhook
mkdir -p apps/web/src/app/api/videos/upload-url
mkdir -p apps/web/src/app/api/videos/[id]/stream
```

### 5. Install Dependencies

```bash
# In apps/web
npm install stripe @stripe/stripe-js

# In apps/cms
npm install payload
```

### 6. Configure Environment Variables

```env
# Next.js (.env.local)
NEXT_PUBLIC_PAYLOAD_URL=http://localhost:3000
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
CLOUDFLARE_ACCOUNT_ID=...
CLOUDFLARE_API_TOKEN=...

# Payload CMS (.env)
PAYLOAD_SECRET=your-secret
DATABASE_URI=postgresql://...
```

### 7. Deploy

```bash
# Deploy Next.js to Vercel
vercel deploy

# Deploy Payload to Railway
railway up
```

---

## 📊 Benefits Summary

| Aspect             | Benefit                 |
| ------------------ | ----------------------- |
| **Simplicity**     | 2 servers instead of 3  |
| **Cost**           | Save $20-50/month       |
| **Development**    | Save 6-8 days           |
| **Maintenance**    | Fewer moving parts      |
| **Deployment**     | 2 deploys instead of 3  |
| **Learning Curve** | One framework (Next.js) |
| **Type Safety**    | Shared types easier     |

---

## 🎯 Conclusion

**You were absolutely right!** NestJS is overkill for this project. Next.js API Routes provide everything we need:

✅ Simple payment processing (2 routes)
✅ Video upload/streaming (2 routes)
✅ Easy to understand and maintain
✅ Fewer servers to manage
✅ Lower costs
✅ Faster development

**Final Stack:**

```
Next.js (Frontend + API Routes) + Payload CMS = Perfect! 🎉
```

---

**Next Steps:** See [PAYLOAD_CMS_INTEGRATION.md](./PAYLOAD_CMS_INTEGRATION.md) for complete implementation details with Next.js API Routes examples.
