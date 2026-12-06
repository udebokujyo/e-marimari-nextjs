// 単語カード取得ページに並べる単語帳のデータ。
// 単語帳を増やすときは decks に追加する（id は URL などに使える英数字にする）。

export type Card = {
  front: string; // 表面
  back: string; // 裏面
};

export type Deck = {
  id: string;
  title: string;
  cards: Card[];
};

export const decks: Deck[] = [
  {
    id: 'jh1-english-1',
    title: '中１英単語その１',
    cards: [
      { front: 'achieve', back: '達成する、成し遂げる' },
      { front: 'afford', back: '〜する余裕がある、与える' },
      { front: 'appreciate', back: '感謝する、高く評価する' },
    ],
  },
];

// アプリに取り込むための文字列にする。
// 1行目がタイトル、2行目以降は「表面<TAB>裏面」。
export const formatDeck = (deck: Deck): string =>
  [deck.title, ...deck.cards.map((card) => `${card.front}\t${card.back}`)].join('\n');
