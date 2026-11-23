import { defineAuth } from '@aws-amplify/backend';

/** メールアドレス + パスワードでのログイン(確認コードをメール送信) */
export const auth = defineAuth({
  loginWith: {
    email: true,
  },
});
