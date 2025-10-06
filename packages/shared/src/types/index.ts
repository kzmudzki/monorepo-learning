// User Types
export type UserRole = 'user' | 'creator' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

// Course Types
export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  thumbnail?: {
    url: string;
    alt?: string;
  };
  creator: User | string;
  category?: string;
  tags?: string[];
  status: 'draft' | 'published' | 'archived';
  videos?: Video[];
  createdAt: string;
  updatedAt: string;
}

// Video Types
export interface Video {
  id: string;
  title: string;
  description?: string;
  cloudflareVideoId: string;
  duration?: number;
  order: number;
  course: Course | string;
  createdAt: string;
  updatedAt: string;
}

// Purchase Types
export interface Purchase {
  id: string;
  user: User | string;
  course: Course | string;
  amount: number;
  stripePaymentId: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  createdAt: string;
  updatedAt: string;
}

// API Response Types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  docs: T[];
  totalDocs: number;
  limit: number;
  page: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// Stripe Types
export interface StripeCheckoutRequest {
  courseId: string;
}

export interface StripeCheckoutResponse {
  url: string;
}

// Cloudflare Stream Types
export interface CloudflareUploadRequest {
  maxDurationSeconds?: number;
}

export interface CloudflareUploadResponse {
  uploadUrl: string;
  videoId: string;
}

export interface VideoStreamResponse {
  streamUrl: string;
}

