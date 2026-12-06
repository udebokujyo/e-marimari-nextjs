import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import CopyButton from './CopyButton';
import { decks, formatDeck } from '../decks';

export const metadata: Metadata = {
  title: '単語カードを取得 | まんま!電子単語帳 | e-marimari',
  description: 'まんま!電子単語帳に取り込める単語カードの一覧です。',
};

const colors = ['#08d9d6', '#ffb703', '#8338ec', '#ff2e63'];

const CardsPage = () => {
  return (
    <div className="min-h-screen bg-white text-[#252a34] font-rounded">
      {/* フォント設定 */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@400;700;800&display=swap');
        .font-rounded { font-family: 'M PLUS Rounded 1c', sans-serif; }
      `}</style>

      {/* --- Header --- */}
      <Header />

      {/* --- Hero Section --- */}
      <section className="bg-gradient-to-r from-[#ff2e63] via-[#ff7eb3] to-[#08d9d6] text-white pt-12 pb-16 rounded-b-[40px] md:rounded-b-[60px] shadow-lg relative overflow-hidden">
        <div className="absolute top-[-50px] left-[-50px] w-40 h-40 bg-white opacity-20 rounded-full blur-2xl animate-pulse"></div>

        <div className="container mx-auto px-4 max-w-5xl relative z-10">
          <Link href="/app/tangocho" className="inline-flex items-center gap-2 bg-white text-[#ff2e63] px-5 py-2 rounded-full font-bold shadow-[0_3px_0_#ff7eb3] hover:translate-y-0.5 hover:shadow-none active:translate-y-0.5 active:shadow-none transition-all mb-8">
            <ArrowLeft className="w-5 h-5" strokeWidth={3} />
            まんま!電子単語帳へ
          </Link>
          <div className="text-center">
            <h1 className="text-3xl md:text-5xl font-extrabold mb-4 drop-shadow-md">単語カードを取得</h1>
            <p className="text-lg md:text-xl font-bold opacity-90 leading-relaxed">
              「取得」を押すと、単語帳がクリップボードにコピーされます。<br className="hidden md:block"/>
              アプリに貼り付けて取り込んでください。
            </p>
          </div>
        </div>
      </section>

      {/* --- Deck List Section --- */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-3xl space-y-8">
          {decks.map((deck, index) => {
            const color = colors[index % colors.length];
            return (
              <article
                key={deck.id}
                className="bg-white border-2 rounded-2xl p-6"
                style={{ borderColor: color, boxShadow: `5px 5px 0 ${color}` }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-xl font-bold" style={{ color }}>{deck.title}</h2>
                    <p className="text-sm font-bold text-gray-400">{deck.cards.length} 枚</p>
                  </div>
                  <CopyButton text={formatDeck(deck)} />
                </div>

                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-400">
                      <th className="py-2 pr-4 font-bold w-1/3">表面</th>
                      <th className="py-2 font-bold">裏面</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deck.cards.map((card) => (
                      <tr key={card.front} className="border-t border-gray-100">
                        <td className="py-2 pr-4 font-bold">{card.front}</td>
                        <td className="py-2 text-gray-600">{card.back}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </article>
            );
          })}
        </div>
      </section>

      {/* --- Footer --- */}
      <Footer />
    </div>
  );
};

export default CardsPage;
