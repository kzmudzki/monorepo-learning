# 🧶 Crochet Courses Platform – Documentation

## Overview

This repository contains the complete technical documentation for building a **crochet courses platform** (online course-selling application). The architecture leverages **Payload CMS** for content management, significantly reducing development time while maintaining full customization capabilities.

---

## 📚 Documentation Files

### 🆕 [ARCHITECTURE_SUMMARY.md](./ARCHITECTURE_SUMMARY.md) ⭐ **START HERE**

**Simplified architecture overview - Why we DON'T need NestJS!**

This document explains our final, simplified architecture using **Next.js API Routes** instead of a separate backend server. Much simpler, cheaper, and faster to build!

---

### 1. [TECH_STACK_PROPOSAL.md](./TECH_STACK_PROPOSAL.md)

**Complete technical architecture and stack proposal**

Covers:

- Full technology stack overview (Frontend, CMS, Backend, Database)
- Payload CMS integration architecture
- Database schema with Prisma
- Project structure (monorepo with Turborepo)
- Feature breakdown
- Security & scalability best practices
- MVP implementation roadmap (10 weeks)
- Cost estimates (~$50-100/month)

**Start here** for the complete technical overview.

---

### 2. [PAYLOAD_CMS_INTEGRATION.md](./PAYLOAD_CMS_INTEGRATION.md)

**Detailed Payload CMS setup and integration guide**

Covers:

- Why Payload CMS? (saves 4-6 weeks of development)
- Complete collection schemas (Users, Courses, Videos, Purchases, etc.)
- User workflows (creators and admins)
- Integration with Next.js frontend
- Payment integration (Stripe)
- Video streaming integration (Cloudflare Stream)
- Access control and role-based permissions
- Deployment strategies

**Read this** to understand how course creation and management works.

---

### 3. [COURSE_CREATION_WORKFLOW.md](./COURSE_CREATION_WORKFLOW.md)

**Step-by-step course creation process**

Covers:

- Creator user flow (login to Payload admin → create course → submit for review)
- Database schema details
- API endpoints (both Payload and custom)
- Frontend components structure
- File upload flows (thumbnails and videos)
- Admin approval process
- Edge cases and validation rules
- Implementation checklists

**Read this** for detailed course creation workflows.

---

### 4. [FAQ.md](./FAQ.md)

**Frequently Asked Questions**

Answers common questions about:

- React Query vs Next.js Server Components
- Backend architecture (why Payload CMS + Custom API)
- Commerce tools (why not Shopify?)
- Authentication options (Auth0, Clerk, custom JWT)
- Monorepo vs separate repos
- Supabase alternatives
- Docker requirements
- Mobile app considerations
- Cost comparisons and recommendations

**Read this** for quick answers to architectural decisions.

---

## 🎯 Quick Start Guide

### Recommended Stack (Updated)

```
Frontend:     Next.js 14 (App Router + API Routes)
CMS:          Payload CMS (Content + Admin Panel)
Database:     PostgreSQL (or MongoDB)
Auth:         Payload Auth (built-in)
Payments:     Stripe Checkout (via Next.js API routes)
Videos:       Cloudflare Stream (via Next.js API routes)
Storage:      Payload Upload Collections (or AWS S3)
Deployment:   Vercel (Next.js) + Railway (Payload CMS)
```

**Simplified!** No separate custom backend needed - Next.js API Routes handle payments and videos.

---

## 🚀 Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Next.js App                             │
│  • Frontend (course browsing, video player, checkout)      │
│  • API Routes (payments + video streaming)                  │
└─────────────────┬───────────────────────────────────────────┘
                  │
        ┌─────────┴─────────┬──────────────────┐
        │                   │                  │
        ▼                   ▼                  ▼
┌───────────────┐   ┌──────────────┐   ┌─────────────┐
│  Payload CMS  │   │   Stripe     │   │ Cloudflare  │
│  (Content +   │   │  (Payment    │   │   Stream    │
│   Admin UI)   │   │ Processing)  │   │  (Videos)   │
└───────┬───────┘   └──────────────┘   └─────────────┘
        │
        ▼
  ┌──────────┐
  │PostgreSQL│
  │    or    │
  │ MongoDB  │
  └──────────┘
