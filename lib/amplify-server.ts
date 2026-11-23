import 'server-only';
import { createServerRunner } from '@aws-amplify/adapter-nextjs';
import { fetchUserAttributes, getCurrentUser } from 'aws-amplify/auth/server';
import { cookies } from 'next/headers';
import outputs from '@/amplify_outputs.json';

export const { runWithAmplifyServerContext } = createServerRunner({ config: outputs });

export type SessionUser = { sub: string; email: string };

/** ログイン中ユーザー(未ログインなら null)。Cookie のセッションをサーバー側で検証する。 */
export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    return await runWithAmplifyServerContext({
      nextServerContext: { cookies },
      operation: async (contextSpec) => {
        const { userId } = await getCurrentUser(contextSpec);
        const attrs = await fetchUserAttributes(contextSpec);
        return { sub: userId, email: attrs.email ?? '' };
      },
    });
  } catch {
    return null;
  }
}
