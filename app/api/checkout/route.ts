import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/amplify-server';
import { findOrCreateCustomer, getMembership, getStripe, siteUrl } from '@/lib/stripe';
import { isPlanId, priceIdFor } from '@/lib/plans';

// フォーム POST を受けて Stripe Checkout(定期課金)へリダイレクトする。
export async function POST(request: Request) {
  const base = siteUrl();
  const redirectTo = (path: string) => NextResponse.redirect(`${base}${path}`, 303);

  const user = await getSessionUser();
  if (!user) return redirectTo('/login');

  const plan = (await request.formData()).get('plan');
  const stripe = getStripe();
  const price = isPlanId(plan) ? priceIdFor(plan) : undefined;
  if (!stripe || !price) return redirectTo('/pricing?notice=unconfigured');

  try {
    // 二重契約の防止
    if ((await getMembership(user)).active) return redirectTo('/account');

    const customer = await findOrCreateCustomer(stripe, user, true);
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: customer!.id,
      line_items: [{ price, quantity: 1 }],
      locale: 'ja',
      success_url: `${base}/account?checkout=success`,
      cancel_url: `${base}/pricing?notice=canceled`,
    });
    return NextResponse.redirect(session.url!, 303);
  } catch (e) {
    console.error('checkout failed', e);
    return redirectTo('/pricing?notice=failed');
  }
}
