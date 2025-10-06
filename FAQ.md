# FAQ – Crochet Courses Platform Tech Stack

## Your Questions

### Q1: Do we need React Query if we have Next.js? It can fetch data through Server Components?

**Short Answer:** You don't _need_ React Query, but it's still highly valuable for client-side data fetching.

**Detailed Explanation:**

Next.js 14 App Router with Server Components is excellent for:

- **Initial page loads** – Fetch data on the server and render HTML
- **SEO-critical content** – Course listings, detail pages
- **Static or semi-static data** – Content that doesn't change often

However, **React Query is still valuable for:**

1. **Client-side interactions** – When users filter courses, search, or paginate without full page reloads
2. **Real-time updates** – Shopping cart, notifications, live course updates
3. **Authenticated user data** – User dashboard, purchase history (can't be cached globally)
4. **Optimistic updates** – Immediate UI feedback before server confirmation
5. **Intelligent caching** – Automatic background refetching, stale-while-revalidate
6. **Request deduplication** – Multiple components requesting same data only triggers one fetch

**Example Use Cases:**

```typescript
// ✅ Server Component (no React Query needed)
// app/courses/[id]/page.tsx
async function CoursePage({ params }: { params: { id: string } }) {
	const course = await fetchCourse(params.id); // Direct fetch
	return <CourseDetail course={course} />;
}

// ✅ Client Component with React Query
// components/UserPurchases.tsx
('use client');
function UserPurchases() {
	const { data, isLoading } = useQuery({
		queryKey: ['purchases'],
		queryFn: fetchMyPurchases,
		staleTime: 5 * 60 * 1000,
	});
	// Handles loading states, caching, refetching automatically
}
```

**Recommendation:** Use Server Components for initial page loads and React Query for interactive, user-specific features. This hybrid approach gives you the best of both worlds.

---

### Q2: Do we need a backend at all if we use Next.js? **[UPDATED: Now using Payload CMS]**

**Short Answer:** **Yes, but Payload CMS handles most of it for you!**

**Our Updated Recommendation: Payload CMS + Custom API**

We're now using **Payload CMS** for content management, which provides:

✅ **What Payload CMS Handles:**

- Course content management (create, edit, delete)
- Built-in admin panel (no UI to build!)
- Creator dashboard (built-in)
- User management with roles
- File uploads for thumbnails
- Content approval workflow
- REST & GraphQL APIs (auto-generated)
- Access control and permissions

✅ **What Next.js API Routes Handle:**

- Payment processing (Stripe) - simple API routes
- Video uploads (Cloudflare Stream) - generate upload URLs
- Video streaming (signed URLs) - access control
- Purchase verification - check ownership

**Why This is Better:**

| Aspect                 | Custom NestJS Backend | Payload CMS + Custom API |
| ---------------------- | --------------------- | ------------------------ |
| **Development Time**   | 6-8 weeks             | 2-3 weeks                |
| **Admin Panel**        | Build from scratch    | Built-in                 |
| **Content Management** | Custom CRUD endpoints | Automatic REST API       |
| **Type Safety**        | Manual DTOs           | Auto-generated types     |
| **Access Control**     | Custom guards         | Built-in ACL             |
| **Learning Curve**     | Steep                 | Moderate                 |

**Architecture:**

```
┌──────────────────────────────────┐
│         Next.js App              │
│  • Frontend (pages)              │
│  • API Routes (payments/videos)  │
└────────────┬─────────────────────┘
             │
    ┌────────┴────────┬────────────┐
    │                 │            │
    ▼                 ▼            ▼
Payload CMS       Stripe      Cloudflare
(Content)       (Payments)     (Videos)
```

**Much simpler!** No separate backend server needed.

**Time Savings with Payload:**

| Feature          | Custom Backend Time | Payload CMS Time    |
| ---------------- | ------------------- | ------------------- |
| Admin UI         | 2-3 weeks           | 0 (built-in)        |
| CRUD APIs        | 1-2 weeks           | 0 (auto-generated)  |
| File uploads     | 3-5 days            | 1 day (config)      |
| Access control   | 1 week              | 2 days (ACL config) |
| Content workflow | 1 week              | 3 days (hooks)      |
| **Total**        | **6-8 weeks**       | **~2 weeks**        |

**When to Use Next.js API Routes Only:**

- Tiny projects (< 5 endpoints)
- Prototypes or demos
- No content management needed

**Our Recommendation:** Use **Payload CMS** for content + **Next.js API Routes** for payments/videos. Simple, clean, and no extra servers!

---

### Q3: Should we use a commerce tool for safety and easier implementation (like Shopify)?

**Short Answer:** For this specific use case (course selling), **no**. Purpose-built course platforms or custom implementation with Stripe is better.

**Why Not General E-commerce Platforms:**

**Shopify/WooCommerce are designed for:**

- Physical products with inventory
- Shipping and logistics
- Product variants (sizes, colors)
- Traditional shopping carts

**They're NOT ideal for:**

- Digital product delivery (videos, courses)
- Access control after purchase
- Video streaming integration
- Course progress tracking
- User dashboards with learning features

**Better Alternatives for Course Selling:**

#### Option 1: Course-Specific Platforms (Easiest, Most Expensive)

| Platform      | Pros                                 | Cons                               | Cost         |
| ------------- | ------------------------------------ | ---------------------------------- | ------------ |
| **Teachable** | All-in-one, handles everything       | 5-10% transaction fees + monthly   | $39-$119/mo  |
| **Thinkific** | No transaction fees on paid plans    | Less control, branding limitations | $49-$499/mo  |
| **Podia**     | Simple, includes email marketing     | Limited customization              | $39-$79/mo   |
| **Kajabi**    | Enterprise features, marketing tools | Very expensive                     | $149-$399/mo |

**Verdict:** These are **great if you want zero coding**, but you lose control, pay high fees, and can't customize the experience for crochet courses specifically.

#### Option 2: Commerce SDKs/Headless Commerce (Middle Ground)

| Tool                | What It Does                          | Best For                                     |
| ------------------- | ------------------------------------- | -------------------------------------------- |
| **Stripe Checkout** | Handles payment UI, PCI compliance    | Simple one-time purchases ✅ **RECOMMENDED** |
| **Paddle**          | Merchant of record, handles taxes/VAT | International sales, avoid tax complexity    |
| **LemonSqueezy**    | Like Paddle but developer-friendly    | EU/global sales with tax compliance          |
| **Snipcart**        | Shopping cart overlay                 | Multiple products, cart management           |

**Verdict:** **Stripe Checkout is perfect** for course selling. It's:

- Secure (PCI compliant)
- Simple to integrate
- Supports webhooks for automated access control
- No monthly fees (just 2.9% + $0.30 per transaction)
- Trusted by users

#### Option 3: Full Custom (What We Proposed)

**When to Build Custom:**

- ✅ You want full control over UX
- ✅ You need custom features (crochet pattern libraries, project galleries)
- ✅ You want to own your platform and brand
- ✅ You have development resources
- ✅ Long-term vision for scaling

**Our Recommended Approach:**

```
Custom Next.js + NestJS Platform
    ↓
Stripe Checkout (payment processing)
    ↓
Cloudflare Stream (video hosting)
    ↓
Custom user dashboard and learning experience
```

This gives you:

- **Safety:** Stripe handles all payment security (PCI compliant)
- **Ease:** Stripe Checkout is pre-built, just redirect users
- **Control:** You own the course viewing experience
- **Scalability:** Add features like certificates, quizzes, community later

**Final Recommendation:** Don't use Shopify/WooCommerce. Use **Stripe Checkout** for payments (safe, easy) + **custom platform** for course delivery and learning experience.

---

### Q4: What about using Auth0 for authentication?

**Short Answer:** Auth0 is a **great choice**, especially if you want to move faster and avoid building auth yourself.

**Auth0 vs Custom JWT Auth (Comparison):**

| Factor                 | Auth0                                   | Custom JWT (Passport.js) |
| ---------------------- | --------------------------------------- | ------------------------ |
| **Setup Time**         | 1-2 days                                | 3-5 days                 |
| **Security**           | Battle-tested, managed                  | You're responsible       |
| **Social Logins**      | Built-in (Google, Facebook)             | Manual OAuth setup       |
| **MFA/2FA**            | Built-in                                | Need to implement        |
| **Password Reset**     | Handled automatically                   | Build email flows        |
| **User Management UI** | Included dashboard                      | Build admin panel        |
| **Cost**               | Free up to 7,500 users, then $35-240/mo | $0 (just server costs)   |
| **Customization**      | Some limitations                        | Full control             |
| **Maintenance**        | Zero                                    | Ongoing security updates |

**When to Use Auth0:**

✅ **Use Auth0 if you want to:**

- Launch faster (skip building auth)
- Support social logins (Google, Facebook, Apple)
- Have enterprise customers (SSO, SAML)
- Avoid security maintenance burden
- Get MFA/2FA without building it

❌ **Skip Auth0 if you:**

- Want zero monthly costs
- Need very custom auth flows
- Have simple auth requirements (email + password only)
- Want to learn auth implementation

**Auth0 Alternatives:**

| Service           | Pros                            | Cons                     | Cost              |
| ----------------- | ------------------------------- | ------------------------ | ----------------- |
| **Auth0**         | Most features, enterprise-ready | More expensive at scale  | Free → $35-240/mo |
| **Clerk**         | Beautiful UI, great DX          | Newer, smaller ecosystem | Free → $25-250/mo |
| **Supabase Auth** | Open-source, includes database  | Less mature than Auth0   | Free → $25/mo     |
| **NextAuth.js**   | Free, Next.js integration       | More setup than Auth0    | $0                |
| **AWS Cognito**   | AWS integration, cheap at scale | Complex setup, poor DX   | ~$0.0055 per user |

**Recommended Setup with Auth0:**

```typescript
// NestJS backend with Auth0
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-auth0';

@Injectable()
export class Auth0Strategy extends PassportStrategy(Strategy, 'auth0') {
	constructor() {
		super({
			domain: process.env.AUTH0_DOMAIN,
			clientID: process.env.AUTH0_CLIENT_ID,
			clientSecret: process.env.AUTH0_CLIENT_SECRET,
			callbackURL: process.env.AUTH0_CALLBACK_URL,
		});
	}

	async validate(accessToken: string, refreshToken: string, profile: any) {
		// Store user in your database
		return { userId: profile.id, email: profile.emails[0].value };
	}
}
```

**Our Updated Recommendation:**

**For MVP Speed:** Use **Auth0** or **Clerk**

- Faster development
- Built-in social logins
- Less security maintenance

**For Learning/Control:** Use **Custom JWT + Passport.js**

- Full control
- No monthly costs
- Learn authentication internals

**For Next.js-Heavy Approach:** Use **NextAuth.js**

- Free and open-source
- Excellent Next.js integration
- Active community

**Best Choice for Your Project:** Start with **Auth0 free tier**. If you exceed 7,500 users, you'll have revenue to afford the paid plans. It lets you focus on the course platform features instead of auth.

---

## Additional Questions

### Q5: Should we use a monorepo (Turborepo) or separate repositories?

**Short Answer:** **Monorepo is recommended** for this project.

**Monorepo Advantages:**

- ✅ Shared types between frontend and backend (type safety)
- ✅ Shared validation schemas (Zod)
- ✅ Easier to refactor across both apps
- ✅ Single deploy command can build both
- ✅ Atomic commits that touch frontend + backend

**Separate Repos Better For:**

- ❌ Very large teams (100+ developers)
- ❌ Different deployment cadences
- ❌ Different tech stacks per service

**Recommended Structure:**

```
monorepo/
├── apps/
│   ├── web/          # Next.js
│   └── api/          # NestJS
├── packages/
│   └── shared/       # Types, validators, constants
└── turbo.json
```

**Tools:**

- **Turborepo** – Fastest, simplest (recommended)
- **Nx** – More features, steeper learning curve
- **Yarn/npm workspaces** – Basic monorepo, no caching

---

### Q6: Can we use Supabase instead of PostgreSQL + custom backend?

**Short Answer:** **Yes**, Supabase is a great all-in-one alternative, but with trade-offs.

**Supabase Includes:**

- PostgreSQL database (managed)
- Authentication (built-in)
- File storage (S3-like)
- Row Level Security (database-level permissions)
- Realtime subscriptions
- Auto-generated APIs

**Supabase vs Custom Backend:**

| Factor             | Supabase                               | NestJS + PostgreSQL  |
| ------------------ | -------------------------------------- | -------------------- |
| **Setup Speed**    | Very fast                              | Moderate             |
| **Control**        | Limited                                | Full control         |
| **Business Logic** | PostgreSQL functions or Edge Functions | NestJS services      |
| **Type Safety**    | Generated types                        | Full TypeScript      |
| **Cost**           | Free → $25/mo → usage-based            | ~$20-50/mo (Railway) |
| **Video Hosting**  | Not included                           | Separate service     |
| **Payment Logic**  | Edge Functions                         | NestJS modules       |

**When to Use Supabase:**

- MVP speed is critical
- Simple CRUD operations
- Want built-in auth + storage
- Solo developer or small team

**When to Use Custom Backend:**

- Complex business logic (payment flows, video access control)
- Need structured architecture (modules, services, DTOs)
- Team collaboration (clearer separation)
- Want to add GraphQL, WebSockets, or microservices later

**Hybrid Approach:**

```
Next.js frontend
    ↓
Supabase (database + auth + storage)
    +
NestJS backend (complex payment/video logic only)
```

**Our Take:** Supabase is great for MVPs, but for a course platform with payments and video streaming, **NestJS backend gives you more flexibility** for complex features.

---

### Q7: Do we need Docker for development and deployment?

**Short Answer:** **Nice to have, but not required** for this stack.

**Docker Advantages:**

- ✅ Consistent environment across team members
- ✅ Easier to run PostgreSQL, Redis locally
- ✅ Production-like development environment
- ✅ Required for deployment to Fly.io

**Without Docker:**

- Install PostgreSQL locally (or use cloud database)
- Run Next.js with `npm run dev`
- Run NestJS with `npm run start:dev`
- Deploy to Vercel (no Docker needed) + Railway (handles containers)

**Recommended Approach:**

**For Development:**

```yaml
# docker-compose.yml (just for local database)
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_PASSWORD: password
    ports:
      - '5432:5432'
```

Run apps natively: `npm run dev`

**For Deployment:**

- **Vercel (Next.js)** – No Docker needed
- **Railway/Fly.io (NestJS)** – Automatically builds from Dockerfile

**Our Recommendation:** Use Docker for **local PostgreSQL only**, run apps natively for faster hot-reload. Add full Docker setup only if team is experienced with it.

---

### Q8: Should we implement a mobile app from the start?

**Short Answer:** **No, focus on web MVP first.**

**Why Web First:**

- ✅ Faster development (one codebase)
- ✅ Easier updates (no app store approval)
- ✅ Next.js works great on mobile browsers
- ✅ Can use PWA features (install prompt, offline support)

**When to Add Native Mobile Apps:**

- After validating product-market fit
- When users request it
- When you need push notifications (can use web push first)
- When you need offline video downloads

**Progressive Web App (PWA) as Middle Ground:**

Next.js can be a PWA with:

- Install to home screen
- Offline support
- Push notifications (limited on iOS)
- App-like experience

Add this **after MVP** with `next-pwa`:

```json
{
	"name": "Crochet Courses",
	"short_name": "CrochetCo",
	"start_url": "/",
	"display": "standalone"
}
```

**React Native Later:**

If you need native apps:

```
Phase 1: Web MVP (Next.js) ← START HERE
    ↓
Phase 2: PWA features
    ↓
Phase 3: React Native app (reuse NestJS backend API)
```

**Our Recommendation:** Build responsive web app first, add PWA features, consider React Native only after significant user traction.

---

## Summary Table: Key Architecture Decisions

| Decision             | Recommended                        | Alternative             | Why                                      |
| -------------------- | ---------------------------------- | ----------------------- | ---------------------------------------- |
| **Frontend**         | Next.js 14 (App Router)            | Remix, Vite+React       | SSR, SEO, great DX                       |
| **State Management** | Server Components + React Query    | Zustand only            | Best hybrid approach                     |
| **CMS/Backend**      | **Payload CMS** + Custom API       | NestJS (full custom)    | Built-in admin, saves 4-6 weeks dev time |
| **Database**         | PostgreSQL (with Payload)          | MongoDB                 | Relational data, ACID compliance         |
| **Auth**             | Auth0 or Payload Auth              | Custom JWT              | Faster MVP, less maintenance             |
| **Payments**         | Stripe Checkout (Custom API)       | Paddle, LemonSqueezy    | Industry standard, easy                  |
| **Video Hosting**    | Cloudflare Stream                  | Mux, Vimeo              | Affordable, secure                       |
| **File Storage**     | Payload Upload Collections (or S3) | Cloudinary, Vercel Blob | Built-in with Payload                    |
| **Deployment**       | Vercel + Railway                   | Render, Fly.io          | Easy, generous free tiers                |
| **Monorepo**         | Turborepo                          | Separate repos          | Shared types, atomic changes             |
| **Mobile**           | Responsive Web First               | React Native            | Faster validation                        |

---

## Cost Comparison (Monthly, 1000 Active Users)

| Approach                        | Setup Time | Monthly Cost   | Pros                       | Cons                  |
| ------------------------------- | ---------- | -------------- | -------------------------- | --------------------- |
| **Payload CMS + Custom API** ⭐ | 2-3 weeks  | $50-100        | Built-in admin, fast setup | Some vendor lock-in   |
| **Custom NestJS (Full)**        | 6-8 weeks  | $50-100        | Full control               | Long development time |
| **Teachable/Kajabi**            | 1 day      | $119 + 5% fees | Zero coding                | No customization      |
| **Supabase + Next.js**          | 1-2 weeks  | $25-50         | Quick MVP                  | Less structure        |
| **Next.js Only**                | 1-2 weeks  | $20-40         | Simple                     | Hard to scale         |

**Our Final Recommendation:** **Payload CMS** + **Auth0** + **Stripe** + **Cloudflare Stream** gives you the best balance of:

- ✅ **Development speed** – Save 4-6 weeks with built-in admin panel
- ✅ **Security** – Managed services (Auth0, Stripe)
- ✅ **Customization** – Full control over frontend and business logic
- ✅ **Cost-effectiveness** – ~$50-100/month + transaction fees
- ✅ **Scalability** – Payload scales, Cloudflare CDN handles videos
- ✅ **Developer Experience** – TypeScript everywhere, auto-generated types

**Key Insight:** With Payload CMS, you get a professional admin panel and content management system out of the box. This lets you focus on building an amazing course experience for crochet learners, not on building CRUD interfaces! 🧶

---

## 📄 Additional Resources

For detailed Payload CMS integration guide, see:

- **[PAYLOAD_CMS_INTEGRATION.md](./PAYLOAD_CMS_INTEGRATION.md)** – Complete collection schemas, workflows, and integration details
- **[COURSE_CREATION_WORKFLOW.md](./COURSE_CREATION_WORKFLOW.md)** – How creators add courses (via Payload admin)
