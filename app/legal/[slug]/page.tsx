import { notFound } from 'next/navigation';
import PageShell from '@/components/PageShell';

// 公開前に必ず内容を記入してください。下は項目だけの雛形です(法的なアドバイスではありません)。
const PAGES: Record<string, { title: string; rows: [string, string][] }> = {
  tokushoho: {
    title: '特定商取引法に基づく表記',
    rows: [
      ['販売事業者', '【要記入】'],
      ['運営統括責任者', '【要記入】'],
      ['所在地', '【要記入】'],
      ['電話番号', '【要記入】'],
      ['メールアドレス', '【要記入】'],
      ['販売価格', '料金プランのページに表示(税込)'],
      ['商品代金以外の必要料金', '【要記入】'],
      ['お支払い方法', 'クレジットカード(Stripe)'],
      ['お支払い時期', 'お申し込み時、以後は契約期間ごとに自動更新'],
      ['サービス提供時期', 'お支払い完了後すぐ'],
      ['解約・返金について', '【要記入】マイページからいつでも解約可能。返金条件を記載'],
    ],
  },
  terms: {
    title: '利用規約',
    rows: [['本文', '【要記入】会員登録、料金、解約、禁止事項、免責、準拠法などを記載']],
  },
  privacy: {
    title: 'プライバシーポリシー',
    rows: [['本文', '【要記入】取得する情報(メールアドレス等)、利用目的、第三者提供(AWS・Stripe)、問い合わせ先を記載']],
  },
};

export function generateStaticParams() {
  return Object.keys(PAGES).map((slug) => ({ slug }));
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = PAGES[slug];
  if (!page) notFound();
  return (
    <PageShell>
      <h1 className="text-3xl font-extrabold text-[#ff2e63] mb-8">{page.title}</h1>
      <dl className="max-w-3xl divide-y divide-gray-200 border-y border-gray-200">
        {page.rows.map(([k, v]) => (
          <div key={k} className="py-4 md:flex gap-6">
            <dt className="font-bold md:w-56 shrink-0">{k}</dt>
            <dd className="text-gray-700">{v}</dd>
          </div>
        ))}
      </dl>
    </PageShell>
  );
}
