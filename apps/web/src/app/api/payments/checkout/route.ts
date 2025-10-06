import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { fetchFromPayload } from '@/lib/payload';
import type { Course, StripeCheckoutResponse } from '@crochet/shared';

export async function POST(req: NextRequest) {
  try {
    const { courseId } = await req.json();

    if (!courseId) {
      return NextResponse.json({ error: 'Course ID is required' }, { status: 400 });
    }

    // 1. Fetch course from Payload CMS
    const course = await fetchFromPayload<Course>(`/courses/${courseId}`);

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    // 2. TODO: Get user ID from session/auth
    const userId = 'temp-user-id'; // Replace with actual auth

    // 3. Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: course.title,
              description: course.description,
              images: course.thumbnail?.url ? [course.thumbnail.url] : [],
            },
            unit_amount: Math.round(course.price * 100), // Convert to cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_URL}/courses/${course.slug}`,
      metadata: {
        courseId: course.id,
        userId: userId,
      },
    });

    const response: StripeCheckoutResponse = {
      url: session.url!,
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Stripe checkout error:', error);
    return NextResponse.json(
      { error: 'Failed to create checkout session', message: error.message },
      { status: 500 }
    );
  }
}

