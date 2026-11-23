import 'server-only';
import Stripe from 'stripe';
import type { SessionUser } from './amplify-server';

let client: Stripe | null = null;

/** Stripe クライアント。キー未設定なら null(画面側で案内を出す)。 */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return (client ??= new Stripe(key));
}

export const siteUrl = () => (process.env.SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

/**
 * Cognito ユーザーに対応する Stripe 顧客を探す(なければ作る)。
 * 対応関係は顧客の metadata.cognitoSub に保存するので、別のDBは不要。
 */
export async function findOrCreateCustomer(stripe: Stripe, user: SessionUser, create: boolean) {
  const list = await stripe.customers.list({ email: user.email, limit: 20 });
  const found = list.data.find((c) => c.metadata?.cognitoSub === user.sub);
  if (found || !create) return found ?? null;
  return stripe.customers.create({ email: user.email, metadata: { cognitoSub: user.sub } });
}

export type Membership = {
  active: boolean;
  status: string | null;
  plan: 'monthly' | 'yearly' | null;
  renewsAt: Date | null;
  cancelAtPeriodEnd: boolean;
  hasCustomer: boolean;
};

const NONE: Membership = {
  active: false,
  status: null,
  plan: null,
  renewsAt: null,
  cancelAtPeriodEnd: false,
  hasCustomer: false,
};

/** Stripe を唯一の真実として、現在の会員状態を返す。 */
export async function getMembership(user: SessionUser): Promise<Membership> {
  const stripe = getStripe();
  if (!stripe) return NONE;
  const customer = await findOrCreateCustomer(stripe, user, false);
  if (!customer) return NONE;

  const subs = await stripe.subscriptions.list({ customer: customer.id, status: 'all', limit: 10 });
  const current = subs.data.find((s) => s.status === 'active' || s.status === 'trialing');
  if (!current) return { ...NONE, hasCustomer: true };

  const item = current.items.data[0];
  const interval = item?.price.recurring?.interval;
  // 最新の Stripe API では更新日は subscription item 側にある
  const end = item?.current_period_end;
  return {
    active: true,
    status: current.status,
    plan: interval === 'year' ? 'yearly' : 'monthly',
    renewsAt: end ? new Date(end * 1000) : null,
    cancelAtPeriodEnd: current.cancel_at_period_end,
    hasCustomer: true,
  };
}
