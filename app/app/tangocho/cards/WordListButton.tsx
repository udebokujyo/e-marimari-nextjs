"use client";
import React, { useEffect, useState } from 'react';
import { List, X } from 'lucide-react';
import CopyButton from './CopyButton';
import type { Card } from '../decks';

type Props = {
  title: string;
  cards: Card[];
  color: string;
  copyText: string;
};

// 「単語を見る」ボタンと、単語の一覧を表示するポップアップ
const WordListButton = ({ title, cards, color, copyText }: Props) => {
  const [isOpen, setIsOpen] = useState(false);

  // ポップアップを開いている間は、Esc で閉じられるようにし、背景のスクロールを止める
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center justify-center gap-2 bg-white border-2 font-bold px-6 py-3 rounded-full hover:opacity-80 transition-all"
        style={{ borderColor: color, color }}
      >
        <List className="w-5 h-5" />
        単語を見る
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setIsOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${title} の単語一覧`}
            className="bg-white rounded-3xl shadow-xl w-full max-w-lg max-h-[85vh] flex flex-col border-4"
            style={{ borderColor: color }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 p-6 pb-4">
              <div>
                <h2 className="text-xl font-bold" style={{ color }}>{title}</h2>
                <p className="text-sm font-bold text-gray-400">{cards.length} 枚</p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="閉じる"
                className="text-gray-400 hover:text-[#ff2e63] transition"
              >
                <X className="w-7 h-7" strokeWidth={3} />
              </button>
            </div>

            <div className="overflow-y-auto px-6">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-white">
                  <tr className="text-left text-gray-400">
                    <th className="py-2 pr-4 font-bold w-1/3">表面</th>
                    <th className="py-2 font-bold">裏面</th>
                  </tr>
                </thead>
                <tbody>
                  {cards.map((card, index) => (
                    // 管理ページから追加した単語帳では表面が重複することがあるので、番号をキーにする
                    <tr key={index} className="border-t border-gray-100">
                      <td className="py-2 pr-4 font-bold">{card.front}</td>
                      <td className="py-2 text-gray-600">{card.back}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-6 pt-4 flex justify-center">
              <CopyButton text={copyText} />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default WordListButton;