```

---

## ⚡ Key Benefits of This Architecture

### Why Payload CMS?

| Feature              | Time Saved    | Benefit                               |
| -------------------- | ------------- | ------------------------------------- |
| **Admin Panel UI**   | 2-3 weeks     | Professional interface out of the box |
| **CRUD APIs**        | 1-2 weeks     | Auto-generated REST & GraphQL APIs    |
| **File Uploads**     | 3-5 days      | Built-in upload collections           |
| **Access Control**   | 1 week        | Role-based permissions included       |
| **Content Workflow** | 1 week        | Approval workflows with hooks         |
| **Total Savings**    | **6-8 weeks** | **Focus on core features instead!**   |

---

## 📋 What You Need to Build

### ✅ Payload CMS Handles

- Course content management (CRUD)
- Admin panel UI
- Creator dashboard
- User management with roles
- File uploads (thumbnails)
- Content approval workflow
- REST API auto-generation
- Access control

### ✅ Next.js API Routes Handle

- Payment processing (Stripe) - `app/api/payments/*`
- Video uploads (Cloudflare Stream) - `app/api/videos/upload-url/*`
- Video streaming (signed URLs) - `app/api/videos/[id]/stream/*`
- Purchase verification - check user owns course

### ✅ Next.js Frontend Handles

- Course browsing and search
- Course detail pages
- Video player
- Purchase flow
- User dashboard (purchased courses)

---

## 🛠️ Technology Stack Details

### Frontend

- **Next.js 14** with App Router
- **React Query** for server state
- **Zustand** for client state
- **React Hook Form** + **Zod** for forms
- **TypeScript** throughout

### CMS & Backend

- **Payload CMS** (TypeScript-first headless CMS)
- **Next.js API Routes** (payments/videos endpoints)
- **PostgreSQL** (or MongoDB) database
- No separate backend needed!

### External Services

- **Auth0** or **Clerk** for authentication
- **Stripe** for payments
- **Cloudflare Stream** for video hosting
- **AWS S3** (optional) or Payload uploads for images

### Deployment

- **Vercel** for Next.js frontend
- **Railway** or **Fly.io** for Payload + Custom API
- **GitHub Actions** for CI/CD

---

## 💰 Cost Estimate (After MVP)

For 1,000 active users:

| Service               | Monthly Cost     | Notes                        |
| --------------------- | ---------------- | ---------------------------- |
| Vercel (Next.js)      | $0-20            | Free tier usually sufficient |
| Railway (Payload CMS) | $20-50           | Includes database            |
| Cloudflare Stream     | $5-20            | Usage-based                  |
| Stripe                | 2.9% + $0.30/txn | Transaction fees only        |
| **Total**             | **$25-90/mo**    | Plus transaction fees        |

---

## 📅 Implementation Timeline

### MVP Timeline: 8-10 Weeks (1 Developer)

| Phase                          | Duration  | Tasks                                           |
| ------------------------------ | --------- | ----------------------------------------------- |
| **Phase 1: Foundation**        | Week 1-2  | Setup, database, Payload collections, auth      |
| **Phase 2: Course Management** | Week 3    | Payload admin configuration, content workflow   |
| **Phase 3: Frontend**          | Week 4-5  | Course browsing, detail pages, UI               |
| **Phase 4: Payments**          | Week 6    | Stripe integration, purchase flow               |
| **Phase 5: Videos**            | Week 7    | Cloudflare Stream, video player, access control |
| **Phase 6: Testing & Deploy**  | Week 8-10 | Testing, polish, production deployment          |

**Time Saved with Payload:** 4-6 weeks compared to building everything custom!

---

## 🎓 Learning Resources

### Payload CMS

- [Official Documentation](https://payloadcms.com/docs)
- [Payload Examples](https://github.com/payloadcms/payload/tree/main/examples)
- [TypeScript with Payload](https://payloadcms.com/docs/typescript)

### Next.js

- [Next.js 14 Documentation](https://nextjs.org/docs)
- [App Router Guide](https://nextjs.org/docs/app)
- [Server Components](https://nextjs.org/docs/app/building-your-application/rendering/server-components)

### Stripe Integration

- [Stripe Checkout](https://stripe.com/docs/payments/checkout)
- [Stripe Webhooks](https://stripe.com/docs/webhooks)
- [Testing Stripe](https://stripe.com/docs/testing)

### Cloudflare Stream

- [Stream Documentation](https://developers.cloudflare.com/stream/)
- [Direct Creator Uploads](https://developers.cloudflare.com/stream/uploading-videos/direct-creator-uploads/)
- [Signed URLs](https://developers.cloudflare.com/stream/viewing-videos/securing-your-stream/)

---

## 🤝 Next Steps

1. **Read the technical proposal** – [TECH_STACK_PROPOSAL.md](./TECH_STACK_PROPOSAL.md)
2. **Understand Payload integration** – [PAYLOAD_CMS_INTEGRATION.md](./PAYLOAD_CMS_INTEGRATION.md)
3. **Review course workflow** – [COURSE_CREATION_WORKFLOW.md](./COURSE_CREATION_WORKFLOW.md)
4. **Check FAQs** – [FAQ.md](./FAQ.md) for common questions

Then you're ready to start building! 🚀

---

## 📞 Summary

This documentation provides a complete, production-ready architecture for building a course-selling platform. By leveraging **Payload CMS**, you save **4-6 weeks of development time** while still maintaining full customization and control.

**Key Highlights:**

- ✅ Built-in admin panel (no UI to build!)
- ✅ Type-safe throughout (TypeScript everywhere)
- ✅ Secure video streaming with access control
- ✅ Professional payment flow with Stripe
- ✅ Cost-effective (~$50-100/month)
- ✅ Scalable architecture
- ✅ Developer-friendly

**Focus on what matters:** building an amazing learning experience for crochet enthusiasts! 🧶

---

**License:** This documentation is provided as-is for educational and reference purposes.
