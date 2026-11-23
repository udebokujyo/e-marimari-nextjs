'use client';

import { Amplify } from 'aws-amplify';
import outputs from '@/amplify_outputs.json';

// ブラウザ側の Amplify 設定。ssr: true でセッションを Cookie に保存する。
Amplify.configure(outputs, { ssr: true });

export default function ConfigureAmplify() {
  return null;
}
