import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';

// アプリ一覧。アプリを増やすときはここに追加する
const apps = [
  {
    name: 'まんま!電子単語帳',
    description: 'リングでとじた単語カードを、めくって覚える。読み上げ、シャッフル、QR での共有つき。',
    iconUrl: 'https://play-lh.googleusercontent.com/pcsb/AEecphYEWOOpcKX968eVic8ijfkbBdtF8BojV8dTOmtrdf2DtQJAFmdmCYZ7GsXiCX_v3Rx4sjAReO4cOIQwPafhds6CGx-RKO9w=s256',
    platform: 'Android',
    color: '#08d9d6',
    href: '/app/tangocho',
  },
];

const AppPage = () => {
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
      <section className="bg-gradient-to-r from-[#ff2e63] via-[#ff7eb3] to-[#08d9d6] text-white pt-16 pb-20 text-center rounded-b-[40px] md:rounded-b-[60px] shadow-lg relative overflow-hidden">
        {/* 装飾用サークル */}
        <div className="absolute top-[-50px] left-[-50px] w-40 h-40 bg-white opacity-20 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute top-10 right-20 w-32 h-32 bg-purple-400 opacity-40 rounded-full blur-xl"></div>

        <div className="container mx-auto px-4 relative z-10">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 drop-shadow-md">
            Our Apps
          </h1>
          <p className="text-lg md:text-2xl font-bold opacity-90 max-w-2xl mx-auto leading-relaxed">
            e-marimariがお届けする、<br className="md:hidden"/>毎日がちょっと楽しくなるアプリたち。
          </p>
        </div>
      </section>

      {/* --- App List Section --- */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {apps.map((app) => (
              <article
                key={app.name}
                className="bg-white border-2 rounded-2xl p-6 flex flex-col"
                style={{ borderColor: app.color, boxShadow: `5px 5px 0 ${app.color}` }}
              >
                <div className="flex items-center gap-4 mb-4">
                  {/* Google Play 掲載のアイコン画像をそのまま表示する */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={app.iconUrl} alt={`${app.name} のアイコン`} className="w-16 h-16 rounded-2xl shadow" />
                  <span className="text-xs font-bold text-white px-3 py-1 rounded-full" style={{ backgroundColor: app.color }}>
                    {app.platform}
                  </span>
                </div>
                <h2 className="text-xl font-bold mb-3" style={{ color: app.color }}>{app.name}</h2>
                <p className="text-sm leading-relaxed text-gray-600 mb-6 flex-1">{app.description}</p>
                <Link
                  href={app.href}
                  className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#ff2e63] to-[#ff7eb3] text-white font-bold py-3 rounded-full shadow-[0_4px_0_#c70039] hover:opacity-90 active:shadow-none active:translate-y-1 transition-all"
                >
                  くわしく見る
                  <ArrowRight className="w-5 h-5" strokeWidth={3} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* --- Footer --- */}
      <Footer />
    </div>
  );
};

export default AppPage;
