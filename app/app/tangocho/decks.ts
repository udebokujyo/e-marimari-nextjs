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
  {
    id: 'jh1-english-2',
    title: '中１英単語その２',
    cards: [
      { front: 'approach', back: '近づく、取り組む' },
      { front: 'available', back: '利用できる、手に入る' },
      { front: 'average', back: '平均の、普通の' },
      { front: 'benefit', back: '利益、恩恵' },
      { front: 'challenge', back: '課題、挑戦' },
      { front: 'consider', back: 'よく考える、みなす' },
      { front: 'consume', back: '消費する、食べる' },
      { front: 'contain', back: '含む、入っている' },
      { front: 'create', back: '創造する、作り出す' },
      { front: 'damage', back: '損害を与える、傷つける' },
      { front: 'decrease', back: '減少する、減らす' },
      { front: 'describe', back: '描写する、説明する' },
      { front: 'develop', back: '発達させる、開発する' },
      { front: 'encourage', back: '励ます、促す' },
      { front: 'environment', back: '環境' },
      { front: 'essential', back: '不可欠な、本質的な' },
      { front: 'evidence', back: '証拠、根拠' },
      { front: 'expect', back: '予期する、期待する' },
      { front: 'experiment', back: '実験' },
      { front: 'express', back: '表現する、表す' },
      { front: 'improve', back: '改善する、向上させる' },
      { front: 'include', back: '含む' },
      { front: 'increase', back: '増加する、増やす' },
      { front: 'influence', back: '影響、影響を及ぼす' },
      { front: 'opportunity', back: '機会、チャンス' },
      { front: 'provide', back: '提供する、与える' },
      { front: 'recognize', back: '認識する、認める' },
    ],
  },
];

// アプリに取り込むための文字列にする。
// 1行目がタイトル、2行目以降は「表面<TAB>裏面」。
export const formatDeck = (deck: Deck): string =>
  [deck.title, ...deck.cards.map((card) => `${card.front}\t${card.back}`)].join('\n');
