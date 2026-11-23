'use client';

import { useEffect, useState } from 'react';
import { getCurrentUser } from 'aws-amplify/auth';
import { Hub } from 'aws-amplify/utils';
import Link from 'next/link';

/** ヘッダー用: ログイン状態に応じてリンクを切り替える。 */
export default function AuthLinks({ onNavigate }: { onNavigate?: () => void }) {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    const check = () =>
      getCurrentUser()
        .then(() => setSignedIn(true))
        .catch(() => setSignedIn(false));
    check();
    return Hub.listen('auth', check);
  }, []);

  const base = 'font-bold transition';
  if (signedIn === null) return <span className="w-24" aria-hidden />;

  return signedIn ? (
    <>
      <Link href="/members" onClick={onNavigate} className={`${base} hover:text-[#ff2e63]`}>MEMBERS</Link>
      <Link href="/account" onClick={onNavigate} className={`${base} hover:text-[#ff2e63]`}>マイページ</Link>
    </>
  ) : (
    <>
      <Link href="/pricing" onClick={onNavigate} className={`${base} hover:text-[#ff2e63]`}>PRICING</Link>
      <Link
        href="/login"
        onClick={onNavigate}
        className="bg-[#ff2e63] text-white px-5 py-2 rounded-full font-bold shadow-[0_3px_0_#c70039] hover:opacity-90 transition"
      >
        ログイン
      </Link>
    </>
  );
}
