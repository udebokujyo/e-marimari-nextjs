"use client";
import React, { useActionState, useEffect, useRef, useState } from 'react';
import { LogIn, Pencil, Plus, Save, Trash2, Upload } from 'lucide-react';
import { login, addDeckAction, updateDeckAction, deleteDeckAction, importInitialDecksAction, type FormState } from './actions';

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

// 一覧の1行。「編集」を押すと、今の内容を入れた入力欄がその下に開く
export const DeckListItem = ({ id, title, cardCount, text }: { id: string; title: string; cardCount: number; text: string }) => {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <li className="border-2 border-gray-100 rounded-2xl p-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-bold">{title}</p>
          <p className="text-sm text-gray-400 font-bold">{cardCount} 枚</p>
        </div>
        <div className="flex items-start gap-2">
          <button
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className="inline-flex items-center gap-1 text-sm font-bold text-gray-500 border-2 border-gray-200 px-4 py-2 rounded-full hover:text-[#08a5a3] hover:border-[#08d9d6] transition"
          >
            <Pencil className="w-4 h-4" />
            {isEditing ? '閉じる' : '編集'}
          </button>
          <DeleteDeckButton id={id} title={title} />
        </div>
      </div>
      {isEditing && <EditDeckForm id={id} text={text} onSaved={() => setIsEditing(false)} />}
    </li>
  );
};

const EditDeckForm = ({ id, text, onSaved }: { id: string; text: string; onSaved: () => void }) => {
  const [state, formAction, isPending] = useActionState(updateDeckAction, initialState);

  // 保存できたら入力欄を閉じる
  useEffect(() => {
    if (state.message) onSaved();
  }, [state, onSaved]);

  return (
    <form action={formAction} className="mt-4 space-y-3">
      <input type="hidden" name="id" value={id} />
      <textarea
        name="text"
        rows={12}
        required
        defaultValue={text}
        aria-label="単語帳のテキスト"
        className="w-full p-4 border-2 border-gray-200 rounded-xl font-mono text-sm focus:outline-none focus:border-[#08d9d6] focus:bg-[#f0ffff] transition"
      />
      <p className="text-xs text-gray-500">1行目がタイトル、2行目以降が「表面 TAB 裏面」です。行を消すとカードが消え、行を足すとカードが増えます。</p>
      <Message state={state} />
      <button type="submit" disabled={isPending} className={primaryButton}>
        <Save className="w-5 h-5" />
        {isPending ? '保存中...' : '保存'}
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
