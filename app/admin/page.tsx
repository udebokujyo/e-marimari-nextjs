import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { LogOut } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { isLoggedIn, isPasswordConfigured } from './auth';
import { logout } from './actions';
import { listDecks } from '../app/tangocho/deckStore';
import { formatDeck, initialDecks } from '../app/tangocho/decks';
import { listReadings } from '../listening/readingStore';
import { AddDeckForm, AddReadingForm, DeckListItem, ImportInitialDecksButton, LoginForm, ReadingListItem } from './AdminForms';

export const metadata: Metadata = {
  title: '管理ページ | e-marimari',
  robots: { index: false, follow: false },
};

// ログイン状態と単語帳を毎回読み直す
export const dynamic = 'force-dynamic';

const AdminPage = async () => {
  const loggedIn = await isLoggedIn();
  const [decks, readings] = loggedIn ? await Promise.all([listDecks(), listReadings()]) : [[], []];

  return (
    <div className="min-h-screen bg-white text-[#252a34] font-rounded">
      {/* フォント設定 */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@400;700;800&display=swap');
        .font-rounded { font-family: 'M PLUS Rounded 1c', sans-serif; }
      `}</style>

      {/* --- Header --- */}
      <Header />

      <main className="py-16 px-4">
        <div className="container mx-auto max-w-3xl">
          <div className="flex items-center justify-between gap-4 mb-10">
            <h1 className="text-3xl md:text-4xl font-extrabold text-[#ff2e63]">管理ページ</h1>
            {loggedIn && (
              <form action={logout}>
                <button type="submit" className="inline-flex items-center gap-1 font-bold text-gray-500 hover:text-[#ff2e63] transition">
                  <LogOut className="w-5 h-5" />
                  ログアウト
                </button>
              </form>
            )}
          </div>

          {!isPasswordConfigured() ? (
            <p className="bg-[#fff0f5] p-6 rounded-2xl font-bold">
              環境変数 ADMIN_PASSWORD が設定されていないため、ログインできません。
            </p>
          ) : !loggedIn ? (
            <div className="max-w-md mx-auto">
              <LoginForm />
            </div>
          ) : (
            <div className="space-y-12">
              {/* --- 単語帳の一覧 --- */}
              <section>
                <div className="flex items-baseline justify-between gap-4 mb-4">
                  <h2 className="text-2xl font-bold">まんま!電子単語帳の単語帳</h2>
                  <Link href="/app/tangocho/cards" className="text-sm font-bold text-[#08a5a3] underline">取得ページを見る</Link>
                </div>
                {decks.length === 0 ? (
                  <div className="bg-[#f0ffff] p-6 rounded-2xl space-y-4">
                    <p className="font-bold">単語帳はまだありません。</p>
                    <p className="text-sm text-gray-600">
                      サイトに最初から入れていた単語帳（{initialDecks.map((deck) => deck.title).join('、')}）を取り込めます。
                    </p>
                    <ImportInitialDecksButton />
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {decks.map((deck) => (
                      <DeckListItem
                        key={deck.id}
                        id={deck.id}
                        title={deck.title}
                        cardCount={deck.cards.length}
                        text={formatDeck(deck)}
                      />
                    ))}
                  </ul>
                )}
              </section>

              {/* --- 単語帳の追加 --- */}
              <section className="bg-gradient-to-br from-[#fff0f5] via-[#e0ffff] to-[#f0e6ff] p-6 md:p-8 rounded-3xl">
                <h2 className="text-2xl font-bold mb-4">単語帳を追加</h2>
                <div className="bg-white p-6 rounded-2xl">
                  <AddDeckForm />
                </div>
              </section>

              {/* --- 読み上げの文章の一覧 --- */}
              <section>
                <div className="flex items-baseline justify-between gap-4 mb-4">
                  <h2 className="text-2xl font-bold">読み上げの文章</h2>
                  <Link href="/listening" className="text-sm font-bold text-[#08a5a3] underline">読み上げページを見る</Link>
                </div>
                {readings.length === 0 ? (
                  <p className="bg-[#f0ffff] p-6 rounded-2xl font-bold">文章はまだありません。</p>
                ) : (
                  <ul className="space-y-3">
                    {readings.map((reading) => (
                      <ReadingListItem key={reading.id} id={reading.id} title={reading.title} text={reading.text} />
                    ))}
                  </ul>
                )}
              </section>

              {/* --- 読み上げの文章の追加 --- */}
              <section className="bg-gradient-to-br from-[#fff0f5] via-[#e0ffff] to-[#f0e6ff] p-6 md:p-8 rounded-3xl">
                <h2 className="text-2xl font-bold mb-4">文章を追加</h2>
                <div className="bg-white p-6 rounded-2xl">
                  <AddReadingForm />
                </div>
              </section>
            </div>
          )}
        </div>
      </main>

      {/* --- Footer --- */}
      <Footer />
    </div>
  );
};

export default AdminPage;
