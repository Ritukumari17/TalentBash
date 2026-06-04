import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'TalentDash',
  description: 'Compensation intelligence engine.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen flex flex-col">
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group select-none">
              <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-500 text-white rounded-lg flex items-center justify-center shadow-md group-hover:rotate-6 transition-transform duration-300">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="text-2xl font-black tracking-tight text-slate-900">
                Talent<span className="text-indigo-600">Dash</span>
              </span>
            </Link>
            <nav className="hidden md:flex items-center gap-8">
              <Link href="/" className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">Home</Link>
              <Link href="/salaries" className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">Salaries</Link>
              <Link href="/compare" className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">Compare</Link>
            </nav>
            <div className="hidden md:flex items-center gap-4">
              <Link href="/salaries" className="bg-indigo-600 text-white px-6 py-2.5 rounded-full text-sm font-bold hover:bg-indigo-700 hover:shadow-lg hover:-translate-y-0.5 transition-all outline-none">
                Get Started
              </Link>
            </div>
            <button className="md:hidden p-2 text-slate-900 outline-none" aria-label="Toggle menu">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </header>
        
        <main className="flex-grow">
          {children}
        </main>
        
        <footer className="bg-color-surface border-t border-color-border py-8 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-color-muted">
            <p>&copy; {new Date().getFullYear()} TalentDash. All rights reserved.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
