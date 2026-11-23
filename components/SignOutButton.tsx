'use client';

import { signOut } from 'aws-amplify/auth';
import { useRouter } from 'next/navigation';

export default function SignOutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await signOut();
        router.replace('/');
        router.refresh();
      }}
      className="border-2 border-gray-300 text-gray-600 px-6 py-2 rounded-full font-bold hover:border-[#ff2e63] hover:text-[#ff2e63] transition"
    >
      ログアウト
    </button>
  );
}
