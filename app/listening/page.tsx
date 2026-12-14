import React from 'react';
import type { Metadata } from 'next';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ReadingList from './ReadingList';
import { listReadings } from './readingStore';

export const metadata: Metadata = {
  title: '読み上げ | e-marimari',
  description: '文章を音声で読み上げるページです。',
};

// 文章は管理ページから追加・編集されるので、毎回 DynamoDB から読み直す
export const dynamic = 'force-dynamic';

const ReadingPage = async () => {
  const readings = await listReadings();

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

        <div className="container mx-auto px-4 max-w-5xl relative z-10 text-center">
          <h1 className="text-3xl md:text-5xl font-extrabold mb-4 drop-shadow-md">読み上げ</h1>
          <p className="text-lg md:text-xl font-bold opacity-90 leading-relaxed">
            「読み上げ」を押すと、文章を音声で読み上げます。
          </p>
        </div>
      </section>

      {/* --- Reading List Section --- */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-3xl space-y-8">
          <ReadingList readings={readings} />
        </div>
      </section>

      {/* --- Footer --- */}
      <Footer />
    </div>
  );
};

export default ReadingPage;
