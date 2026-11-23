import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/amplify-server';
import { findOrCreateCustomer, getStripe, siteUrl } from '@/lib/stripe';

// Stripe カスタマーポータル(支払い方法の変更・プラン変更・解約)へ。
export async function POST() {
  const base = siteUrl();
  const user = await getSessionUser();
  const stripe = getStripe();
  if (!user || !stripe) return NextResponse.redirect(`${base}/account`, 303);

  try {
    const customer = await findOrCreateCustomer(stripe, user, false);
    if (!customer) return NextResponse.redirect(`${base}/pricing`, 303);
    const portal = await stripe.billingPortal.sessions.create({
      customer: customer.id,
      return_url: `${base}/account`,
    });
    return NextResponse.redirect(portal.url, 303);
  } catch (e) {
    console.error('portal failed', e);
    return NextResponse.redirect(`${base}/account`, 303);
  }
}
