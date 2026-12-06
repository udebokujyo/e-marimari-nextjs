"use client";
import React, { useActionState, useEffect, useRef } from 'react';
import { LogIn, Plus, Trash2, Upload } from 'lucide-react';
import { login, addDeckAction, deleteDeckAction, importInitialDecksAction, type FormState } from './actions';

const initialState: FormState = {};

const primaryButton =
  'inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#ff2e63] to-[#ff7eb3] text-white font-bold px-6 py-3 rounded-full shadow-[0_4px_0_#c70039] hover:opacity-90 active:shadow-none active:translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed';

const Message = ({ state }: { state: FormState }) => (
  <>
    {state.error && <p className="text-sm font-bold text-[#ff2e63]" role="alert">{state.error}</p>}
    {state.message && <p className="text-sm font-bold text-[#08a5a3]" role="status">{state.message}</p>}
  </>
);

export const LoginForm = () => {
  const [state, formAction, isPending] = useActionState(login, initialState);
  return (
    <form action={formAction} className="bg-white p-8 rounded-3xl shadow-lg space-y-4">
      <label className="block font-bold text-[#ff2e63]" htmlFor="password">管理者パスワード</label>
      <input
        id="password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#08d9d6] focus:bg-[#f0ffff] transition"
      />
      <Message state={state} />
      <button type="submit" disabled={isPending} className={`${primaryButton} w-full`}>
        <LogIn className="w-5 h-5" />
        {isPending ? 'ログイン中...' : 'ログイン'}
      </button>
    </form>
  );
};

export const AddDeckForm = () => {
  const [state, formAction, isPending] = useActionState(addDeckAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  // 追加できたら入力欄を空にする
  useEffect(() => {
    if (state.message) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <label className="block font-bold text-[#ff2e63]" htmlFor="deck-text">単語帳のテキスト</label>
      <p className="text-sm text-gray-500 leading-relaxed">
        1行目にタイトル、2行目以降に「表面 TAB 裏面」を1行1枚で入力します（取得ボタンでコピーされる形式と同じです）。
      </p>
      <textarea
        id="deck-text"
        name="text"
        rows={10}
        required
        placeholder={'中１英単語その３\napple\tりんご\nbook\t本'}
        className="w-full p-4 border-2 border-gray-200 rounded-xl font-mono text-sm focus:outline-none focus:border-[#08d9d6] focus:bg-[#f0ffff] transition"
      />
      <Message state={state} />
      <button type="submit" disabled={isPending} className={primaryButton}>
        <Plus className="w-5 h-5" strokeWidth={3} />
        {isPending ? '追加中...' : '単語帳を追加'}
      </button>
    </form>
  );
};

export const DeleteDeckButton = ({ id, title }: { id: string; title: string }) => {
  const [state, formAction, isPending] = useActionState(deleteDeckAction, initialState);
  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!window.confirm(`「${title}」を削除します。元に戻せません。よろしいですか？`)) e.preventDefault();
      }}
      className="flex flex-col items-end gap-1"
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center gap-1 text-sm font-bold text-gray-500 border-2 border-gray-200 px-4 py-2 rounded-full hover:text-[#ff2e63] hover:border-[#ff2e63] transition disabled:opacity-50"
      >
        <Trash2 className="w-4 h-4" />
        {isPending ? '削除中...' : '削除'}
      </button>
      <Message state={state} />
    </form>
  );
};

export const ImportInitialDecksButton = () => {
  const [state, formAction, isPending] = useActionState(importInitialDecksAction, initialState);
  return (
    <form action={formAction} className="space-y-2">
      <button type="submit" disabled={isPending} className={primaryButton}>
        <Upload className="w-5 h-5" />
        {isPending ? '取り込み中...' : '初期データを取り込む'}
      </button>
      <Message state={state} />
    </form>
  );
};
