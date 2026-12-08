"use client";
import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import CopyButton from './CopyButton';
import WordListButton from './WordListButton';
import { formatDeck, type Deck } from '../decks';

type Props = {
  decks: Deck[];
};

const colors = ['#08d9d6', '#ffb703', '#8338ec', '#ff2e63'];

// 全角・半角（「中1」と「中１」など）と、英字の大文字・小文字を区別せずに比べる
const normalize = (text: string) => text.normalize('NFKC').toLowerCase();

const DeckList = ({ decks }: Props) => {
  const [query, setQuery] = useState('');

  const keyword = normalize(query.trim());
  const filteredDecks = keyword
    ? decks.filter((deck) => normalize(deck.title).includes(keyword))
    : decks;

  if (decks.length === 0) {
    return <p className="text-center font-bold text-gray-400">単語帳はまだありません。</p>;
  }

  return (
    <>
      {/* --- 絞り込み --- */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="タイトルで絞り込む"
          aria-label="タイトルで絞り込む"
          className="w-full border-2 border-gray-200 rounded-full pl-12 pr-12 py-3 font-bold focus:outline-none focus:border-[#ff2e63] [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="絞り込みを解除"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#ff2e63]"
          >
            <X className="w-5 h-5" strokeWidth={3} />
          </button>
        )}
      </div>

      {filteredDecks.length === 0 && (
        <p className="text-center font-bold text-gray-400">「{query.trim()}」に合う単語帳はありません。</p>
      )}

      {filteredDecks.map((deck, index) => {
        const color = colors[index % colors.length];
        return (
          <article
            key={deck.id}
            className="bg-white border-2 rounded-2xl p-6"
            style={{ borderColor: color, boxShadow: `5px 5px 0 ${color}` }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold" style={{ color }}>{deck.title}</h2>
                <p className="text-sm font-bold text-gray-400">{deck.cards.length} 枚</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <WordListButton title={deck.title} cards={deck.cards} color={color} copyText={formatDeck(deck)} />
                <CopyButton text={formatDeck(deck)} />
              </div>
            </div>
          </article>
        );
      })}
    </>
  );
};

export default DeckList;
