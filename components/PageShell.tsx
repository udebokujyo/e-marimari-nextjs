import Link from 'next/link';
import { Heart } from 'lucide-react';
import AuthLinks from './AuthLinks';

/** 会員系ページ共通の枠(ヘッダー + フッター)。トップページと同じ配色。 */
export default function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white text-[#252a34] flex flex-col">
      <header className="sticky top-0 z-50 bg-white border-b-4 border-[#08d9d6]">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2 text-2xl font-extrabold text-[#ff2e63] tracking-wider hover:opacity-80 transition">
            <Heart className="fill-current w-7 h-7" />
            <span>e-marimari</span>
          </Link>
          <nav className="flex items-center gap-5 text-base">
            <AuthLinks />
          </nav>
        </div>
      </header>
      <main className="flex-1 container mx-auto max-w-5xl px-4 py-12">{children}</main>
      <footer className="bg-[#252a34] text-white py-8 text-center text-sm">
        <div className="flex justify-center gap-6 mb-3 opacity-80">
          <Link href="/legal/tokushoho" className="hover:text-[#08d9d6]">特定商取引法に基づく表記</Link>
          <Link href="/legal/terms" className="hover:text-[#08d9d6]">利用規約</Link>
          <Link href="/legal/privacy" className="hover:text-[#08d9d6]">プライバシーポリシー</Link>
        </div>
        <p className="font-bold opacity-80">&copy; 2025 e-marimari Inc. All Rights Reserved.</p>
      </footer>
    </div>
  );
}
