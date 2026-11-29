import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getPaidPlan } from '@/lib/plans';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-04-10' as any,
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { planId, email, firstName, lastName, country, address, postalCode, city, referral, taxId, companyName } = body;

    const plan = typeof planId === 'string' ? getPaidPlan(planId) : undefined;
    if (!plan) {
      return NextResponse.json({ error: 'Invalid access plan.' }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.create({
      customer_email: email,
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: `Blueprint Academy — ${plan.name}`,
            },
            unit_amount: plan.priceEur * 100,
          },
          quantity: 1,
        },
      ],
      metadata: {
        firstName,
        lastName,
        country,
        address: address || '',
        postalCode: postalCode || '',
        city: city || '',
        referral,
        planId,
        taxId: taxId || '',
        companyName: companyName || '',
      },
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout?plan=${planId}`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
