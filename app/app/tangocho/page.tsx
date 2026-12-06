import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Volume2, Shuffle, QrCode, ExternalLink, Download } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

// アプリの情報は Google Play の掲載内容に合わせる
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.emarimari.tangocho';
const PRIVACY_POLICY_URL = 'https://udebokujyo.github.io/emarimari-privacy/';
const ICON_URL = 'https://play-lh.googleusercontent.com/pcsb/AEecphYEWOOpcKX968eVic8ijfkbBdtF8BojV8dTOmtrdf2DtQJAFmdmCYZ7GsXiCX_v3Rx4sjAReO4cOIQwPafhds6CGx-RKO9w=s512';

export const metadata: Metadata = {
  title: 'まんま!電子単語帳 | e-marimari',
  description: 'リングでとじた単語カードを、めくって覚える。読み上げ、シャッフル、QR での共有つき。',
};

const features = [
  { icon: BookOpen, title: 'めくって覚える', text: 'リングでとじた単語カードを、紙の単語帳のようにめくって覚えられます。', color: '#08d9d6' },
  { icon: Volume2, title: '読み上げ', text: 'カードの内容を読み上げて、耳でも覚えられます。', color: '#ffb703' },
  { icon: Shuffle, title: 'シャッフル', text: 'カードの順番を入れ替えて、順番に頼らず覚えられます。', color: '#8338ec' },
  { icon: QrCode, title: 'QR で共有', text: '作った単語帳を QR コードで共有できます。', color: '#ff2e63' },
];

const appInfo = [
  { label: '対応 OS', value: 'Android' },
  { label: 'カテゴリ', value: '教育' },
  { label: '対象年齢', value: '3 歳以上' },
  { label: '価格', value: '無料' },
];

const TangochoPage = () => {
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
      <section className="bg-gradient-to-r from-[#ff2e63] via-[#ff7eb3] to-[#08d9d6] text-white pt-12 pb-20 rounded-b-[40px] md:rounded-b-[60px] shadow-lg relative overflow-hidden">
        {/* 装飾用サークル */}
        <div className="absolute top-[-50px] left-[-50px] w-40 h-40 bg-white opacity-20 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-20 h-20 bg-yellow-300 opacity-50 rounded-full blur-xl animate-bounce"></div>

        <div className="container mx-auto px-4 max-w-5xl relative z-10">
          <Link href="/app" className="inline-flex items-center gap-2 bg-white text-[#ff2e63] px-5 py-2 rounded-full font-bold shadow-[0_3px_0_#ff7eb3] hover:translate-y-0.5 hover:shadow-none active:translate-y-0.5 active:shadow-none transition-all mb-8">
            <ArrowLeft className="w-5 h-5" strokeWidth={3} />
            アプリ一覧へ
          </Link>

          <div className="flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ICON_URL} alt="まんま!電子単語帳 のアイコン" className="w-32 h-32 md:w-40 md:h-40 rounded-[28px] shadow-xl bg-white" />
            <div>
              <h1 className="text-3xl md:text-5xl font-extrabold mb-4 drop-shadow-md">まんま!電子単語帳</h1>
              <p className="text-lg md:text-xl font-bold opacity-90 leading-relaxed mb-8">
                リングでとじた単語カードを、めくって覚える。<br className="hidden md:block"/>
                読み上げ、シャッフル、QR での共有つき。
              </p>
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white text-[#ff2e63] px-8 py-4 rounded-full font-extrabold text-lg shadow-[0_4px_0_#ff7eb3] hover:translate-y-1 hover:shadow-none transition-all active:translate-y-1 active:shadow-none"
              >
                Google Play で手に入れる
                <ExternalLink className="w-5 h-5" strokeWidth={3} />
              </a>
              <Link
                href="/app/tangocho/cards"
                className="inline-flex items-center gap-2 mt-4 md:mt-0 md:ml-4 border-2 border-white text-white px-8 py-4 rounded-full font-extrabold text-lg hover:bg-white hover:text-[#ff2e63] transition-all"
              >
                単語カードを取得する
                <Download className="w-5 h-5" strokeWidth={3} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* --- Features Section --- */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-[#ff2e63] inline-block relative">
              Features
              <span className="block w-full h-2 bg-[#08d9d6] mt-2 rounded-full opacity-60"></span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="bg-white border-2 rounded-2xl p-6 flex gap-4"
                  style={{ borderColor: feature.color, boxShadow: `5px 5px 0 ${feature.color}` }}
                >
                  <div
                    className="w-12 h-12 shrink-0 rounded-xl flex items-center justify-center text-white"
                    style={{ backgroundColor: feature.color }}
                  >
                    <Icon className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2" style={{ color: feature.color }}>{feature.title}</h3>
                    <p className="text-sm leading-relaxed text-gray-600">{feature.text}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* --- App Info Section --- */}
      <section className="py-16 px-4 bg-gradient-to-br from-[#fff0f5] via-[#e0ffff] to-[#f0e6ff] mb-12 rounded-[40px] mx-4 md:mx-auto max-w-6xl shadow-xl">
        <div className="container mx-auto max-w-3xl text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-[#ff2e63] mb-8">App Info</h2>
          <dl className="bg-white rounded-3xl shadow-lg p-6 md:p-8 grid grid-cols-2 gap-6 mb-10">
            {appInfo.map((info) => (
              <div key={info.label}>
                <dt className="text-sm font-bold text-gray-400 mb-1">{info.label}</dt>
                <dd className="text-lg font-bold">{info.value}</dd>
              </div>
            ))}
          </dl>
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#ff2e63] to-[#ff7eb3] text-white font-bold text-lg px-10 py-4 rounded-full shadow-[0_4px_0_#c70039] hover:opacity-90 active:shadow-none active:translate-y-1 transition-all"
          >
            Google Play で手に入れる
            <ExternalLink className="w-5 h-5" />
          </a>
          <p className="mt-6">
            <a href={PRIVACY_POLICY_URL} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-gray-500 underline hover:text-[#ff2e63]">
              プライバシーポリシー
            </a>
          </p>
        </div>
      </section>

      {/* --- Footer --- */}
      <Footer />
    </div>
  );
};

export default TangochoPage;
