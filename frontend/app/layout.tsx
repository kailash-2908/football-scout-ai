import './globals.css';
import { Plus_Jakarta_Sans, Fraunces, JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-body'
});
const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  num: 'oldstyle-nums',
});
const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata = {
  title: 'Football Scout AI',
  description: 'Professional multi-agent football scouting assistant',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${jakarta.variable} ${fraunces.variable} ${jetbrains.variable} font-sans text-[var(--color-ink)] bg-[var(--color-canvas)]`}>
        <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-white/80 border-b border-slate-200 transition-all duration-300">
          <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-[var(--color-primary)] rounded-xl flex items-center justify-center text-white shadow-lg group-hover:rotate-12 transition-transform">
                <span className="text-xl">⚽</span>
              </div>
              <span className="text-xl font-display font-bold tracking-tight text-[var(--color-primary)]">
                Football<span className="text-slate-400">Scout</span> AI
              </span>
            </Link>

            <nav className="flex gap-8 items-center">
              <Link href="/" className="text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-primary)] transition-colors relative group">
                Search
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[var(--color-primary)] transition-all group-hover:w-full" />
              </Link>
              <Link href="/watchlist" className="text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-primary)] transition-colors relative group">
                Watchlist
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[var(--color-primary)] transition-all group-hover:w-full" />
              </Link>
              <Link href="/compare" className="text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-primary)] transition-colors relative group">
                Compare
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[var(--color-primary)] transition-all group-hover:w-full" />
              </Link>
            </nav>
          </div>
        </header>

        <main className="relative min-h-screen max-w-7xl mx-auto px-6 py-8 blueprint-overlay">
          {children}
        </main>
      </body>
    </html>
  );
}
