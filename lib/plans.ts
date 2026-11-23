// 料金プラン。金額は表示用(仮)。実際の請求額は Stripe の Price で決まります。
export type PlanId = 'monthly' | 'yearly';

export const PLANS: Record<
  PlanId,
  { label: string; priceLabel: string; unit: string; note: string; envKey: string }
> = {
  monthly: {
    label: '月額プラン',
    priceLabel: '¥1,000',
    unit: '/ 月(税込)',
    note: '毎月自動更新。いつでも解約できます。',
    envKey: 'STRIPE_PRICE_MONTHLY',
  },
  yearly: {
    label: '年額プラン',
    priceLabel: '¥10,000',
    unit: '/ 年(税込)',
    note: '2か月分おトク。毎年自動更新。',
    envKey: 'STRIPE_PRICE_YEARLY',
  },
};

export const isPlanId = (v: unknown): v is PlanId => v === 'monthly' || v === 'yearly';

export const priceIdFor = (plan: PlanId) => process.env[PLANS[plan].envKey];
