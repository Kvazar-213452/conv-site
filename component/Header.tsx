import type { ReactNode } from 'react';
import Link from 'next/link';
import { THEMES } from '@/lib/const';
import '@/style/header.css';

const themeSymbols: Record<keyof typeof THEMES, string> = {
  dark: '◐',
  light: '☼',
  nord: '❄',
  rose: '✿',
  matrix: '⌘',
};

function ThemeOptions({ mobile = false }: { mobile?: boolean }) {
  return (Object.entries(THEMES) as [keyof typeof THEMES, { label: string }][]).map(([key, theme]) => (
    <button
      key={key}
      type="button"
      className={mobile ? 'mobile-theme-btn' : 'theme-option'}
      data-theme-option={key}
      role="option"
      aria-selected={key === 'dark'}
    >
      <span className={mobile ? 'mobile-theme-btn-icon' : 'theme-option-icon'} aria-hidden="true">{themeSymbols[key]}</span>
      {theme.label}
      {!mobile && <span className="theme-option-check" aria-hidden="true">{key === 'dark' ? '✓' : ''}</span>}
    </button>
  ));
}

export default function Header({ search }: { search: ReactNode }) {
  return (
    <header className="header">
      <div className="header-inner">
        <Link prefetch={false} href="/" className="logo">
          <span className="logo-icon" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 16 16"><path d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM11.5 9v2.5H9v2h2.5V16h2v-2.5H16v-2h-2.5V9z" /></svg>
          </span>
          <span className="logo-name">Utilixio</span>
          <span className="logo-badge">FREE</span>
        </Link>

        <nav className="nav-desktop" aria-label="Main navigation">
          <Link prefetch={false} href="/#tools">Browse tools</Link>
          <Link prefetch={false} href="/blog">Guides</Link>
          <Link prefetch={false} href="/contacts">Contacts</Link>
          {search}
          <details className="theme-switcher">
            <summary className="btn-theme" aria-label="Choose color theme">
              <span data-theme-current-symbol aria-hidden="true">{themeSymbols.dark}</span>
              <span data-theme-current>Dark</span>
              <span className="btn-theme-chevron" aria-hidden="true">▾</span>
            </summary>
            <div className="theme-dropdown" role="listbox" aria-label="Choose theme"><ThemeOptions /></div>
          </details>
        </nav>

        <details className="mobile-nav-details">
          <summary className="burger" aria-label="Open main menu">
            <span className="burger-line" /><span className="burger-line" /><span className="burger-line" />
          </summary>
          <nav id="mobile-nav" className="mobile-menu" aria-label="Mobile navigation">
            <Link prefetch={false} href="/#tools">Browse tools</Link>
            <Link prefetch={false} href="/blog">Guides</Link>
            <Link prefetch={false} href="/contacts">Contacts</Link>
            <details className="mobile-theme-section">
              <summary className="mobile-theme-label">Choose a color theme: <span data-theme-current>Dark</span></summary>
              <div className="mobile-theme-grid" role="listbox" aria-label="Choose theme"><ThemeOptions mobile /></div>
            </details>
          </nav>
        </details>
      </div>
    </header>
  );
}
