'use client';

import { motion } from 'framer-motion';

export default function LevelProgress({ level = 1, language = 'pt-BR' }) {
  // Level names
  const levelNames = {
    'pt-BR': {
      1: 'Sem Experiência',
      2: 'Novato',
      3: 'Intermediário',
      4: 'Avançado'
    },
    'en': {
      1: 'No Experience',
      2: 'Novice',
      3: 'Intermediate',
      4: 'Advanced'
    }
  };

  const activeName = levelNames[language]?.[level] || levelNames['pt-BR']?.[level];

  // Active glowing segment color depends on level
  const getSegmentColor = (idx) => {
    if (idx < level) {
      switch (level) {
        case 1:
          return 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]';
        case 2:
          return 'bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]';
        case 3:
          return 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]';
        case 4:
          return 'bg-fuchsia-500 shadow-[0_0_12px_rgba(217,70,239,0.6)]';
        default:
          return 'bg-cyan-500';
      }
    }
    return 'bg-slate-200 dark:bg-slate-800';
  };

  return (
    <div className="w-full flex flex-col items-center gap-1.5">
      {/* 4 Segmented Rounded Bar */}
      <div className="w-full flex gap-1 h-2 rounded-full overflow-hidden p-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80">
        {[0, 1, 2, 3].map((idx) => (
          <motion.div
            key={idx}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: idx * 0.1, duration: 0.3 }}
            className={`flex-1 h-full rounded-full transition-all duration-500 ${getSegmentColor(idx)}`}
          />
        ))}
      </div>
      
      {/* Level label */}
      <span className="text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400">
        {activeName}
      </span>
    </div>
  );
}
