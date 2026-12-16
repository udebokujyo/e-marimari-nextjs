// 読み上げの文章の保存先（サーバー側でだけ使う）。
// 単語帳と同じテーブル（DECKS_TABLE_NAME）に、kind を 'reading' にして入れる。
// テーブルがない開発時は、単語帳と同じくメモリ上の仮データを使う。
import { randomUUID } from 'crypto';
import { ScanCommand, PutCommand, UpdateCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { getClient, isMemoryMode, tableName } from '../app/tangocho/deckStore';

export type Reading = {
  id: string;
  title: string;
  text: string;
};

// タイトルを付ける前に登録した文章には title がない
type ReadingItem = Omit<Reading, 'title'> & { title?: string; kind: typeof KIND; createdAt: string };

const KIND = 'reading';

export const MAX_READING_TITLE_LENGTH = 100;
export const MAX_READING_TEXT_LENGTH = 2000;

// 開発用のメモリ上の保存先（サーバーを再起動すると初期データに戻る）
const memory = globalThis as typeof globalThis & { readingMemoryItems?: ReadingItem[] };
const getMemoryItems = () =>
  (memory.readingMemoryItems ??= [
    {
      id: randomUUID(),
      kind: KIND,
      title: '月のクイズ',
      text: 'This is a month. It is the shortest one in the year, and it has only twenty-eight or twenty-nine days. What is this month?',
      createdAt: new Date(Date.UTC(2026, 0, 1)).toISOString(),
    },
  ]);

const byCreatedAt = (a: ReadingItem, b: ReadingItem) => a.createdAt.localeCompare(b.createdAt);

const toReading = ({ id, title, text }: ReadingItem): Reading => ({ id, title: title ?? '', text });

export const listReadings = async (): Promise<Reading[]> => {
  if (isMemoryMode()) {
    return [...getMemoryItems()].sort(byCreatedAt).map(toReading);
  }
  const items: ReadingItem[] = [];
  let startKey: Record<string, unknown> | undefined;
  do {
    const result = await getClient().send(
      new ScanCommand({
        TableName: tableName,
        FilterExpression: '#kind = :kind',
        ExpressionAttributeNames: { '#kind': 'kind' },
        ExpressionAttributeValues: { ':kind': KIND },
        ExclusiveStartKey: startKey,
      }),
    );
    items.push(...((result.Items ?? []) as ReadingItem[]));
    startKey = result.LastEvaluatedKey;
  } while (startKey);
  return items.sort(byCreatedAt).map(toReading);
};

export const addReading = async (title: string, text: string): Promise<void> => {
  const item: ReadingItem = { id: randomUUID(), kind: KIND, title, text, createdAt: new Date().toISOString() };
  if (isMemoryMode()) {
    getMemoryItems().push(item);
    return;
  }
  await getClient().send(new PutCommand({ TableName: tableName, Item: item }));
};

// 別の画面で削除済みの文章を作り直したり、単語帳を書き換えたりしないよう、読み上げの文章があるときだけ更新する
export class ReadingNotFoundError extends Error {}

export const updateReading = async (id: string, title: string, text: string): Promise<void> => {
  if (isMemoryMode()) {
    const item = getMemoryItems().find((reading) => reading.id === id);
    if (!item) throw new ReadingNotFoundError();
    item.title = title;
    item.text = text;
    return;
  }
  try {
    await getClient().send(
      new UpdateCommand({
        TableName: tableName,
        Key: { id },
        UpdateExpression: 'SET #title = :title, #text = :text',
        ConditionExpression: '#kind = :kind',
        ExpressionAttributeNames: { '#title': 'title', '#text': 'text', '#kind': 'kind' },
        ExpressionAttributeValues: { ':title': title, ':text': text, ':kind': KIND },
      }),
    );
  } catch (e) {
    if (e instanceof Error && e.name === 'ConditionalCheckFailedException') throw new ReadingNotFoundError();
    throw e;
  }
};

// 単語帳を消してしまわないよう、読み上げの文章のときだけ削除する（なければ何もしない）
export const deleteReading = async (id: string): Promise<void> => {
  if (isMemoryMode()) {
    memory.readingMemoryItems = getMemoryItems().filter((item) => item.id !== id);
    return;
  }
  try {
    await getClient().send(
      new DeleteCommand({
        TableName: tableName,
        Key: { id },
        ConditionExpression: '#kind = :kind',
        ExpressionAttributeNames: { '#kind': 'kind' },
        ExpressionAttributeValues: { ':kind': KIND },
      }),
    );
  } catch (e) {
    if (e instanceof Error && e.name === 'ConditionalCheckFailedException') return;
    throw e;
  }
};

// 入力されたタイトルと文章を確かめる。前後の空白と改行は取り除く
export const parseReadingInput = (
  titleInput: string,
  textInput: string,
): { ok: true; title: string; text: string } | { ok: false; error: string } => {
  const title = titleInput.trim();
  const text = textInput.replace(/\r\n?/g, '\n').trim();
  if (title === '') return { ok: false, error: 'タイトルを入力してください。' };
  if (title.length > MAX_READING_TITLE_LENGTH) {
    return { ok: false, error: `タイトルは ${MAX_READING_TITLE_LENGTH} 文字以内にしてください（今は ${title.length} 文字）。` };
  }
  if (text === '') return { ok: false, error: '文章を入力してください。' };
  if (text.length > MAX_READING_TEXT_LENGTH) {
    return { ok: false, error: `文章は ${MAX_READING_TEXT_LENGTH} 文字以内にしてください（今は ${text.length} 文字）。` };
  }
  return { ok: true, title, text };
};
