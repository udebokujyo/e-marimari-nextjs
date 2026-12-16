"use server";
// 管理ページから呼ぶサーバーアクション。ログイン以外は、毎回ログイン済みかを確かめる。
import { revalidatePath } from 'next/cache';
import { checkPassword, endSession, isLoggedIn, startSession } from './auth';
import { addDeck, deleteDeck, DeckNotFoundError, importInitialDecks, listDecks, updateDeck } from '../app/tangocho/deckStore';
import { parseDeckText } from '../app/tangocho/decks';
import { addReading, deleteReading, parseReadingInput, ReadingNotFoundError, updateReading } from '../listening/readingStore';

export type FormState = { error?: string; message?: string };

const refresh = () => {
  revalidatePath('/admin');
  revalidatePath('/app/tangocho/cards');
  revalidatePath('/listening');
};

export const login = async (_prev: FormState, formData: FormData): Promise<FormState> => {
  const password = String(formData.get('password') ?? '');
  if (!checkPassword(password)) {
    return { error: 'パスワードが違います。' };
  }
  await startSession();
  refresh();
  return {};
};

export const logout = async () => {
  await endSession();
  refresh();
};

export const addDeckAction = async (_prev: FormState, formData: FormData): Promise<FormState> => {
  if (!(await isLoggedIn())) {
    return { error: 'ログインし直してください。' };
  }
  const result = parseDeckText(String(formData.get('text') ?? ''));
  if (!result.ok) {
    return { error: result.error };
  }
  try {
    await addDeck(result.title, result.cards);
  } catch (e) {
    console.error(e);
    return { error: '保存できませんでした。時間をおいてもう一度試してください。' };
  }
  refresh();
  return { message: `「${result.title}」（${result.cards.length} 枚）を追加しました。` };
};

export const updateDeckAction = async (_prev: FormState, formData: FormData): Promise<FormState> => {
  if (!(await isLoggedIn())) {
    return { error: 'ログインし直してください。' };
  }
  const id = String(formData.get('id') ?? '');
  if (id === '') {
    return { error: '編集する単語帳が指定されていません。' };
  }
  const result = parseDeckText(String(formData.get('text') ?? ''));
  if (!result.ok) {
    return { error: result.error };
  }
  try {
    await updateDeck(id, result.title, result.cards);
  } catch (e) {
    if (e instanceof DeckNotFoundError) {
      return { error: 'この単語帳は削除されています。ページを読み込み直してください。' };
    }
    console.error(e);
    return { error: '保存できませんでした。時間をおいてもう一度試してください。' };
  }
  refresh();
  return { message: `「${result.title}」（${result.cards.length} 枚）を保存しました。` };
};

export const deleteDeckAction = async (_prev: FormState, formData: FormData): Promise<FormState> => {
  if (!(await isLoggedIn())) {
    return { error: 'ログインし直してください。' };
  }
  const id = String(formData.get('id') ?? '');
  if (id === '') {
    return { error: '削除する単語帳が指定されていません。' };
  }
  try {
    await deleteDeck(id);
  } catch (e) {
    console.error(e);
    return { error: '削除できませんでした。時間をおいてもう一度試してください。' };
  }
  refresh();
  return {};
};

export const importInitialDecksAction = async (): Promise<FormState> => {
  if (!(await isLoggedIn())) {
    return { error: 'ログインし直してください。' };
  }
  try {
    // 二重に登録しないよう、空のときだけ取り込む
    if ((await listDecks()).length > 0) {
      return { error: 'すでに単語帳があるため、取り込みませんでした。' };
    }
    await importInitialDecks();
  } catch (e) {
    console.error(e);
    return { error: '取り込めませんでした。時間をおいてもう一度試してください。' };
  }
  refresh();
  return { message: '初期データを取り込みました。' };
};

export const addReadingAction = async (_prev: FormState, formData: FormData): Promise<FormState> => {
  if (!(await isLoggedIn())) {
    return { error: 'ログインし直してください。' };
  }
  const result = parseReadingInput(String(formData.get('title') ?? ''), String(formData.get('text') ?? ''));
  if (!result.ok) {
    return { error: result.error };
  }
  try {
    await addReading(result.title, result.text);
  } catch (e) {
    console.error(e);
    return { error: '保存できませんでした。時間をおいてもう一度試してください。' };
  }
  refresh();
  return { message: `「${result.title}」を追加しました。` };
};

export const updateReadingAction = async (_prev: FormState, formData: FormData): Promise<FormState> => {
  if (!(await isLoggedIn())) {
    return { error: 'ログインし直してください。' };
  }
  const id = String(formData.get('id') ?? '');
  if (id === '') {
    return { error: '編集する文章が指定されていません。' };
  }
  const result = parseReadingInput(String(formData.get('title') ?? ''), String(formData.get('text') ?? ''));
  if (!result.ok) {
    return { error: result.error };
  }
  try {
    await updateReading(id, result.title, result.text);
  } catch (e) {
    if (e instanceof ReadingNotFoundError) {
      return { error: 'この文章は削除されています。ページを読み込み直してください。' };
    }
    console.error(e);
    return { error: '保存できませんでした。時間をおいてもう一度試してください。' };
  }
  refresh();
  return { message: `「${result.title}」を保存しました。` };
};

export const deleteReadingAction = async (_prev: FormState, formData: FormData): Promise<FormState> => {
  if (!(await isLoggedIn())) {
    return { error: 'ログインし直してください。' };
  }
  const id = String(formData.get('id') ?? '');
  if (id === '') {
    return { error: '削除する文章が指定されていません。' };
  }
  try {
    await deleteReading(id);
  } catch (e) {
    console.error(e);
    return { error: '削除できませんでした。時間をおいてもう一度試してください。' };
  }
  refresh();
  return {};
};
