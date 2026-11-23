'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Authenticator, useAuthenticator } from '@aws-amplify/ui-react';
import { I18n } from 'aws-amplify/utils';
import { translations } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import PageShell from '@/components/PageShell';

I18n.putVocabularies(translations);
I18n.setLanguage('ja');

function Redirector() {
  const { authStatus } = useAuthenticator((c) => [c.authStatus]);
  const router = useRouter();
  useEffect(() => {
    if (authStatus === 'authenticated') {
      router.replace('/account');
      router.refresh(); // サーバー側のセッション表示も更新
    }
  }, [authStatus, router]);
  return null;
}

export default function LoginPage() {
  return (
    <PageShell>
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-extrabold text-[#ff2e63] mb-6 text-center">ログイン / 会員登録</h1>
        <Authenticator
          loginMechanisms={['email']}
          signUpAttributes={[]}
          initialState="signIn"
        >
          <Redirector />
        </Authenticator>
      </div>
    </PageShell>
  );
}
