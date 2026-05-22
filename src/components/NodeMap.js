'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, RefreshCw, Lock, Sparkles, Trophy, Award } from 'lucide-react';
import { PROGRESSION_NODES } from '../services/db';

export default function NodeMap({ 
  completedNodes = [], 
  currentLanguageName = 'javascript', 
  userLanguage = 'pt-BR', 
  onNodeClick 
}) {
  
  // Find current active node (the first one not in completedNodes)
  const activeNodeIndex = PROGRESSION_NODES.findIndex(node => !completedNodes.includes(node.id));
  const activeIndex = activeNodeIndex === -1 ? PROGRESSION_NODES.length : activeNodeIndex;

  // Determine offsets for zig-zag vertical positions
  const getXOffset = (idx) => {
    const positions = ['col-start-2 justify-self-center', 'col-start-3 justify-self-center', 'col-start-2 justify-self-center', 'col-start-1 justify-self-center'];
    return positions[idx % 4];
  };

  // Node statuses: 'completed', 'active', 'locked'
  const getNodeStatus = (node, idx) => {
    if (completedNodes.includes(node.id)) return 'completed';
    if (idx === activeIndex) return 'active';
    return 'locked';
  };

  // Node icons
  const getNodeIcon = (node, status) => {
    if (status === 'locked') return <Lock className="w-5 h-5 text-slate-500" />;
    
    switch (node.type) {
      case 'gateway':
        return <Trophy className={`w-6 h-6 ${status === 'active' ? 'text-amber-400 animate-bounce' : 'text-slate-400'}`} />;
      case 'review':
        return <RefreshCw className={`w-5 h-5 ${status === 'active' ? 'text-cyan-400 animate-spin-slow' : 'text-slate-400'}`} />;
      default:
        return <BookOpen className={`w-5 h-5 ${status === 'active' ? 'text-indigo-400' : 'text-slate-400'}`} />;
    }
  };

  // Glowing boundary styling for node states
  const getNodeStyles = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-gradient-to-tr from-emerald-500 to-green-400 border-2 border-emerald-300 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)] cursor-pointer';
      case 'active':
        return 'bg-slate-900 border-3 border-cyan-400 text-cyan-400 shadow-[0_0_25px_rgba(6,182,212,0.8)] cursor-pointer ring-4 ring-cyan-500/20';
      default:
        return 'bg-slate-800/80 border border-slate-700/80 text-slate-500 cursor-not-allowed opacity-75';
    }
  };

  return (
    <div className="w-full relative py-12 flex flex-col items-center">
      
      {/* Path title card */}
      <div className="mb-10 text-center font-mono select-none">
        <span className="text-xs text-cyan-400 font-bold uppercase tracking-widest px-3 py-1 bg-cyan-950/40 border border-cyan-800/30 rounded-full">
          {userLanguage === 'pt-BR' ? 'Jornada de Aprendizado' : 'Learning Journey'}
        </span>
        <h2 className="text-2xl font-black text-slate-800 dark:text-white mt-3 capitalize">
          {currentLanguageName}
        </h2>
      </div>

      {/* Grid containing vertical timeline */}
      <div className="w-full max-w-lg grid grid-cols-3 gap-y-12 items-center relative px-6">
        
        {/* Neon connector lines using absolute SVG overlays */}
        <div className="absolute top-10 bottom-10 left-0 right-0 pointer-events-none -z-10 flex justify-center">
          <svg className="w-full h-full min-h-[500px]" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M 250,20 Q 350,110 250,200 T 150,380 Q 250,470 250,560 T 350,740 Q 250,830 250,920"
              fill="none"
              stroke="url(#neonGradient)"
              strokeWidth="5"
              strokeLinecap="round"
              className="stroke-slate-200 dark:stroke-slate-800/60 transition-all duration-1000"
            />
            {/* Active glowing progressive line overlay */}
            <path
              d="M 250,20 Q 350,110 250,200 T 150,380 Q 250,470 250,560 T 350,740 Q 250,830 250,920"
              fill="none"
              stroke="url(#activeGradient)"
              strokeWidth="5"
              strokeDasharray="1000"
              strokeDashoffset={1000 - (activeIndex * (1000 / PROGRESSION_NODES.length))}
              strokeLinecap="round"
              className="drop-shadow-[0_0_8px_rgba(6,182,212,0.8)] transition-all duration-1000"
            />
            
            <defs>
              <linearGradient id="neonGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <linearGradient id="activeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="50%" stopColor="#06b6d4" />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Concept progression nodes map */}
        {PROGRESSION_NODES.map((node, index) => {
          const status = getNodeStatus(node, index);
          const xClass = getXOffset(index);
          const title = userLanguage === 'pt-BR' ? node.titlePt : node.titleEn;

          return (
            <div key={node.id} className={`flex flex-col items-center ${xClass} relative group`}>
              
              {/* Tooltip on node hover */}
              <AnimatePresence>
                {status !== 'locked' && (
                  <div className="absolute -top-10 opacity-0 group-hover:opacity-100 scale-95 group-hover:scale-100 transition-all duration-300 pointer-events-none bg-slate-900 text-white font-mono text-[10px] py-1 px-2.5 rounded-md border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.4)] whitespace-nowrap z-25">
                    {status === 'completed' 
                      ? (userLanguage === 'pt-BR' ? 'Concluído! ✔' : 'Completed! ✔') 
                      : (userLanguage === 'pt-BR' ? 'Praticar ⚡' : 'Practice ⚡')}
                  </div>
                )}
              </AnimatePresence>

              {/* Glowing decorative rings on active nodes */}
              {status === 'active' && (
                <div className="absolute w-20 h-20 rounded-full border border-cyan-400/30 animate-ping pointer-events-none z-0" />
              )}

              {/* Node Button */}
              <motion.button
                whileHover={status !== 'locked' ? { scale: 1.12, y: -2 } : {}}
                whileTap={status !== 'locked' ? { scale: 0.94 } : {}}
                onClick={() => status !== 'locked' && onNodeClick && onNodeClick(node, status)}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 relative z-10 ${getNodeStyles(status)}`}
                disabled={status === 'locked'}
                aria-label={`Node ${title}`}
                id={`node-${node.id}`}
              >
                {getNodeIcon(node, status)}
              </motion.button>

              {/* Node Title underneath */}
              <span className={`text-[11px] font-bold text-center mt-2.5 max-w-[100px] select-none font-mono ${
                status === 'completed' 
                  ? 'text-emerald-500' 
                  : status === 'active' 
                    ? 'text-cyan-400 font-extrabold animate-pulse' 
                    : 'text-slate-500 dark:text-slate-600'
              }`}>
                {title}
              </span>

            </div>
          );
        })}

      </div>
    </div>
  );
}
