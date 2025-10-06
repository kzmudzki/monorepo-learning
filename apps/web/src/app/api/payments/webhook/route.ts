import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { fetchFromPayload } from '@/lib/payload';
import Stripe from 'stripe';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    // 1. Verify Stripe webhook signature
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  // 2. Handle the checkout.session.completed event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;

    try {
      // 3. Create purchase record in Payload CMS
      await fetchFromPayload('/purchases', {
        method: 'POST',
        body: JSON.stringify({
          user: session.metadata?.userId,
          course: session.metadata?.courseId,
          amount: (session.amount_total || 0) / 100, // Convert from cents
          stripePaymentId: session.payment_intent as string,
          status: 'completed',
        }),
      });

      console.log('✅ Purchase recorded successfully:', session.id);

      // 4. TODO: Send confirmation email to user
    } catch (error: any) {
      console.error('❌ Failed to create purchase record:', error);
      // Don't return error to Stripe - we'll retry via Stripe dashboard
    }
  }

  return NextResponse.json({ received: true });
}

