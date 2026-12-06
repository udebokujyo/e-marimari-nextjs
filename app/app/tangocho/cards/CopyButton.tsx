"use client";
import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

type Props = {
  text: string;
};

// navigator.clipboard は https か localhost でしか使えないので、使えないときは古い方法でコピーする
const copyText = async (text: string) => {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  if (!ok) throw new Error('copy failed');
};

// コピーしたあとに単語帳アプリを呼び出すリンク。
// アプリはこのリンクで前面に戻り、クリップボードの内容を取り込む。
// package を指定しているので、ほかのアプリが反応することはない（Android の Chrome などで使える形式）
const APP_IMPORT_URL = 'intent://import#Intent;scheme=tangocho;package=com.emarimari.tangocho;end';

const isAndroid = () => /Android/i.test(navigator.userAgent);

const CopyButton = ({ text }: Props) => {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  const handleClick = async () => {
    try {
      await copyText(text);
      setStatus('copied');
    } catch {
      setStatus('error');
      setTimeout(() => setStatus('idle'), 2000);
      return;
    }
    // Android では、コピーできたらすぐアプリを呼び出す。それ以外（iPhone、パソコン）はコピーだけ
    if (isAndroid()) {
      window.location.href = APP_IMPORT_URL;
    }
    setTimeout(() => setStatus('idle'), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#ff2e63] to-[#ff7eb3] text-white font-bold px-6 py-3 rounded-full shadow-[0_4px_0_#c70039] hover:opacity-90 active:shadow-none active:translate-y-1 transition-all"
    >
      {status === 'copied' ? <Check className="w-5 h-5" strokeWidth={3} /> : <Copy className="w-5 h-5" />}
      {status === 'copied' ? 'コピーしました！' : status === 'error' ? 'コピーできませんでした' : '取得'}
    </button>
  );
};

export default CopyButton;
