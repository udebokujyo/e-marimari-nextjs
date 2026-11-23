import { redirect } from 'next/navigation';
import PageShell from '@/components/PageShell';
import { getSessionUser } from '@/lib/amplify-server';
import { getMembership } from '@/lib/stripe';

export const dynamic = 'force-dynamic';
export const metadata = { title: '会員限定 | e-marimari' };

export default async function MembersPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  const m = await getMembership(user);
  if (!m.active) redirect('/pricing');

  // TODO: 会員限定コンテンツをここに置く(サイトの種類が決まったら差し替え)
  const items = ['限定コンテンツ 1', '限定コンテンツ 2', '限定コンテンツ 3'];

  return (
    <PageShell>
      <h1 className="text-4xl font-extrabold text-[#ff2e63] mb-2">会員限定コンテンツ</h1>
      <p className="text-gray-600 mb-10">ここは有効な会員だけが見られるページです。</p>
      <div className="grid gap-6 md:grid-cols-3">
        {items.map((t) => (
          <article key={t} className="bg-white border-2 border-[#8338ec] rounded-2xl p-6 shadow-[5px_5px_0_#8338ec]">
            <h2 className="text-xl font-bold text-[#8338ec] mb-3">{t}</h2>
            <p className="text-sm text-gray-600">ここに本文や動画などが入ります。</p>
          </article>
        ))}
      </div>
    </PageShell>
  );
}
