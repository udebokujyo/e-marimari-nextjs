"use client";
import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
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

// 言語に合う音声を選ぶ。Android では lang が「en_US」のように _ 区切りのことがあるので、そろえて比べる。
// 端末に入っている音声を優先し、なければネットワークの音声、どちらもなければ null（lang の指定だけで読む）
const findVoice = (voices: SpeechSynthesisVoice[], lang: string) => {
  const language = lang.slice(0, 2);
  const matches = voices.filter((voice) => voice.lang.replace('_', '-').toLowerCase().startsWith(language));
  const exact = matches.filter((voice) => voice.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
  const candidates = exact.length > 0 ? exact : matches;
  return candidates.find((voice) => voice.localService) ?? candidates[0] ?? null;
};

const ReadingList = ({ readings }: Props) => {
  const isSupported = useSyncExternalStore(subscribe, getIsSupported, getServerIsSupported);
  const [rate, setRate] = useState(1.0);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  // Chrome では、読み上げ中の SpeechSynthesisUtterance が破棄されると終了の通知が来なくなるので、持っておく
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // 音声の一覧は、あとから読み込まれることがある（特に Android の Chrome）
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const loadVoices = () => {
      voicesRef.current = synth.getVoices();
    };
    loadVoices();
    synth.addEventListener('voiceschanged', loadVoices);
    return () => {
      synth.removeEventListener('voiceschanged', loadVoices);
      clearTimeout(timerRef.current);
      // ページを離れたら読み上げを止める
      synth.cancel();
    };
  }, []);

  const speak = (reading: Reading) => {
    const synth = window.speechSynthesis;
    const lang = detectLang(reading.text);
    const utterance = new SpeechSynthesisUtterance(reading.text);
    utterance.lang = lang;
    utterance.rate = rate;
    const voice = findVoice(voicesRef.current.length > 0 ? voicesRef.current : synth.getVoices(), lang);
    if (voice) utterance.voice = voice;

    // 別の文章を読み始めたときは、前の文章の終了で表示を戻さない
    const finish = () => setSpeakingId((current) => (current === reading.id ? null : current));
    utterance.onend = finish;
    utterance.onerror = (event) => {
      finish();
      // 停止ボタンや、別の文章を読み始めたことによる中断はエラーとして出さない
      if (event.error !== 'interrupted' && event.error !== 'canceled') {
        setError(`読み上げられませんでした（${event.error}）。端末の「テキスト読み上げ」の設定で、${lang === 'ja-JP' ? '日本語' : '英語'}の音声が使えるか確かめてください。`);
      }
    };
    utteranceRef.current = utterance;
    setError(null);
    setSpeakingId(reading.id);

    clearTimeout(timerRef.current);
    // Android の Chrome では、止めた直後に読み始めると無視されることがあるので、止めたときは少し待つ。
    // 一時停止のまま固まっていることもあるので、再開もしておく
    const start = () => {
      synth.resume();
      synth.speak(utterance);
    };
    if (synth.speaking || synth.pending) {
      synth.cancel();
      timerRef.current = setTimeout(start, 250);
    } else {
      start();
    }
  };

  const stop = () => {
    clearTimeout(timerRef.current);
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

      {error && (
        <p className="bg-[#fff0f5] p-4 rounded-2xl font-bold text-[#ff2e63]" role="alert">{error}</p>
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
