'use client';

import { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ThemeToggle({ initialTheme = 'dark', onChange }) {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    if (onChange) onChange(theme);
  }, [theme, onChange]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <button
      id="btn-theme-toggle"
      onClick={toggleTheme}
      className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 cursor-pointer shadow-md hover:shadow-lg transition-all duration-300 relative overflow-hidden focus:outline-none focus:ring-2 focus:ring-cyan-500"
      aria-label="Toggle Theme"
    >
      <motion.div
        initial={false}
        animate={{ rotate: theme === 'dark' ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="relative w-5 h-5 flex items-center justify-center"
      >
        {theme === 'dark' ? (
          <Moon className="w-5 h-5 text-slate-300" />
        ) : (
          <Sun className="w-5 h-5 text-slate-600" />
        )}
      </motion.div>
    </button>
  );
}
