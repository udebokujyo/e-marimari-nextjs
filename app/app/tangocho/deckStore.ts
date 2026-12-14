// 単語帳の保存先（サーバー側でだけ使う）。
// DECKS_TABLE_NAME が設定されていれば DynamoDB、なければ（開発時だけ）メモリ上の仮データを使う。
import { randomUUID } from 'crypto';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, ScanCommand, PutCommand, UpdateCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { initialDecks, type Card, type Deck } from './decks';

// DynamoDB に保存する1件。パーティションキーは id（文字列）
type DeckItem = Deck & { createdAt: string };

// 同じテーブルに読み上げの文章（kind が 'reading'。app/listening/readingStore.ts）も入っている。
// 単語帳には kind がない
type ScannedItem = DeckItem & { kind?: string };

export const tableName = process.env.DECKS_TABLE_NAME;

// Amplify Hosting では AWS_ で始まる環境変数を設定できないため、TANGOCHO_AWS_ で受け取る。
// アクセスキーがなければ、AWS SDK の標準の方法（Amplify のコンピューティングロールなど）で認証する。
const createClient = () => {
  const accessKeyId = process.env.TANGOCHO_AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.TANGOCHO_AWS_SECRET_ACCESS_KEY;
  const client = new DynamoDBClient({
    region: process.env.TANGOCHO_AWS_REGION ?? process.env.AWS_REGION ?? 'ap-northeast-1',
    credentials: accessKeyId && secretAccessKey ? { accessKeyId, secretAccessKey } : undefined,
  });
  return DynamoDBDocumentClient.from(client);
};

let docClient: DynamoDBDocumentClient | undefined;
export const getClient = () => (docClient ??= createClient());

// 開発用のメモリ上の保存先（サーバーを再起動すると初期データに戻る）。
// 開発サーバーはファイル変更のたびにモジュールを読み直すので、globalThis に置いて消えないようにする
const memory = globalThis as typeof globalThis & { tangochoMemoryDecks?: DeckItem[] };
const getMemoryItems = () =>
  (memory.tangochoMemoryDecks ??= initialDecks.map((deck, index) => ({
    ...deck,
    createdAt: new Date(Date.UTC(2026, 0, 1, 0, 0, index)).toISOString(),
  })));

export const isMemoryMode = () => {
  if (tableName) return false;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('DECKS_TABLE_NAME が設定されていません。');
  }
  return true;
};

const byCreatedAt = (a: DeckItem, b: DeckItem) => a.createdAt.localeCompare(b.createdAt);

const toDeck = ({ id, title, cards }: DeckItem): Deck => ({ id, title, cards });

export const listDecks = async (): Promise<Deck[]> => {
  if (isMemoryMode()) {
    return [...getMemoryItems()].sort(byCreatedAt).map(toDeck);
  }
  const items: ScannedItem[] = [];
  let startKey: Record<string, unknown> | undefined;
  do {
    const result = await getClient().send(new ScanCommand({ TableName: tableName, ExclusiveStartKey: startKey }));
    items.push(...((result.Items ?? []) as ScannedItem[]));
    startKey = result.LastEvaluatedKey;
  } while (startKey);
  return items.filter((item) => item.kind === undefined).sort(byCreatedAt).map(toDeck);
};

const putItem = async (item: DeckItem) => {
  if (isMemoryMode()) {
    getMemoryItems().push(item);
    return;
  }
  await getClient().send(new PutCommand({ TableName: tableName, Item: item }));
};

export const addDeck = async (title: string, cards: Card[]): Promise<void> => {
  await putItem({ id: randomUUID(), title, cards, createdAt: new Date().toISOString() });
};

// decks.ts の初期データを登録する。並び順を保つため、作成日時を1ミリ秒ずつずらす
export const importInitialDecks = async (): Promise<void> => {
  const now = Date.now();
  for (const [index, deck] of initialDecks.entries()) {
    await putItem({ id: randomUUID(), title: deck.title, cards: deck.cards, createdAt: new Date(now + index).toISOString() });
  }
};

// タイトルとカードを書き換える。並び順を変えないよう、作成日時はそのままにする。
// 別の画面で削除済みの単語帳を作り直さないよう、存在するときだけ更新する
export class DeckNotFoundError extends Error {}

export const updateDeck = async (id: string, title: string, cards: Card[]): Promise<void> => {
  if (isMemoryMode()) {
    const item = getMemoryItems().find((deck) => deck.id === id);
    if (!item) throw new DeckNotFoundError();
    item.title = title;
    item.cards = cards;
    return;
  }
  try {
    await getClient().send(
      new UpdateCommand({
        TableName: tableName,
        Key: { id },
        UpdateExpression: 'SET title = :title, cards = :cards',
        ConditionExpression: 'attribute_exists(id)',
        ExpressionAttributeValues: { ':title': title, ':cards': cards },
      }),
    );
  } catch (e) {
    if (e instanceof Error && e.name === 'ConditionalCheckFailedException') throw new DeckNotFoundError();
    throw e;
  }
};

export const deleteDeck = async (id: string): Promise<void> => {
  if (isMemoryMode()) {
    memory.tangochoMemoryDecks = getMemoryItems().filter((item) => item.id !== id);
    return;
  }
  await getClient().send(new DeleteCommand({ TableName: tableName, Key: { id } }));
};
