import Link from 'next/link';
import PageShell from '@/components/PageShell';
import { getSessionUser } from '@/lib/amplify-server';
import { getMembership } from '@/lib/stripe';
import { PLANS, type PlanId } from '@/lib/plans';

export const dynamic = 'force-dynamic';
export const metadata = { title: '料金プラン | e-marimari' };

const MESSAGES: Record<string, string> = {
  unconfigured: '決済の設定がまだ完了していません。しばらくお待ちください。',
  failed: '決済ページの作成に失敗しました。時間をおいて再度お試しください。',
  canceled: 'お申し込みはキャンセルされました。',
};

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  const user = await getSessionUser();
  const membership = user ? await getMembership(user) : null;

  return (
    <PageShell>
      <h1 className="text-4xl font-extrabold text-[#ff2e63] text-center mb-3">料金プラン</h1>
      <p className="text-center text-gray-600 mb-10">会員になると、限定コンテンツをご覧いただけます。</p>

      {notice && MESSAGES[notice] && (
        <p className="max-w-xl mx-auto mb-8 p-4 rounded-xl bg-[#fff0f5] border-2 border-[#ff7eb3] font-bold text-center">
          {MESSAGES[notice]}
        </p>
      )}

      {membership?.active && (
        <p className="max-w-xl mx-auto mb-8 p-4 rounded-xl bg-[#e0ffff] border-2 border-[#08d9d6] font-bold text-center">
          現在ご契約中です。変更・解約は<Link href="/account" className="underline text-[#ff2e63]">マイページ</Link>から行えます。
        </p>
      )}

      <div className="grid gap-8 md:grid-cols-2 max-w-3xl mx-auto">
        {(Object.keys(PLANS) as PlanId[]).map((id, i) => {
          const p = PLANS[id];
          const color = i === 0 ? '#08d9d6' : '#ff2e63';
          return (
            <section
              key={id}
              style={{ borderColor: color, boxShadow: `6px 6px 0 ${color}` }}
              className="bg-white border-2 rounded-2xl p-8 flex flex-col"
            >
              <h2 className="text-xl font-bold mb-2" style={{ color }}>{p.label}</h2>
              <p className="text-4xl font-extrabold mb-1">
                {p.priceLabel} <span className="text-sm font-bold text-gray-400">{p.unit}</span>
              </p>
              <p className="text-sm text-gray-600 mb-6 flex-1">{p.note}</p>
              {membership?.active ? null : user ? (
                <form action="/api/checkout" method="post">
                  <input type="hidden" name="plan" value={id} />
                  <button
                    className="w-full text-white font-bold py-3 rounded-full hover:opacity-90 transition"
                    style={{ background: color }}
                  >
                    このプランで申し込む
                  </button>
                </form>
              ) : (
                <Link
                  href="/login"
                  className="block text-center text-white font-bold py-3 rounded-full hover:opacity-90 transition"
                  style={{ background: color }}
                >
                  ログインして申し込む
                </Link>
              )}
            </section>
          );
        })}
      </div>
      <p className="text-center text-xs text-gray-500 mt-8">
        お支払いは Stripe の安全な決済ページで行われます。カード情報は当サイトには保存されません。
      </p>
    </PageShell>
  );
}
