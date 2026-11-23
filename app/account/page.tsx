import Link from 'next/link';
import { redirect } from 'next/navigation';
import PageShell from '@/components/PageShell';
import SignOutButton from '@/components/SignOutButton';
import { getSessionUser } from '@/lib/amplify-server';
import { getMembership } from '@/lib/stripe';
import { PLANS } from '@/lib/plans';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'マイページ | e-marimari' };

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  const { checkout } = await searchParams;
  const m = await getMembership(user);

  return (
    <PageShell>
      <h1 className="text-4xl font-extrabold text-[#ff2e63] mb-8">マイページ</h1>

      {checkout === 'success' && (
        <p className="mb-6 p-4 rounded-xl bg-[#e0ffff] border-2 border-[#08d9d6] font-bold">
          お申し込みありがとうございます！会員コンテンツをご利用いただけます。
        </p>
      )}

      <div className="bg-white border-2 border-[#08d9d6] rounded-2xl p-8 shadow-[6px_6px_0_#08d9d6] max-w-xl space-y-4">
        <p><span className="font-bold text-gray-500 text-sm block">メールアドレス</span>{user.email}</p>
        <p>
          <span className="font-bold text-gray-500 text-sm block">会員ステータス</span>
          {m.active ? (
            <span className="inline-block bg-[#08d9d6] text-white font-bold px-3 py-1 rounded-full text-sm">
              {m.plan ? PLANS[m.plan].label : '有効'}
            </span>
          ) : (
            <span className="inline-block bg-gray-200 text-gray-600 font-bold px-3 py-1 rounded-full text-sm">未契約</span>
          )}
        </p>
        {m.active && m.renewsAt && (
          <p>
            <span className="font-bold text-gray-500 text-sm block">
              {m.cancelAtPeriodEnd ? '利用可能期限(更新されません)' : '次回更新日'}
            </span>
            {m.renewsAt.toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo' })}
          </p>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          {m.active ? (
            <>
              <Link href="/members" className="bg-[#ff2e63] text-white px-6 py-2 rounded-full font-bold hover:opacity-90 transition">
                会員コンテンツへ
              </Link>
              <form action="/api/portal" method="post">
                <button className="border-2 border-[#ff2e63] text-[#ff2e63] px-6 py-2 rounded-full font-bold hover:bg-[#fff0f5] transition">
                  支払い方法の変更・解約
                </button>
              </form>
            </>
          ) : (
            <Link href="/pricing" className="bg-[#ff2e63] text-white px-6 py-2 rounded-full font-bold hover:opacity-90 transition">
              プランを選ぶ
            </Link>
          )}
          <SignOutButton />
        </div>
      </div>
    </PageShell>
  );
}
