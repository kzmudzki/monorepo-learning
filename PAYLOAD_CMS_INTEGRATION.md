# Payload CMS Integration – Course Management System

## Overview

This document explains how **Payload CMS** is integrated into the platform for course creation and management. Payload provides a powerful, code-first headless CMS with a beautiful admin panel out of the box.

---

## Table of Contents

1. [Why Payload CMS?](#why-payload-cms)
2. [Architecture Overview](#architecture-overview)
3. [Payload Collections Schema](#payload-collections-schema)
4. [User Workflow](#user-workflow)
5. [Integration with Next.js Frontend](#integration-with-nextjs-frontend)
6. [Payment Integration](#payment-integration)
7. [Video Streaming Integration](#video-streaming-integration)
8. [Access Control & Roles](#access-control--roles)
9. [Deployment](#deployment)

---

## Why Payload CMS?

### Key Benefits

✅ **Built-in Admin Panel** – No need to build creator/admin interfaces from scratch
✅ **TypeScript-First** – Full type safety across your entire stack
✅ **Flexible Access Control** – Built-in role-based permissions
✅ **File Upload Handling** – Built-in support for images and file uploads
✅ **Custom Hooks & Endpoints** – Extend functionality easily
✅ **Built on Express** – Easy to integrate with existing Node.js infrastructure
✅ **MongoDB or PostgreSQL** – Choose your preferred database
✅ **GraphQL & REST APIs** – Both available out of the box

### What Payload Replaces

| Previously Planned             | Now Handled by Payload           |
| ------------------------------ | -------------------------------- |
| Custom NestJS course endpoints | Payload Collections API          |
| Custom admin panel UI          | Payload Admin Panel              |
| Custom creator dashboard       | Payload Admin Panel (role-based) |
| Manual file upload handling    | Payload Upload Collections       |
| Custom content approval flow   | Payload Hooks & Workflows        |

### What We Still Need Custom API For

We can use **Next.js API Routes** for these (no need for separate NestJS backend!):

- ✅ **Payment processing** (Stripe integration)
- ✅ **Video streaming** (Cloudflare Stream integration)
- ✅ **Signed video URLs** (access control)
- ✅ **Purchase verification** (check if user owns course)

**Note:** Authentication is handled by Payload CMS's built-in auth system!

---

## Architecture Overview

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Next.js App                             │
│  • Frontend (public pages)                                  │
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

**Simplified!** No separate custom API server needed - Next.js handles it all.

---

## Payload Collections Schema

### Collection Structure

```
payload/collections/
├── Users.ts              # Users with roles (user, creator, admin)
├── Courses.ts            # Course content and metadata
├── Videos.ts             # Video lessons within courses
├── Purchases.ts          # Purchase records (user + course)
├── Categories.ts         # Course categories
└── Media.ts              # Uploaded images/thumbnails
```

---

### 1. Users Collection

```typescript
// payload/collections/Users.ts
import { CollectionConfig } from 'payload/types';

export const Users: CollectionConfig = {
	slug: 'users',
	auth: true, // Enables authentication
	admin: {
		useAsTitle: 'email',
	},
	access: {
		read: () => true,
		create: () => true,
		update: ({ req: { user } }) => {
			// Users can update their own profile
			if (user.role === 'admin') return true;
			return {
				id: {
					equals: user.id,
				},
			};
		},
	},
	fields: [
		{
			name: 'name',
			type: 'text',
			required: true,
		},
		{
			name: 'role',
			type: 'select',
			required: true,
			defaultValue: 'user',
			options: [
				{ label: 'User', value: 'user' },
				{ label: 'Creator', value: 'creator' },
				{ label: 'Admin', value: 'admin' },
			],
		},
		{
			name: 'stripeCustomerId',
			type: 'text',
			admin: {
				readOnly: true,
			},
		},
	],
};
```

---

### 2. Courses Collection

```typescript
// payload/collections/Courses.ts
import { CollectionConfig } from 'payload/types';

export const Courses: CollectionConfig = {
	slug: 'courses',
	admin: {
		useAsTitle: 'title',
		defaultColumns: ['title', 'creator', 'status', 'price'],
	},
	access: {
		// Public can read approved courses
		read: ({ req: { user } }) => {
			if (user?.role === 'admin') return true;

			// Creators can read their own courses
			if (user?.role === 'creator') {
				return {
					or: [{ status: { equals: 'approved' } }, { creator: { equals: user.id } }],
				};
			}

			// Public can only read approved courses
			return {
				status: { equals: 'approved' },
			};
		},

		// Only creators and admins can create
		create: ({ req: { user } }) => {
			return user?.role === 'creator' || user?.role === 'admin';
		},

		// Creators can update their own, admins can update all
		update: ({ req: { user } }) => {
			if (user?.role === 'admin') return true;
			if (user?.role === 'creator') {
				return {
					creator: { equals: user.id },
				};
			}
			return false;
		},
	},
	fields: [
		{
			name: 'title',
			type: 'text',
			required: true,
			minLength: 5,
			maxLength: 100,
		},
		{
			name: 'slug',
			type: 'text',
			required: true,
			unique: true,
			admin: {
				description: 'URL-friendly identifier',
			},
		},
		{
			name: 'description',
			type: 'richText',
			required: true,
		},
		{
			name: 'shortDescription',
			type: 'textarea',
			required: true,
			maxLength: 200,
			admin: {
				description: 'Short summary for course cards',
			},
		},
		{
			name: 'thumbnail',
			type: 'upload',
			relationTo: 'media',
			required: true,
		},
		{
			name: 'price',
			type: 'number',
			required: true,
			min: 0,
			max: 9999,
			admin: {
				description: 'Price in USD',
			},
		},
		{
			name: 'category',
			type: 'relationship',
			relationTo: 'categories',
			required: true,
		},
		{
			name: 'difficulty',
			type: 'select',
			options: [
				{ label: 'Beginner', value: 'beginner' },
				{ label: 'Intermediate', value: 'intermediate' },
				{ label: 'Advanced', value: 'advanced' },
			],
		},
		{
			name: 'creator',
			type: 'relationship',
			relationTo: 'users',
			required: true,
			admin: {
				readOnly: true,
			},
			hooks: {
				beforeChange: [
					({ req, data }) => {
						// Auto-assign current user as creator
						if (!data.creator && req.user) {
							return req.user.id;
						}
						return data.creator;
					},
				],
			},
		},
		{
			name: 'videos',
			type: 'array',
			fields: [
				{
					name: 'video',
					type: 'relationship',
					relationTo: 'videos',
					required: true,
				},
			],
		},
		{
			name: 'status',
			type: 'select',
			required: true,
			defaultValue: 'draft',
			options: [
				{ label: 'Draft', value: 'draft' },
				{ label: 'Pending Review', value: 'pending' },
				{ label: 'Approved', value: 'approved' },
				{ label: 'Rejected', value: 'rejected' },
			],
			admin: {
				description: 'Course approval status',
			},
		},
		{
			name: 'rejectionReason',
			type: 'textarea',
			admin: {
				condition: (data) => data.status === 'rejected',
				description: 'Reason for rejection (visible to creator)',
			},
		},
		{
			name: 'whatYouWillLearn',
			type: 'array',
			fields: [
				{
					name: 'item',
					type: 'text',
					required: true,
				},
			],
			admin: {
				description: 'Key takeaways from this course',
			},
		},
		{
			name: 'totalDuration',
			type: 'number',
			admin: {
				readOnly: true,
				description: 'Total duration in seconds (auto-calculated)',
			},
		},
	],
	hooks: {
		beforeChange: [
			async ({ data, req, operation }) => {
				// Auto-calculate total duration
				if (data.videos && data.videos.length > 0) {
					const videoIds = data.videos.map((v: any) => v.video);
					const videos = await req.payload.find({
						collection: 'videos',
						where: {
							id: { in: videoIds },
						},
					});

					data.totalDuration = videos.docs.reduce((sum: number, video: any) => sum + (video.duration || 0), 0);
				}

				return data;
			},
		],

		afterChange: [
			async ({ doc, operation, req }) => {
				// Send email notification when status changes
				if (operation === 'update' && doc.status === 'approved') {
					// TODO: Send approval email to creator
					console.log(`Course "${doc.title}" approved`);
				}

				if (operation === 'update' && doc.status === 'rejected') {
					// TODO: Send rejection email with reason
					console.log(`Course "${doc.title}" rejected: ${doc.rejectionReason}`);
				}
			},
		],
	},
};
```

---

### 3. Videos Collection

```typescript
// payload/collections/Videos.ts
import { CollectionConfig } from 'payload/types';

export const Videos: CollectionConfig = {
	slug: 'videos',
	admin: {
		useAsTitle: 'title',
	},
	access: {
		read: ({ req: { user } }) => {
			// Admins can see all
			if (user?.role === 'admin') return true;

			// Creators can see their own videos
			if (user?.role === 'creator') {
				return {
					uploadedBy: { equals: user.id },
				};
			}

			// Public cannot directly access videos collection
			return false;
		},
		create: ({ req: { user } }) => {
			return user?.role === 'creator' || user?.role === 'admin';
		},
	},
	fields: [
		{
			name: 'title',
			type: 'text',
			required: true,
			minLength: 3,
			maxLength: 100,
		},
		{
			name: 'description',
			type: 'textarea',
		},
		{
			name: 'cloudflareVideoId',
			type: 'text',
			required: true,
			unique: true,
			admin: {
				description: 'Cloudflare Stream video ID',
			},
		},
		{
			name: 'duration',
			type: 'number',
			admin: {
				description: 'Duration in seconds',
			},
		},
		{
			name: 'thumbnail',
			type: 'text',
			admin: {
				description: 'Auto-generated by Cloudflare Stream',
				readOnly: true,
			},
		},
		{
			name: 'uploadedBy',
			type: 'relationship',
			relationTo: 'users',
			required: true,
			admin: {
				readOnly: true,
			},
			hooks: {
				beforeChange: [
					({ req, data }) => {
						if (!data.uploadedBy && req.user) {
							return req.user.id;
						}
						return data.uploadedBy;
					},
				],
			},
		},
		{
			name: 'processingStatus',
			type: 'select',
			defaultValue: 'processing',
			options: [
				{ label: 'Processing', value: 'processing' },
				{ label: 'Ready', value: 'ready' },
				{ label: 'Error', value: 'error' },
			],
		},
	],
};
```

---

### 4. Purchases Collection

```typescript
// payload/collections/Purchases.ts
import { CollectionConfig } from 'payload/types';

export const Purchases: CollectionConfig = {
	slug: 'purchases',
	admin: {
		useAsTitle: 'id',
		defaultColumns: ['user', 'course', 'amount', 'status', 'createdAt'],
	},
	access: {
		read: ({ req: { user } }) => {
			if (user?.role === 'admin') return true;

			// Users can only see their own purchases
			return {
				user: { equals: user?.id },
			};
		},
		create: () => false, // Only created via Stripe webhook
		update: () => false, // Immutable
		delete: ({ req: { user } }) => user?.role === 'admin', // Only admins can delete (refunds)
	},
	fields: [
		{
			name: 'user',
			type: 'relationship',
			relationTo: 'users',
			required: true,
		},
		{
			name: 'course',
			type: 'relationship',
			relationTo: 'courses',
			required: true,
		},
		{
			name: 'amount',
			type: 'number',
			required: true,
			admin: {
				description: 'Amount paid in USD',
			},
		},
		{
			name: 'stripePaymentId',
			type: 'text',
			required: true,
			unique: true,
		},
		{
			name: 'status',
			type: 'select',
			required: true,
			options: [
				{ label: 'Pending', value: 'pending' },
				{ label: 'Completed', value: 'completed' },
				{ label: 'Failed', value: 'failed' },
				{ label: 'Refunded', value: 'refunded' },
			],
		},
	],
	timestamps: true,
};
```

---

### 5. Categories Collection

```typescript
// payload/collections/Categories.ts
import { CollectionConfig } from 'payload/types';

export const Categories: CollectionConfig = {
	slug: 'categories',
	admin: {
		useAsTitle: 'name',
	},
	access: {
		read: () => true,
		create: ({ req: { user } }) => user?.role === 'admin',
		update: ({ req: { user } }) => user?.role === 'admin',
		delete: ({ req: { user } }) => user?.role === 'admin',
	},
	fields: [
		{
			name: 'name',
			type: 'text',
			required: true,
			unique: true,
		},
		{
			name: 'slug',
			type: 'text',
			required: true,
			unique: true,
		},
		{
			name: 'description',
			type: 'textarea',
		},
	],
};
```

---

### 6. Media Collection (Images/Thumbnails)

```typescript
// payload/collections/Media.ts
import { CollectionConfig } from 'payload/types';

export const Media: CollectionConfig = {
	slug: 'media',
	upload: {
		staticURL: '/media',
		staticDir: 'media', // Local storage (or configure S3)
		imageSizes: [
			{
				name: 'thumbnail',
				width: 400,
				height: 300,
				position: 'centre',
			},
			{
				name: 'card',
				width: 768,
				height: 432,
				position: 'centre',
			},
			{
				name: 'hero',
				width: 1920,
				height: 1080,
				position: 'centre',
			},
		],
		adminThumbnail: 'thumbnail',
		mimeTypes: ['image/*'],
	},
	access: {
		read: () => true,
	},
	fields: [
		{
			name: 'alt',
			type: 'text',
			required: true,
		},
	],
};
```

---

## User Workflow

### For Creators (Course Creation)

1. **Login to Payload Admin Panel**

   - URL: `https://yoursite.com/admin`
   - Login with creator credentials

2. **Create New Course**

   - Navigate to "Courses" collection
   - Click "Create New"
   - Fill in course details:
     - Title, description, price
     - Upload thumbnail (handled by Payload Media collection)
     - Select category
     - Set difficulty level

3. **Upload Videos**

   - First, upload videos to "Videos" collection:
     - Title and description
     - Cloudflare Video ID (from custom endpoint)
   - Then, add videos to course in order

4. **Submit for Review**

   - Change status from "Draft" to "Pending Review"
   - Admin receives notification

5. **Admin Reviews**
   - Admin changes status to "Approved" or "Rejected"
   - If rejected, admin adds rejection reason
   - Creator receives email notification

---

### For Admins

1. **Review Pending Courses**

   - Login to Payload admin: `/admin`
   - Navigate to Courses
   - Filter by status = "Pending Review"

2. **Preview Course**

   - Open course
   - Review all fields and videos
   - Can watch video previews (if integrated)

3. **Approve or Reject**

   - Change status to "Approved" or "Rejected"
   - If rejecting, add reason in "Rejection Reason" field
   - Save course

4. **Manage Users**
   - Promote users to "Creator" role
   - Ban users if needed
   - View purchase history

---

## Integration with Next.js Frontend

### Fetching Courses from Payload

```typescript
// lib/payload.ts
const PAYLOAD_URL = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';

export async function getCourses(filters?: { category?: string; difficulty?: string; search?: string }) {
	const params = new URLSearchParams();

	// Only fetch approved courses
	params.append('where[status][equals]', 'approved');

	if (filters?.category) {
		params.append('where[category][equals]', filters.category);
	}

	if (filters?.difficulty) {
		params.append('where[difficulty][equals]', filters.difficulty);
	}

	if (filters?.search) {
		params.append('where[title][contains]', filters.search);
	}

	const response = await fetch(`${PAYLOAD_URL}/api/courses?${params}`, {
		next: { revalidate: 300 }, // Revalidate every 5 minutes
	});

	return response.json();
}

export async function getCourse(slug: string) {
	const response = await fetch(
		`${PAYLOAD_URL}/api/courses?where[slug][equals]=${slug}&where[status][equals]=approved`,
		{
			next: { revalidate: 300 },
		}
	);

	const data = await response.json();
	return data.docs[0];
}

export async function getUserPurchases(userId: string, token: string) {
	const response = await fetch(`${PAYLOAD_URL}/api/purchases?where[user][equals]=${userId}`, {
		headers: {
			Authorization: `JWT ${token}`,
		},
		cache: 'no-store', // Always fetch fresh
	});

	return response.json();
}
```

---

### Example: Course Listing Page

```typescript
// app/courses/page.tsx
import { getCourses } from '@/lib/payload';
import CourseCard from '@/components/CourseCard';

export default async function CoursesPage() {
	const { docs: courses } = await getCourses();

	return (
		<div>
			<h1>Browse Courses</h1>
			<div className='grid grid-cols-3 gap-6'>
				{courses.map((course) => (
					<CourseCard
						key={course.id}
						course={course}
					/>
				))}
			</div>
		</div>
	);
}
```

---

### Example: Course Detail Page

```typescript
// app/courses/[slug]/page.tsx
import { getCourse } from '@/lib/payload';
import PurchaseButton from '@/components/PurchaseButton';

export default async function CourseDetailPage({ params }: { params: { slug: string } }) {
	const course = await getCourse(params.slug);

	if (!course) {
		return <div>Course not found</div>;
	}

	return (
		<div>
			<h1>{course.title}</h1>
			<img
				src={course.thumbnail.url}
				alt={course.thumbnail.alt}
			/>
			<p>{course.shortDescription}</p>
			<div dangerouslySetInnerHTML={{ __html: course.description }} />

			<h2>What You'll Learn</h2>
			<ul>
				{course.whatYouWillLearn?.map((item: any, i: number) => (
					<li key={i}>{item.item}</li>
				))}
			</ul>

			<h2>Course Content</h2>
			<ul>
				{course.videos.map((videoItem: any, i: number) => (
					<li key={i}>
						Lesson {i + 1}: {videoItem.video.title}
					</li>
				))}
			</ul>

			<PurchaseButton
				courseId={course.id}
				price={course.price}
			/>
		</div>
	);
}
```

---

## Payment Integration

### Custom Payment Endpoint (Next.js API Routes)

Since Payload doesn't handle payments, create a Next.js API route:

```typescript
// app/api/payments/checkout/route.ts
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
	apiVersion: '2023-10-16',
});

const PAYLOAD_URL = process.env.PAYLOAD_URL || 'http://localhost:3000';

export async function POST(req: NextRequest) {
	const { courseId } = await req.json();

	// 1. Fetch course from Payload to get price
	const course = await fetch(`${PAYLOAD_URL}/api/courses/${courseId}`).then((r) => r.json());

	if (!course) {
		return NextResponse.json({ error: 'Course not found' }, { status: 404 });
	}

	// 2. Create Stripe checkout session
	const session = await stripe.checkout.sessions.create({
		line_items: [
			{
				price_data: {
					currency: 'usd',
					product_data: {
						name: course.title,
						images: [course.thumbnail?.url],
					},
					unit_amount: Math.round(course.price * 100),
				},
				quantity: 1,
			},
		],
		mode: 'payment',
		success_url: `${process.env.NEXT_PUBLIC_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
		cancel_url: `${process.env.NEXT_PUBLIC_URL}/courses/${course.slug}`,
		metadata: {
			courseId: course.id,
			userId: 'user-id-from-session', // Get from auth
		},
	});

	// 3. Return checkout URL
	return NextResponse.json({ url: session.url });
}
```

---

### Stripe Webhook (Create Purchase in Payload)

```typescript
// app/api/payments/webhook/route.ts
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
	apiVersion: '2023-10-16',
});

const PAYLOAD_URL = process.env.PAYLOAD_URL || 'http://localhost:3000';

export async function POST(req: NextRequest) {
	const body = await req.text();
	const signature = req.headers.get('stripe-signature')!;

	let event: Stripe.Event;

	try {
		// 1. Verify Stripe signature
		event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
	} catch (err: any) {
		return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
	}

	// 2. Handle the checkout.session.completed event
	if (event.type === 'checkout.session.completed') {
		const session = event.data.object as Stripe.Checkout.Session;

		// 3. Create purchase record in Payload
		await fetch(`${PAYLOAD_URL}/api/purchases`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `users API-Key ${process.env.PAYLOAD_API_KEY}`, // Admin API key
			},
			body: JSON.stringify({
				user: session.metadata?.userId,
				course: session.metadata?.courseId,
				amount: session.amount_total! / 100,
				stripePaymentId: session.payment_intent,
				status: 'completed',
			}),
		});

		// 4. TODO: Send confirmation email
		console.log('Purchase completed:', session.id);
	}

	return NextResponse.json({ received: true });
}
```

---

## Video Streaming Integration

### Custom Video Upload Endpoint (Next.js API Route)

```typescript
// app/api/videos/upload-url/route.ts
import { NextRequest, NextResponse } from 'next/server';

const CLOUDFLARE_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID!;
const CLOUDFLARE_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN!;

export async function POST(req: NextRequest) {
	// TODO: Verify user is authenticated and has creator role

	// 1. Get Cloudflare Stream upload URL
	const response = await fetch(
		`https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/stream/direct_upload`,
		{
			method: 'POST',
			headers: {
				Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				maxDurationSeconds: 3600, // 1 hour max
			}),
		}
	);

	const data = await response.json();

	// 2. Return upload URL and video ID
	return NextResponse.json({
		uploadUrl: data.result.uploadURL,
		videoId: data.result.uid,
	});
}
```

---

### After Upload: Create Video in Payload

```typescript
// Frontend: After Cloudflare upload completes
const videoData = {
	title: 'Lesson 1: Chain Stitch',
	description: 'Learn the basic chain stitch',
	cloudflareVideoId: videoId,
	duration: 0, // Will be updated by webhook
	uploadedBy: currentUser.id,
	processingStatus: 'processing',
};

await fetch(`${PAYLOAD_URL}/api/videos`, {
	method: 'POST',
	headers: {
		'Content-Type': 'application/json',
		Authorization: `JWT ${token}`,
	},
	body: JSON.stringify(videoData),
});
```

---

### Video Streaming Endpoint (Access Control)

```typescript
// app/api/videos/[videoId]/stream/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createHash, createHmac } from 'crypto';

const PAYLOAD_URL = process.env.PAYLOAD_URL || 'http://localhost:3000';
const CLOUDFLARE_STREAM_SIGNING_KEY = process.env.CLOUDFLARE_STREAM_SIGNING_KEY!;

export async function GET(req: NextRequest, { params }: { params: { videoId: string } }) {
	const { videoId } = params;

	// TODO: Get userId from session/auth
	const userId = 'current-user-id';

	// 1. Get video from Payload
	const video = await fetch(`${PAYLOAD_URL}/api/videos/${videoId}`).then((r) => r.json());

	if (!video) {
		return NextResponse.json({ error: 'Video not found' }, { status: 404 });
	}

	// 2. Find which course contains this video
	const coursesResponse = await fetch(`${PAYLOAD_URL}/api/courses?where[videos.video][equals]=${videoId}&depth=0`).then(
		(r) => r.json()
	);

	const course = coursesResponse.docs[0];

	if (!course) {
		return NextResponse.json({ error: 'Course not found' }, { status: 404 });
	}

	// 3. Check if user purchased the course
	const purchasesResponse = await fetch(
		`${PAYLOAD_URL}/api/purchases?where[user][equals]=${userId}&where[course][equals]=${course.id}&where[status][equals]=completed`
	).then((r) => r.json());

	if (purchasesResponse.docs.length === 0) {
		return NextResponse.json({ error: 'You must purchase this course first' }, { status: 403 });
	}

	// 4. Generate signed Cloudflare Stream URL (expires in 1 hour)
	const videoIdFromCF = video.cloudflareVideoId;
	const expiresAt = Math.floor(Date.now() / 1000) + 3600; // 1 hour

	// Create signature for Cloudflare Stream signed URLs
	const signature = createHmac('sha256', CLOUDFLARE_STREAM_SIGNING_KEY)
		.update(`${videoIdFromCF}${expiresAt}`)
		.digest('base64url');

	const signedUrl = `https://customer-${process.env.CLOUDFLARE_CUSTOMER_CODE}.cloudflarestream.com/${videoIdFromCF}/manifest/video.m3u8?token=${signature}&exp=${expiresAt}`;

	return NextResponse.json({ streamUrl: signedUrl });
}
```

---

## Access Control & Roles

### Payload Built-in Roles

| Role        | Can Create Courses | Can Approve Courses | Can See All Courses | Can Manage Users |
| ----------- | ------------------ | ------------------- | ------------------- | ---------------- |
| **User**    | ❌                 | ❌                  | Only approved       | ❌               |
| **Creator** | ✅                 | ❌                  | Own + approved      | ❌               |
| **Admin**   | ✅                 | ✅                  | All                 | ✅               |

### Custom Access Control Logic

Already implemented in the collection configs above using Payload's `access` property.

---

## Deployment

### Option 1: Payload + Next.js (Same Server)

```
project/
├── app/                  # Next.js app
├── payload.config.ts     # Payload config
├── collections/          # Payload collections
└── server.ts             # Combined Express + Next.js server
```

**Deployment:** Deploy to Railway, Render, or Fly.io

---

### Option 2: Payload Separate (Recommended)

```
Backend (Payload):
  - Deploy to Railway/Render/Fly.io
  - URL: https://api.yoursite.com
  - Admin: https://api.yoursite.com/admin

Frontend (Next.js):
  - Deploy to Vercel
  - URL: https://yoursite.com
  - Fetches from Payload REST API
```

---

## Environment Variables

```env
# Payload
PAYLOAD_SECRET=your-secret-key
DATABASE_URI=postgresql://...  # or MongoDB
PAYLOAD_PUBLIC_SERVER_URL=https://api.yoursite.com

# Custom API (Payments & Videos)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
CLOUDFLARE_ACCOUNT_ID=...
CLOUDFLARE_API_TOKEN=...

# Next.js Frontend
NEXT_PUBLIC_PAYLOAD_URL=https://api.yoursite.com
NEXT_PUBLIC_API_URL=https://custom-api.yoursite.com
```

---

## Implementation Checklist

### Payload Setup

- [ ] Install Payload CMS
- [ ] Configure database (PostgreSQL or MongoDB)
- [ ] Create all collections (Users, Courses, Videos, etc.)
- [ ] Set up access control rules
- [ ] Configure file uploads (local or S3)
- [ ] Deploy Payload backend

### Next.js API Routes (Payments & Videos)

- [ ] Create Stripe checkout route (`app/api/payments/checkout/route.ts`)
- [ ] Create Stripe webhook handler (`app/api/payments/webhook/route.ts`)
- [ ] Create video upload route (`app/api/videos/upload-url/route.ts`)
- [ ] Create video streaming route (`app/api/videos/[id]/stream/route.ts`)
- [ ] Add authentication middleware to protect routes

### Next.js Frontend

- [ ] Create Payload API client functions
- [ ] Build course listing page
- [ ] Build course detail page
- [ ] Build purchase flow
- [ ] Build user dashboard (purchased courses)
- [ ] Build video player component

### Testing

- [ ] Test course creation flow in Payload admin
- [ ] Test approval workflow
- [ ] Test purchase flow end-to-end
- [ ] Test video streaming with access control
- [ ] Test role-based permissions

---

## Summary

**What Payload Handles:**

- ✅ Course content management (CRUD)
- ✅ Admin panel UI (built-in)
- ✅ Creator interface (built-in)
- ✅ User management
- ✅ File uploads (thumbnails)
- ✅ Access control & roles
- ✅ Content approval workflow

**What Next.js API Routes Handle:**

- ✅ Payment processing (Stripe) - `app/api/payments/*`
- ✅ Video uploads (Cloudflare Stream) - `app/api/videos/upload-url/*`
- ✅ Video streaming (signed URLs) - `app/api/videos/[id]/stream/*`
- ✅ Purchase verification (check access)
- ✅ Any other custom business logic

**Result:** A powerful, production-ready course platform with minimal custom code! 🎉
