import { type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { path: '/', label: 'Focus', icon: '◎' },
  { path: '/dump', label: 'Brain Dump', icon: '⚡' },
  { path: '/worries', label: 'Worries', icon: '☁' },
  { path: '/stats', label: 'Stats', icon: '◈' },
  { path: '/settings', label: 'Settings', icon: '⚙' },
];

interface LayoutProps {
  children: ReactNode;
  panicActive: boolean;
  onPanicToggle: () => void;
}

export default function Layout({ children, panicActive, onPanicToggle }: LayoutProps) {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)]">
        <h1 className="text-lg font-semibold tracking-tight text-[var(--color-text-secondary)]">
          ◎ focus
        </h1>
        <button
          onClick={onPanicToggle}
          className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
            panicActive
              ? 'bg-[var(--color-teal-soft)] text-[var(--color-teal)]'
              : 'bg-[var(--color-bg-elevated)] text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          {panicActive ? 'calm mode on' : 'overwhelmed?'}
        </button>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="flex-1"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom nav — mobile-first */}
      <nav className="flex items-center justify-around py-3 border-t border-[var(--color-border)] bg-[var(--color-bg)]">
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors min-w-[56px] ${
                active
                  ? 'text-[var(--color-accent)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
