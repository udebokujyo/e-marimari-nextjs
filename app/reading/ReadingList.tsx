"use client";
import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { Square, Volume2 } from 'lucide-react';
import type { Reading } from './readingStore';

type Props = {
  readings: Reading[];
};

const colors = ['#08d9d6', '#ffb703', '#8338ec', '#ff2e63'];

const rates = [
  { label: 'ゆっくり', value: 0.7 },
  { label: 'ふつう', value: 1.0 },
  { label: '速い', value: 1.3 },
];

// ひらがな・カタカナ・漢字を含む文章は日本語、それ以外は英語で読む。
// スマホでは言語を指定しないと別の言語の音声で読まれることがあるので、必ず指定する
const detectLang = (text: string) => (/[぀-ヿ㐀-鿿]/.test(text) ? 'ja-JP' : 'en-US');

// ブラウザが読み上げに対応しているか（サーバーでの描画時は「対応している」として扱う）
const subscribe = () => () => {};
const getIsSupported = () => 'speechSynthesis' in window;
const getServerIsSupported = () => true;

const ReadingList = ({ readings }: Props) => {
  const isSupported = useSyncExternalStore(subscribe, getIsSupported, getServerIsSupported);
  const [rate, setRate] = useState(1.0);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  // ページを離れたら読み上げを止める
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const speak = (reading: Reading) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(reading.text);
    utterance.lang = detectLang(reading.text);
    utterance.rate = rate;
    // 別の文章を読み始めたときは、前の文章の終了で表示を戻さない
    const finish = () => setSpeakingId((current) => (current === reading.id ? null : current));
    utterance.onend = finish;
    utterance.onerror = finish;
    setSpeakingId(reading.id);
    window.speechSynthesis.speak(utterance);
  };

  const stop = () => {
    window.speechSynthesis.cancel();
    setSpeakingId(null);
  };

  if (readings.length === 0) {
    return <p className="text-center font-bold text-gray-400">文章はまだありません。</p>;
  }

  return (
    <>
      {!isSupported && (
        <p className="bg-[#fff0f5] p-4 rounded-2xl font-bold text-[#ff2e63]">
          このブラウザは読み上げに対応していません。Chrome や Safari などで開いてください。
        </p>
      )}

      {/* --- 読み上げの速さ --- */}
      <div className="flex flex-wrap items-center justify-center gap-3" role="radiogroup" aria-label="読み上げの速さ">
        <span className="font-bold text-gray-500">速さ</span>
        {rates.map((item) => (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={rate === item.value}
            onClick={() => setRate(item.value)}
            className={`px-5 py-2 rounded-full font-bold border-2 transition ${
              rate === item.value
                ? 'bg-[#08d9d6] border-[#08d9d6] text-white'
                : 'bg-white border-gray-200 text-gray-500 hover:border-[#08d9d6] hover:text-[#08a5a3]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {readings.map((reading, index) => {
        const color = colors[index % colors.length];
        const isSpeaking = speakingId === reading.id;
        return (
          <article
            key={reading.id}
            className="bg-white border-2 rounded-2xl p-6 space-y-4"
            style={{ borderColor: color, boxShadow: `5px 5px 0 ${color}` }}
          >
            <p className="text-lg font-bold leading-relaxed whitespace-pre-wrap break-words">{reading.text}</p>
            <div className="flex justify-end">
              {isSpeaking ? (
                <button
                  type="button"
                  onClick={stop}
                  className="inline-flex items-center justify-center gap-2 bg-white text-[#ff2e63] border-2 border-[#ff2e63] font-bold px-6 py-3 rounded-full shadow-[0_4px_0_#ff7eb3] active:shadow-none active:translate-y-1 transition-all"
                >
                  <Square className="w-5 h-5 fill-current" />
                  停止
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => speak(reading)}
                  disabled={!isSupported}
                  className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#ff2e63] to-[#ff7eb3] text-white font-bold px-6 py-3 rounded-full shadow-[0_4px_0_#c70039] hover:opacity-90 active:shadow-none active:translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Volume2 className="w-5 h-5" />
                  読み上げ
                </button>
              )}
            </div>
          </article>
        );
      })}
    </>
  );
};

export default ReadingList;
