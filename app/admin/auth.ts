// 管理者ログインの判定（サーバー側でだけ使う）。
// ログインすると、有効期限とその署名を入れた Cookie を発行する。署名の鍵は ADMIN_PASSWORD から作るので、
// パスワードを変えると、それまでのログインはすべて無効になる。
import { createHash, createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';

const COOKIE_NAME = 'tangocho_admin';
const SESSION_SECONDS = 60 * 60 * 12; // 12時間

const getPassword = () => process.env.ADMIN_PASSWORD ?? '';

export const isPasswordConfigured = () => getPassword() !== '';

const sign = (value: string) =>
  createHmac('sha256', createHash('sha256').update(`tangocho-admin:${getPassword()}`).digest())
    .update(value)
    .digest('hex');

// 長さが違っても比較にかかる時間が変わらないよう、ハッシュにしてから比べる
const safeEqual = (a: string, b: string) =>
  timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());

export const checkPassword = (input: string) => isPasswordConfigured() && safeEqual(input, getPassword());

export const startSession = async () => {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const store = await cookies();
  store.set(COOKIE_NAME, `${expiresAt}.${sign(String(expiresAt))}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_SECONDS,
  });
};

export const endSession = async () => {
  const store = await cookies();
  store.delete(COOKIE_NAME);
};

export const isLoggedIn = async () => {
  if (!isPasswordConfigured()) return false;
  const store = await cookies();
  const value = store.get(COOKIE_NAME)?.value;
  if (!value) return false;
  const [expiresAt, signature] = value.split('.');
  if (!expiresAt || !signature) return false;
  if (Number(expiresAt) < Date.now() / 1000) return false;
  return safeEqual(signature, sign(expiresAt));
};
