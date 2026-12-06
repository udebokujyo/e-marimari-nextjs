// 単語帳の型と、テキスト形式との変換。
// 単語帳の本体は DynamoDB に保存し、管理ページ（/admin）から追加・削除する。

export type Card = {
  front: string; // 表面
  back: string; // 裏面
};

export type Deck = {
  id: string;
  title: string;
  cards: Card[];
};

// 入力の上限
export const MAX_TITLE_LENGTH = 100;
export const MAX_CARD_TEXT_LENGTH = 200;
export const MAX_CARDS = 1000;

// 初期データ。DynamoDB が空のとき、管理ページから取り込める。
// ローカルで DynamoDB を設定していないときは、このデータで動く。
export const initialDecks: Deck[] = [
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
export const formatDeck = (deck: Pick<Deck, 'title' | 'cards'>): string =>
  [deck.title, ...deck.cards.map((card) => `${card.front}\t${card.back}`)].join('\n');

export type ParseResult =
  | { ok: true; title: string; cards: Card[] }
  | { ok: false; error: string };

// formatDeck の逆。貼り付けられたテキストを単語帳にする。
// 表面と裏面の区切りは TAB。TAB がない行は、2つ以上続く空白でも区切る（貼り付けで TAB が空白になる場合があるため）。
export const parseDeckText = (text: string): ParseResult => {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter((line) => line !== '');
  if (lines.length === 0) {
    return { ok: false, error: 'テキストを入力してください。' };
  }

  const [title, ...cardLines] = lines;
  if (title.length > MAX_TITLE_LENGTH) {
    return { ok: false, error: `タイトルは ${MAX_TITLE_LENGTH} 文字以内にしてください。` };
  }
  if (cardLines.length === 0) {
    return { ok: false, error: '2行目以降にカードを1枚以上入力してください。' };
  }
  if (cardLines.length > MAX_CARDS) {
    return { ok: false, error: `カードは ${MAX_CARDS} 枚以内にしてください。` };
  }

  const cards: Card[] = [];
  for (const [index, line] of cardLines.entries()) {
    const lineNumber = index + 2;
    const parts = line.includes('\t') ? line.split('\t') : line.split(/\s{2,}/);
    if (parts.length < 2) {
      return { ok: false, error: `${lineNumber} 行目: 表面と裏面を TAB で区切ってください。` };
    }
    const front = parts[0].trim();
    const back = parts.slice(1).join(' ').trim();
    if (front === '' || back === '') {
      return { ok: false, error: `${lineNumber} 行目: 表面と裏面の両方を入力してください。` };
    }
    if (front.length > MAX_CARD_TEXT_LENGTH || back.length > MAX_CARD_TEXT_LENGTH) {
      return { ok: false, error: `${lineNumber} 行目: 表面と裏面はそれぞれ ${MAX_CARD_TEXT_LENGTH} 文字以内にしてください。` };
    }
    cards.push({ front, back });
  }

  return { ok: true, title, cards };
};
