# 🧶 Crochet Courses Platform – Technical Architecture & Stack Proposal

> **🎉 Updated to use Payload CMS for course management!**
>
> This proposal now leverages **Payload CMS** for content management, which provides a built-in admin panel and saves significant development time. Course creation, editing, and approval workflows are handled by Payload's powerful interface, while custom APIs handle payments and video streaming.

## Table of Contents

1. [Proposed Stack Overview](#proposed-stack-overview)
2. [Project Structure](#project-structure)
3. [Feature Breakdown](#feature-breakdown)
4. [Security & Scalability Notes](#security--scalability-notes)
5. [Next Steps: MVP Implementation Order](#next-steps-mvp-implementation-order)
6. [Payload CMS Integration](#payload-cms-integration)

---

## Proposed Stack Overview

### 1. Frontend Framework & Libraries

**Choice: Next.js 14+ (App Router)**

**Why:**

- Full-stack React framework with built-in SSR/SSG capabilities
- App Router provides improved routing, layouts, and server components
- API routes can handle simple backend logic (though we'll use a separate backend)
- Excellent TypeScript support
- Built-in optimization for images and videos
- SEO-friendly (important for course discovery)

**Key Libraries:**

- **React Query (TanStack Query)** – Server state management, caching, and data fetching
- **Zustand** – Lightweight client-side state management (cart, UI state)
- **React Hook Form** – Form handling with validation
- **Zod** – Schema validation (shared between frontend/backend)
- **Axios** – HTTP client with interceptors for auth tokens

**Pros:**

- Unified codebase (React + API routes if needed)
- Great developer experience
- Strong community and ecosystem
- Performance optimizations out of the box

**Cons:**

- Can be overkill for simple apps
- Learning curve with App Router if unfamiliar

**Alternatives:**

- **Remix** – Similar capabilities, better form handling
- **Vite + React** – Lighter, but requires more manual setup
- **SvelteKit** – Smaller bundle sizes, different paradigm

---

### 2. Content Management & Backend Architecture

**Choice: Payload CMS + Custom API**

**Why Payload CMS:**

- **Code-first headless CMS** built with TypeScript
- **Built-in admin panel** – No need to build creator/admin interfaces
- **Flexible access control** – Role-based permissions out of the box
- **TypeScript-first** – Full type safety
- **REST & GraphQL APIs** – Both included automatically
- **Built on Express** – Easy to extend with custom endpoints
- **PostgreSQL or MongoDB** – Choose your database

**What Payload Handles:**

- ✅ Course content management (create, edit, delete)
- ✅ Admin panel UI (built-in)
- ✅ Creator dashboard (built-in)
- ✅ User management with roles
- ✅ File uploads (thumbnails, images)
- ✅ Content approval workflow
- ✅ Access control

**Custom API Still Needed For:**

```
custom-api/
├── payments/          # Stripe integration
├── videos/            # Cloudflare Stream integration
├── streaming/         # Signed video URLs
└── webhooks/          # Stripe & Cloudflare webhooks
```

**Architecture:**

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Next.js    │────▶│ Payload CMS  │     │  Custom API  │
│   Frontend   │     │ (Content +   │     │  (Payments + │
│              │     │  Admin)      │     │   Videos)    │
└──────────────┘     └──────┬───────┘     └──────┬───────┘
                            │                     │
                            ▼                     ▼
                      ┌──────────┐         ┌──────────┐
                      │PostgreSQL│         │Cloudflare│
                      │    or    │         │  Stream  │
                      │ MongoDB  │         └──────────┘
                      └──────────┘
```

**Pros:**

- Massive time savings (no admin UI to build)
- Built-in content management workflow
- Type-safe throughout
- Easy to customize and extend
- Professional admin experience out of the box

**Cons:**

- Less control than building everything from scratch
- Learning curve for Payload-specific concepts
- Requires custom API for payments/videos

**Alternatives:**

- **NestJS (full custom)** – More control, more work
- **Strapi** – Similar CMS, but less TypeScript-focused
- **Directus** – Open-source alternative
- **Sanity** – Great for content, paid hosting

---

### 3. Database & ORM

**Database: PostgreSQL**

**Why:**

- Robust, ACID-compliant relational database
- Excellent for transactional data (payments, user records)
- Supports JSONB for flexible data structures
- Full-text search capabilities
- Strong ecosystem

**ORM: Prisma**

**Why:**

- Modern TypeScript ORM with excellent DX
- Type-safe database queries
- Built-in migrations
- Prisma Studio for database visualization
- Auto-generated types from schema

**Schema Example:**

```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String
  role      Role     @default(USER)
  purchases Purchase[]
  courses   Course[]
  createdAt DateTime @default(now())
}

model Course {
  id          String   @id @default(uuid())
  title       String
  description String
  price       Decimal
  thumbnail   String
  creatorId   String
  creator     User     @relation(fields: [creatorId], references: [id])
  videos      Video[]
  purchases   Purchase[]
  status      CourseStatus @default(PENDING)
  createdAt   DateTime @default(now())
}

model Video {
  id          String   @id @default(uuid())
  title       String
  url         String
  duration    Int
  order       Int
  courseId    String
  course      Course   @relation(fields: [courseId], references: [id])
}

model Purchase {
  id              String   @id @default(uuid())
  userId          String
  user            User     @relation(fields: [userId], references: [id])
  courseId        String
  course          Course   @relation(fields: [courseId], references: [id])
  amount          Decimal
  stripePaymentId String
  status          PaymentStatus
  createdAt       DateTime @default(now())
}

enum Role {
  USER
  CREATOR
  ADMIN
}

enum CourseStatus {
  PENDING
  APPROVED
  REJECTED
}

enum PaymentStatus {
  PENDING
  COMPLETED
  FAILED
  REFUNDED
}
```

**Pros:**

- Excellent type safety
- Easy schema changes with migrations
- Great developer tools

**Cons:**

- Less flexible than raw SQL for complex queries
- Smaller ecosystem than TypeORM

**Alternatives:**

- **TypeORM** – More mature, supports more databases
- **Drizzle ORM** – Lighter, SQL-like syntax
- **Raw SQL with pg** – Maximum control

---

### 4. Authentication & Authorization

**Choice: JWT with HTTP-Only Cookies + Refresh Tokens**

**Implementation:**

- **Passport.js** with JWT strategy (integrated with NestJS)
- **Argon2** for password hashing (more secure than bcrypt)
- Access token (15 min) + Refresh token (7 days)
- Store refresh tokens in database for revocation

**Flow:**

1. User logs in → Backend validates credentials
2. Generate access token (JWT) + refresh token
3. Store refresh token in HTTP-only cookie (secure, sameSite: strict)
4. Frontend stores access token in memory (or HTTP-only cookie)
5. Access token expires → Use refresh token to get new access token
6. Logout → Invalidate refresh token in database

**Authorization Levels:**

```typescript
enum Role {
	USER = 'user', // Can browse and purchase courses
	CREATOR = 'creator', // Can create courses + all USER permissions
	ADMIN = 'admin', // Full access
}
```

**Guards in NestJS:**

```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.CREATOR, Role.ADMIN)
@Post('courses')
createCourse(@Body() dto: CreateCourseDto) {
  // Only creators and admins can access
}
```

**Pros:**

- Stateless (scalable)
- Refresh token allows long sessions without security risk
- HTTP-only cookies prevent XSS attacks

**Cons:**

- More complex than session-based auth
- Need to handle token expiration on frontend

**Alternatives:**

- **NextAuth.js** – If keeping everything in Next.js
- **Session-based (Redis)** – Simpler, but requires sticky sessions
- **Supabase Auth** – Managed solution
- **Clerk** – Third-party auth with UI components

---

### 5. Payment Integration

**Choice: Stripe**

**Why:**

- Industry standard for online payments
- Excellent documentation and SDKs
- Built-in fraud protection
- Supports subscriptions (if you add recurring payments later)
- Webhooks for payment status updates
- Test mode for development

**Implementation Flow:**

1. User clicks "Purchase Course"
2. Frontend calls backend `/api/payments/create-checkout`
3. Backend creates Stripe Checkout Session
4. User redirected to Stripe-hosted checkout page
5. After payment, Stripe redirects back with success/cancel
6. Stripe sends webhook to `/api/payments/webhook`
7. Backend validates webhook, creates Purchase record
8. User gains access to course

**Key Endpoints:**

```typescript
// Create checkout session
POST /api/payments/checkout
Body: { courseId: string }
Response: { checkoutUrl: string }

// Webhook handler (Stripe calls this)
POST /api/payments/webhook
Headers: stripe-signature
Body: Stripe event payload
```

**Security:**

- Verify webhook signatures using Stripe secret
- Never trust frontend for payment amounts (always fetch from database)
- Store Stripe payment IDs for reconciliation

**Pros:**

- Easy integration
- Handles PCI compliance
- Global support

**Cons:**

- Transaction fees (2.9% + $0.30)
- Payout delays

**Alternatives:**

- **PayPal** – More recognized in some regions
- **Paddle** – Handles VAT/tax automatically
- **LemonSqueezy** – Merchant of record model

---

### 6. Video Hosting Solution

**Choice: Cloudflare Stream**

**Why:**

- Affordable ($1/1000 minutes stored, $1/1000 minutes delivered)
- Built-in encoding and adaptive bitrate streaming (HLS)
- Signed URLs for access control (prevents unauthorized viewing)
- Fast global CDN
- Simple API
- Built-in player or BYO player

**Implementation:**

1. Creator uploads video to backend
2. Backend uploads to Cloudflare Stream via API
3. Cloudflare returns video ID
4. Store video ID in database
5. When user watches, backend generates signed URL with expiration
6. Frontend uses signed URL in video player

**Access Control:**

```typescript
// Generate signed URL (only if user purchased course)
async getVideoUrl(videoId: string, userId: string): Promise<string> {
  const purchase = await this.checkUserPurchase(userId, videoId);
  if (!purchase) throw new UnauthorizedException();

  return await this.cloudflareStream.generateSignedUrl(videoId, {
    exp: Math.floor(Date.now() / 1000) + 3600 // 1 hour
  });
}
```

**Pros:**

- Affordable
- No infrastructure management
- Automatic encoding
- Access control with signed URLs
- Analytics included

**Cons:**

- Vendor lock-in
- Storage costs for long courses

**Alternatives:**

- **Vimeo Pro/Business** – Better player UI, more expensive
- **Mux** – Developer-focused, similar to Cloudflare
- **AWS S3 + MediaConvert + CloudFront** – More control, more complex
- **Bunny.net Stream** – Cheaper, similar features
- **Self-hosted (Minio + HLS)** – Maximum control, maximum complexity

---

### 7. File Storage (Images/Thumbnails)

**Choice: AWS S3 + CloudFront**

**Why:**

- Industry standard, extremely reliable (99.999999999% durability)
- Cheap storage
- Direct upload from frontend (presigned URLs)
- CloudFront CDN for fast global delivery
- Integrates with everything

**Direct Upload Flow:**

1. Frontend requests presigned URL from backend
2. Backend generates presigned S3 URL (valid for 5 min)
3. Frontend uploads directly to S3 (no backend bottleneck)
4. Frontend sends S3 key to backend
5. Backend stores URL in database

**Pros:**

- Scalable and reliable
- Direct uploads reduce server load
- Global CDN

**Cons:**

- AWS complexity
- Pricing can be confusing

**Alternatives:**

- **Cloudinary** – Image optimization included, simpler
- **DigitalOcean Spaces** – S3-compatible, simpler pricing
- **Supabase Storage** – Integrated if using Supabase
- **Vercel Blob** – Dead simple, more expensive at scale

---

### 8. Deployment

**Frontend: Vercel**

**Why:**

- Built by Next.js creators
- Zero-config deployments
- Automatic preview deployments
- Edge network
- Generous free tier

**Backend: Railway / Fly.io**

**Why Railway:**

- Simple Dockerfile deployment
- Built-in Postgres database
- Automatic HTTPS
- Easy environment variables
- Good free tier

**Why Fly.io:**

- Deploy Docker containers globally
- Better control over regions
- Cheaper at scale
- Built-in Postgres (via Fly Postgres)

**Database: Railway Postgres / Fly Postgres / Supabase**

**CI/CD:**

- GitHub Actions for automated testing
- Automatic deployments on push to main
- Environment-based deployments (staging, production)

**Pros:**

- Fast deployments
- Minimal DevOps overhead
- Scalable

**Cons:**

- Less control than VPS
- Vendor lock-in

**Alternatives:**

- **Render** – All-in-one platform
- **Heroku** – Classic PaaS (more expensive)
- **DigitalOcean App Platform** – Simpler pricing
- **Self-hosted (VPS)** – Maximum control, more work

---

### 9. Optional Tools

**Email Service: Resend / SendGrid**

- **Resend** – Modern, developer-friendly, React email templates
- Purchase confirmations, course access emails, password reset

**Logging & Monitoring: Sentry + Better Stack (Logtail)**

- **Sentry** – Error tracking for frontend and backend
- **Better Stack** – Log aggregation and alerting

**Analytics: PostHog / Plausible**

- **PostHog** – Open-source, self-hostable, product analytics
- Track course views, purchases, video completion rates

**Cron Jobs: Inngest / Trigger.dev**

- Background jobs (e.g., reminder emails, subscription renewals)
- Retry logic built-in

**Rate Limiting: Redis + express-rate-limit**

- Prevent API abuse
- Protect auth endpoints

---

## Project Structure

### Option 1: Monorepo with Payload CMS (Recommended)

```
crochet-courses-platform/
├── apps/
│   ├── web/                    # Next.js frontend
│   │   ├── src/
│   │   │   ├── app/            # App Router pages
│   │   │   │   ├── (auth)/     # Auth pages (if not using Payload auth)
│   │   │   │   ├── courses/    # Course browsing & detail
│   │   │   │   ├── dashboard/  # User purchased courses
│   │   │   │   └── watch/      # Video player
│   │   │   ├── components/     # React components
│   │   │   │   ├── ui/         # Reusable UI components
│   │   │   │   ├── course/     # Course cards, listings
│   │   │   │   └── video/      # Video player components
│   │   │   ├── hooks/          # Custom React hooks
│   │   │   ├── lib/            # Utilities, Payload API client
│   │   │   │   └── payload.ts  # Fetch courses from Payload
│   │   │   └── types/          # TypeScript types
│   │   └── package.json
│   │
│   ├── cms/                    # Payload CMS (Content Management)
│   │   ├── src/
│   │   │   ├── collections/
│   │   │   │   ├── Users.ts        # Users with roles
│   │   │   │   ├── Courses.ts      # Course content
│   │   │   │   ├── Videos.ts       # Video metadata
│   │   │   │   ├── Purchases.ts    # Purchase records
│   │   │   │   ├── Categories.ts   # Course categories
│   │   │   │   └── Media.ts        # Images/thumbnails
│   │   │   ├── payload.config.ts   # Payload configuration
│   │   │   └── server.ts           # Express server
│   │   ├── media/              # Uploaded files (or configure S3)
│   │   └── package.json
│   │
│   └── api/                    # Custom API (Payments & Videos)
│       ├── src/
│       │   ├── payments/
│       │   │   ├── stripe.controller.ts
│       │   │   ├── stripe.service.ts
│       │   │   └── webhook.controller.ts
│       │   ├── videos/
│       │   │   ├── upload.controller.ts
│       │   │   ├── stream.controller.ts
│       │   │   └── cloudflare.service.ts
│       │   └── webhooks/
│       │       └── cloudflare-webhook.controller.ts
│       └── package.json
│
├── packages/
│   ├── payload-types/          # Auto-generated Payload types
│   ├── shared/                 # Shared code
│   │   └── types/              # Shared TypeScript types
│   └── config/                 # Shared config (ESLint, TS, etc.)
│
├── package.json                # Root package.json
├── turbo.json                  # Turborepo config
└── README.md
```

### Option 2: Separate Repositories (Alternative)

```
repos/
├── frontend/                   # Next.js (deploy to Vercel)
├── payload-cms/                # Payload CMS (deploy to Railway)
└── custom-api/                 # Payments/Videos API (deploy to Railway)
```

### Directory Explanations

**`apps/web/`** – Next.js frontend application

- `app/` – Next.js 14 App Router pages (course browsing, video watching)
- `components/` – Reusable React components
- `lib/payload.ts` – Functions to fetch courses from Payload REST API
- No admin/creator UI needed (Payload provides this!)

**`apps/cms/`** – Payload CMS (Content Management System)

- `collections/` – Payload collections define content structure
  - Users, Courses, Videos, Purchases, Categories, Media
- Admin panel automatically generated at `/admin`
- REST API automatically generated at `/api/courses`, `/api/videos`, etc.
- Built-in role-based access control

**`apps/api/`** – Custom API (Payments & Videos Only)

- `payments/` – Stripe checkout and webhook handling
- `videos/` – Cloudflare Stream integration
  - Upload endpoint (get presigned URL)
  - Streaming endpoint (generate signed URLs)
- Much smaller than a full backend!

**`packages/payload-types/`** – Auto-generated TypeScript types

- Payload generates types from your collections
- Shared across frontend and backend for type safety

### What You DON'T Need to Build

With Payload CMS, you **don't** need:

- ❌ Custom course CRUD endpoints (Payload provides REST API)
- ❌ Admin panel UI (Payload has beautiful built-in admin)
- ❌ Creator dashboard UI (Payload admin works for creators)
- ❌ Custom file upload handling (Payload has upload collections)
- ❌ Manual access control logic (Payload has built-in ACL)

### What You DO Need to Build

- ✅ **Frontend:** Course browsing, video player, checkout flow
- ✅ **Custom API:** Stripe integration, video streaming, signed URLs
- ✅ **Payload Collections:** Define your content structure (quick!)

---

## Feature Breakdown

### 1. Authentication & Authorization

**Stack Components:**

- **Backend:** NestJS + Passport.js + JWT
- **Frontend:** React Context + hooks
- **Database:** User table with role field

**Roles:**

- **USER** – Can browse, purchase, and watch purchased courses
- **CREATOR** – Can create courses + all USER permissions
- **ADMIN** – Can approve/reject courses, manage users

**Endpoints:**

```
POST   /api/auth/register         # Create new user
POST   /api/auth/login            # Login and get tokens
POST   /api/auth/logout           # Invalidate refresh token
POST   /api/auth/refresh          # Get new access token
GET    /api/auth/me               # Get current user
POST   /api/auth/forgot-password  # Request password reset
POST   /api/auth/reset-password   # Reset password with token
```

**Frontend Implementation:**

- `useAuth()` hook provides: `user`, `login()`, `logout()`, `isLoading`
- Protected routes check auth status and redirect if unauthorized
- Role-based UI rendering (show creator panel only to creators)

---

### 2. Course Browsing & Discovery

**Stack Components:**

- **Frontend:** Next.js pages with SSR/SSG for SEO
- **Backend:** Courses API with filtering, search, pagination
- **Database:** Course table with full-text search

**Endpoints:**

```
GET    /api/courses                # List all approved courses
GET    /api/courses/:id            # Get single course details
GET    /api/courses/search?q=...   # Search courses
GET    /api/courses/category/:cat  # Filter by category
```

**Frontend Pages:**

- `/courses` – Course listing with filters
- `/courses/[id]` – Course detail page with purchase button
- SSG for popular courses, ISR for dynamic updates

**Features:**

- Pagination or infinite scroll
- Search by title/description
- Filter by category, price range
- Sort by newest, price, popularity

---

### 3. Payment & Purchase Flow

**Stack Components:**

- **Payment Provider:** Stripe Checkout
- **Backend:** Payments module with webhook handler
- **Database:** Purchase table linking users to courses

**Flow:**

1. User clicks "Purchase" on course detail page
2. Frontend: `POST /api/payments/checkout` with `courseId`
3. Backend creates Stripe Checkout Session with course price
4. Frontend redirects user to Stripe checkout
5. User completes payment
6. Stripe redirects to success page
7. Stripe webhook calls `POST /api/payments/webhook`
8. Backend verifies webhook signature
9. Backend creates Purchase record in database
10. Backend sends confirmation email
11. User can now access course in dashboard

**Endpoints:**

```
POST   /api/payments/checkout        # Create Stripe session
POST   /api/payments/webhook         # Stripe webhook handler
GET    /api/payments/purchases       # User's purchase history
GET    /api/payments/verify/:courseId # Check if user owns course
```

**Security:**

- Never trust frontend for payment amounts
- Always fetch course price from database
- Verify Stripe webhook signatures
- Use idempotency keys to prevent duplicate charges

---

### 4. Video Streaming & Access Control

**Stack Components:**

- **Video Host:** Cloudflare Stream (or alternative)
- **Backend:** Videos module generates signed URLs
- **Frontend:** Video player component (Video.js, Plyr, or Cloudflare's)

**Flow:**

1. User opens purchased course
2. User clicks on video
3. Frontend: `GET /api/videos/:id/stream`
4. Backend verifies user purchased the course
5. Backend generates signed URL with 1-hour expiration
6. Frontend receives URL and loads in video player
7. Signed URL prevents sharing (expires quickly)

**Endpoints:**

```
GET    /api/videos/:id/stream       # Get signed streaming URL
POST   /api/videos/upload-url       # Get presigned upload URL (creators)
POST   /api/videos/                 # Create video record after upload
```

**Video Upload Flow (for creators):**

1. Creator opens course edit page
2. Selects video file
3. Frontend requests presigned upload URL
4. Frontend uploads directly to Cloudflare Stream
5. Cloudflare returns video ID
6. Frontend sends video metadata to backend
7. Backend creates video record in database

**Access Control:**

- Check purchase record before generating signed URL
- Short expiration times (1 hour)
- Optionally: Add watermark with user email (discourages sharing)

---

### 5. Creator Panel (Course Management)

**Stack Components:**

- **Frontend:** Next.js pages under `/creator` route
- **Backend:** Courses module with creator-only endpoints
- **Storage:** S3 for thumbnails, Cloudflare for videos

**Endpoints:**

```
POST   /api/courses/                # Create new course
PUT    /api/courses/:id             # Update course
DELETE /api/courses/:id             # Delete course
GET    /api/courses/mine            # Get creator's courses
POST   /api/courses/:id/videos      # Add video to course
PUT    /api/videos/:id              # Update video metadata
DELETE /api/videos/:id              # Delete video
GET    /api/courses/:id/analytics   # Course stats (views, revenue)
```

**Frontend Pages:**

- `/creator` – Dashboard with course list
- `/creator/courses/new` – Create new course form
- `/creator/courses/[id]/edit` – Edit existing course
- `/creator/analytics` – Revenue and view statistics

**Course Creation Form:**

- Title, description, category
- Price (or free)
- Thumbnail upload
- Video uploads (multiple files)
- Video ordering (drag & drop)
- Submit for admin approval

**Features:**

- Draft mode (save without publishing)
- Preview course before submission
- Real-time upload progress
- Video thumbnail generation
- Edit published courses (may require re-approval)

---

### 6. Admin Panel

**Stack Components:**

- **Frontend:** Next.js pages under `/admin` route (admin-only)
- **Backend:** Admin module with admin-only endpoints

**Endpoints:**

```
GET    /api/admin/courses/pending   # Courses awaiting approval
PUT    /api/admin/courses/:id/approve # Approve course
PUT    /api/admin/courses/:id/reject  # Reject course
GET    /api/admin/users             # List all users
PUT    /api/admin/users/:id/role    # Change user role
DELETE /api/admin/users/:id         # Ban user
GET    /api/admin/analytics         # Platform-wide analytics
```

**Frontend Pages:**

- `/admin` – Dashboard with stats
- `/admin/courses/pending` – Review pending courses
- `/admin/courses` – All courses with moderation actions
- `/admin/users` – User management

**Features:**

- Approve/reject courses with feedback
- Ban users or delete inappropriate content
- View platform analytics (total revenue, user count, etc.)
- Refund purchases if needed

---

### 7. User Dashboard

**Stack Components:**

- **Frontend:** Next.js pages under `/dashboard` route
- **Backend:** User and purchase endpoints

**Endpoints:**

```
GET    /api/users/me                # Current user profile
PUT    /api/users/me                # Update profile
GET    /api/users/purchases         # User's purchased courses
GET    /api/users/watchlist         # Saved courses (future feature)
```

**Frontend Pages:**

- `/dashboard` – User's purchased courses
- `/dashboard/courses/[id]` – Watch course videos
- `/dashboard/profile` – Edit profile

**Features:**

- Grid of purchased courses
- Resume watching (track progress)
- Purchase history with receipts
- Profile settings (email, password change)

---

## Security & Scalability Notes

### Security Best Practices

#### 1. Authentication Security

- **Use Argon2 for password hashing** (better than bcrypt)
- **Store refresh tokens in HTTP-only cookies** (prevents XSS)
  ```typescript
  res.cookie('refreshToken', token, {
  	httpOnly: true,
  	secure: true, // HTTPS only
  	sameSite: 'strict', // CSRF protection
  	maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
  ```
- **Short access token expiration** (15 minutes)
- **Invalidate refresh tokens on logout** (store in database)
- **Rate limit auth endpoints** (prevent brute force)
  ```typescript
  @Throttle(5, 60)  // 5 requests per minute
  @Post('login')
  ```

#### 2. Payment Security

- **Never trust frontend for amounts** – Always fetch from database
- **Verify Stripe webhook signatures**
  ```typescript
  const signature = req.headers['stripe-signature'];
  const event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
  ```
- **Use idempotency keys** to prevent duplicate charges
- **Store Stripe payment IDs** for reconciliation and refunds
- **Never expose Stripe secret key** on frontend

#### 3. Video Access Control

- **Generate signed URLs with expiration** (1 hour max)
- **Verify purchase before generating URL**
  ```typescript
  const purchase = await prisma.purchase.findFirst({
  	where: {
  		userId: user.id,
  		courseId: video.courseId,
  		status: 'COMPLETED',
  	},
  });
  if (!purchase) throw new UnauthorizedException();
  ```
- **Don't expose video URLs in HTML** (use player that fetches URL via API)
- **Consider watermarking** videos with user email (discourages sharing)
- **DRM (optional)** – For high-value content (expensive, complex)

#### 4. File Upload Security

- **Validate file types and sizes**
  ```typescript
  @FileTypeValidator({ fileType: /(jpg|jpeg|png|webp)/ })
  @MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }) // 5MB
  ```
- **Scan uploads for malware** (ClamAV or cloud service)
- **Use presigned URLs** for direct uploads (don't proxy through backend)
- **Randomize filenames** (prevent enumeration)
- **Set S3 bucket policies** (private by default, public via CloudFront)

#### 5. API Security

- **Rate limiting** on all endpoints
- **CORS configuration** (whitelist frontend domain)
- **Input validation** on all endpoints (use DTOs + class-validator)
- **SQL injection prevention** (Prisma parameterizes queries automatically)
- **XSS prevention** (sanitize user input, use CSP headers)
- **CSRF protection** (SameSite cookies + CSRF tokens if needed)

#### 6. Role-Based Access Control (RBAC)

```typescript
// Guard example
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.CREATOR)
@Post('courses')
createCourse() {
  // Only creators can access
}

// Check ownership
async updateCourse(courseId: string, userId: string) {
  const course = await this.findOne(courseId);
  if (course.creatorId !== userId) {
    throw new ForbiddenException();
  }
  // Proceed with update
}
```

---

### Scalability Considerations

#### 1. Database Optimization

- **Indexes on foreign keys and frequently queried fields**
  ```prisma
  @@index([creatorId])
  @@index([status])
  @@index([createdAt])
  ```
- **Database connection pooling** (Prisma handles this)
- **Read replicas** for read-heavy operations (Prisma supports this)
- **Pagination** for large lists (cursor-based preferred)
  ```typescript
  const courses = await prisma.course.findMany({
  	take: 20,
  	skip: page * 20,
  	orderBy: { createdAt: 'desc' },
  });
  ```

#### 2. Caching Strategy

- **Redis for session storage** (optional, if not using JWT)
- **Cache course listings** (Redis with 5-minute TTL)
- **CDN caching** for static assets and thumbnails
- **React Query caching** on frontend (stale-while-revalidate)
  ```typescript
  const { data } = useQuery({
  	queryKey: ['courses', filters],
  	queryFn: fetchCourses,
  	staleTime: 5 * 60 * 1000, // 5 minutes
  });
  ```

#### 3. Video Delivery Optimization

- **Adaptive bitrate streaming** (HLS/DASH) – Cloudflare Stream handles this
- **CDN for global delivery** – Videos served from edge locations
- **Lazy loading** – Only load video when user starts watching
- **Preloading** – Preload next video in course for smooth transitions

#### 4. File Storage Optimization

- **Direct uploads to S3** (don't proxy through backend)
- **CloudFront CDN** for fast image delivery
- **Image optimization** (resize, compress, WebP format)
- **Lazy loading images** on frontend

#### 5. Background Jobs

- **Use job queues** for long-running tasks (Bull + Redis)
  - Video encoding (if self-hosting)
  - Email sending
  - Analytics processing
  - Notification batching
- **Webhooks processing** (Stripe webhooks can be slow, process async)

#### 6. Monitoring & Observability

- **Error tracking** (Sentry)
- **Performance monitoring** (Sentry, New Relic, or DataDog)
- **Log aggregation** (Better Stack, Papertrail)
- **Database query monitoring** (Prisma has built-in logging)
- **Uptime monitoring** (UptimeRobot, BetterUptime)

#### 7. Horizontal Scaling

- **Stateless backend** (JWT auth allows multiple instances)
- **Load balancer** (Railway/Fly.io handle this automatically)
- **Shared Redis** for rate limiting across instances
- **Database connection pooling** (PgBouncer)

#### 8. Cost Optimization

- **Use CDN for static assets** (reduce origin bandwidth)
- **Compress API responses** (gzip/brotli)
- **Optimize database queries** (avoid N+1, use select to fetch only needed fields)
- **Video encoding** – Let Cloudflare handle this (cheaper than doing yourself)
- **S3 lifecycle policies** – Move old files to cheaper storage tiers

---

## Next Steps: MVP Implementation Order

### Phase 1: Foundation (Week 1-2)

#### 1.1 Project Setup

- [ ] Initialize monorepo with Turborepo
- [ ] Set up Next.js app (`apps/web`)
- [ ] Set up NestJS app (`apps/api`)
- [ ] Set up shared package (`packages/shared`)
- [ ] Configure TypeScript, ESLint, Prettier
- [ ] Set up environment variables (`.env.example`)

#### 1.2 Database Setup

- [ ] Create Prisma schema with all entities
- [ ] Set up PostgreSQL (local or Railway)
- [ ] Run initial migration
- [ ] Seed database with test data

#### 1.3 Authentication System

- [ ] Backend: Auth module with JWT strategy
- [ ] Backend: User registration and login endpoints
- [ ] Backend: Password hashing with Argon2
- [ ] Backend: Refresh token logic
- [ ] Frontend: Auth context and hooks
- [ ] Frontend: Login/register pages
- [ ] Frontend: Protected route wrapper
- [ ] Test: Auth flow end-to-end

**Deliverable:** Users can register, login, and access protected routes.

---

### Phase 2: Course Browsing (Week 3)

#### 2.1 Course Module (Backend)

- [ ] Courses CRUD endpoints
- [ ] Course listing with pagination
- [ ] Search functionality
- [ ] Filter by category
- [ ] Public vs. creator-only endpoints

#### 2.2 Course Pages (Frontend)

- [ ] `/courses` – Course listing page
- [ ] `/courses/[id]` – Course detail page
- [ ] Course card component
- [ ] Search and filter UI
- [ ] SSG/ISR for course pages

**Deliverable:** Users can browse and search for courses.

---

### Phase 3: Creator Panel (Week 4-5)

#### 3.1 File Upload Infrastructure

- [ ] Set up AWS S3 bucket
- [ ] Backend: Generate presigned URLs for uploads
- [ ] Frontend: File upload component with progress
- [ ] Image upload for thumbnails
- [ ] Set up Cloudflare Stream account

#### 3.2 Course Creation

- [ ] Backend: Course creation endpoint with validation
- [ ] Backend: Video upload and metadata storage
- [ ] Frontend: `/creator/courses/new` – Course creation form
- [ ] Frontend: Multi-step form (details → videos → review)
- [ ] Frontend: Video upload with progress indicators
- [ ] Frontend: Drag-and-drop video ordering

#### 3.3 Course Management

- [ ] Backend: Update and delete endpoints
- [ ] Frontend: `/creator` – Creator dashboard
- [ ] Frontend: `/creator/courses/[id]/edit` – Edit course
- [ ] Course status (draft, pending, approved)

**Deliverable:** Creators can create and manage courses.

---

### Phase 4: Payment Integration (Week 6)

#### 4.1 Stripe Setup

- [ ] Create Stripe account (test mode)
- [ ] Install Stripe SDK in backend
- [ ] Backend: Payments module
- [ ] Backend: Create checkout session endpoint
- [ ] Backend: Webhook handler
- [ ] Configure Stripe webhook in dashboard

#### 4.2 Purchase Flow

- [ ] Frontend: "Purchase" button on course detail
- [ ] Frontend: Redirect to Stripe Checkout
- [ ] Frontend: Success and cancel pages
- [ ] Backend: Create Purchase record on webhook
- [ ] Backend: Send confirmation email

#### 4.3 Access Control

- [ ] Backend: Verify purchase endpoint
- [ ] Frontend: Show "Watch Now" only for purchased courses
- [ ] Frontend: `/dashboard` – User's purchased courses

**Deliverable:** Users can purchase courses and see them in their dashboard.

---

### Phase 5: Video Streaming (Week 7)

#### 5.1 Video Access

- [ ] Backend: Generate signed streaming URLs
- [ ] Backend: Verify purchase before generating URL
- [ ] Frontend: Video player component (Video.js or Plyr)
- [ ] Frontend: `/dashboard/courses/[id]` – Course player page

#### 5.2 Video Features

- [ ] Video playlist (all videos in course)
- [ ] Track watch progress (optional for MVP)
- [ ] Autoplay next video
- [ ] Keyboard shortcuts

**Deliverable:** Users can watch purchased course videos.

---

### Phase 6: Admin Tools (Week 8)

#### 6.1 Admin Module

- [ ] Backend: Admin-only endpoints
- [ ] Backend: Course approval/rejection logic
- [ ] Backend: User management endpoints

#### 6.2 Admin UI

- [ ] Frontend: `/admin` – Admin dashboard
- [ ] Frontend: `/admin/courses/pending` – Course moderation
- [ ] Frontend: Approve/reject courses
- [ ] Frontend: User role management

**Deliverable:** Admins can moderate courses and manage users.

---

### Phase 7: Polish & Deploy (Week 9-10)

#### 7.1 Email Integration

- [ ] Set up Resend or SendGrid
- [ ] Purchase confirmation email
- [ ] Course approval notification
- [ ] Welcome email

#### 7.2 Testing

- [ ] Unit tests for critical backend services
- [ ] E2E tests for auth and purchase flows
- [ ] Manual testing of all features

#### 7.3 Deployment

- [ ] Deploy backend to Railway/Fly.io
- [ ] Deploy frontend to Vercel
- [ ] Set up production database
- [ ] Configure production environment variables
- [ ] Set up Stripe production webhook
- [ ] Configure custom domain (optional)

#### 7.4 Monitoring

- [ ] Set up Sentry for error tracking
- [ ] Set up uptime monitoring
- [ ] Configure logging

**Deliverable:** Production-ready MVP deployed and monitored.

---

### Post-MVP Features (Future Iterations)

#### Short-term Enhancements

- [ ] Course reviews and ratings
- [ ] Course categories and tags
- [ ] Wishlist / Save for later
- [ ] Course preview (free sample videos)
- [ ] Coupon codes and discounts
- [ ] Referral program
- [ ] Email notifications (new courses, recommendations)

#### Medium-term Features

- [ ] Course bundles (buy multiple at discount)
- [ ] Subscriptions (Netflix-style access)
- [ ] Live streaming (Zoom/WebRTC integration)
- [ ] Quizzes and assessments
- [ ] Certificates of completion
- [ ] Discussion forum or comments
- [ ] Mobile apps (React Native)

#### Advanced Features

- [ ] AI-powered course recommendations
- [ ] Automated video transcription and captions
- [ ] Multi-language support
- [ ] Course analytics for creators (completion rates, drop-off points)
- [ ] Affiliate program
- [ ] White-label solution (multi-tenant)

---

## Conclusion

This architecture provides a **solid foundation** for a scalable, secure, and maintainable course-selling platform. The stack choices balance **developer experience**, **performance**, and **cost-effectiveness**.

### Key Takeaways:

- **Monorepo structure** keeps frontend and backend in sync
- **NestJS** provides enterprise-grade backend architecture
- **Prisma** ensures type-safe database access
- **Cloudflare Stream** handles video complexity
- **Stripe** simplifies payments
- **JWT + HTTP-only cookies** balance security and scalability
- **Modular architecture** allows easy feature additions

### Estimated Timeline:

- **MVP:** 8-10 weeks (1 developer)
- **Production-ready:** 12-14 weeks with polish and testing

### Estimated Costs (Monthly, after MVP):

- **Vercel:** Free tier (or $20/month Pro)
- **Railway/Fly.io:** ~$20-50/month (database + backend)
- **Cloudflare Stream:** ~$5-20/month (depends on usage)
- **AWS S3 + CloudFront:** ~$5-10/month
- **Stripe:** 2.9% + $0.30 per transaction
- **Total:** ~$50-100/month + transaction fees (scales with usage)

This proposal prioritizes **functionality and scalability** while keeping the implementation practical and cost-effective. Good luck building your crochet courses platform! 🧶

---

## Payload CMS Integration

For detailed information about how Payload CMS is integrated for course management, see:

**📄 [PAYLOAD_CMS_INTEGRATION.md](./PAYLOAD_CMS_INTEGRATION.md)**

This document covers:

- Complete Payload collection schemas
- User workflows (creators and admins)
- Integration with Next.js frontend
- Payment and video streaming integration
- Access control and roles
- Deployment options
