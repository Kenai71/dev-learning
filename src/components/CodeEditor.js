'use client';

import { useState, useRef, useEffect } from 'react';
import { Play, Clipboard, RefreshCw, Cpu, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getAntiCheatDialogue } from '../services/gemini';

export default function CodeEditor({ 
  initialCode = '', 
  language = 'javascript', 
  userLanguage = 'pt-BR', 
  onSubmit, 
  challengeText = '' 
}) {
  const [code, setCode] = useState(initialCode);
  const [lines, setLines] = useState(['1']);
  const [cheatModalOpen, setCheatModalOpen] = useState(false);
  const [cheatMessage, setCheatMessage] = useState('');
  const [isCompiling, setIsCompiling] = useState(false);
  
  const textareaRef = useRef(null);

  // Sync line numbers
  useEffect(() => {
    const lineCount = code.split('\n').length;
    setLines(Array.from({ length: Math.max(1, lineCount) }, (_, i) => String(i + 1)));
  }, [code]);

  // Sync initial code
  useEffect(() => {
    setCode(initialCode);
  }, [initialCode]);

  // Keystroke Paste Detection
  const handleKeyDown = (e) => {
    // Detect Ctrl+V / Cmd+V
    if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
      triggerCheatWarning();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault(); // Block direct pasting
    triggerCheatWarning();
  };

  const triggerCheatWarning = async () => {
    // Retrieve custom witty dialogue from Gemini AI
    const message = await getAntiCheatDialogue(userLanguage);
    setCheatMessage(message);
    setCheatModalOpen(true);
  };

  const handleTextareaChange = (e) => {
    const val = e.target.value;
    
    // Safety check for instant massive copy paste if keyboard shortcut bypasses keydown
    if (val.length - code.length > 50) {
      triggerCheatWarning();
      return;
    }

    setCode(val);
  };

  const executeCode = () => {
    setIsCompiling(true);
    setTimeout(() => {
      setIsCompiling(false);
      if (onSubmit) {
        onSubmit(code);
      }
    }, 1800); // Simulated sandbox execution delay
  };

  const resetEditor = () => {
    setCode(initialCode);
  };

  // Basic markup for mock syntax coloring
  const highlightCode = (rawCode) => {
    if (!rawCode) return <span className="text-slate-400">// Digite seu código...</span>;
    
    const keywords = /\b(const|let|var|function|return|if|else|while|for|do|typeof|true|false)\b/g;
    const strings = /(["'`])(.*?)\1/g;
    const numbers = /\b(\d+)\b/g;
    const comments = /(\/\/.*)/g;

    const parts = rawCode.split(/(\s+)/);
    return parts.map((part, index) => {
      if (keywords.test(part)) {
        return <span key={index} className="text-pink-500 font-bold">{part}</span>;
      }
      if (strings.test(part)) {
        return <span key={index} className="text-yellow-300 font-medium">{part}</span>;
      }
      if (numbers.test(part)) {
        return <span key={index} className="text-cyan-400 font-medium">{part}</span>;
      }
      if (comments.test(part)) {
        return <span key={index} className="text-slate-500 italic">{part}</span>;
      }
      return <span key={index} className="text-slate-100">{part}</span>;
    });
  };

  return (
    <div className="w-full flex flex-col rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800/80 bg-slate-900/90 backdrop-blur-xl shadow-2xl relative">
      
      {/* Editor Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950/80 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500/80" />
            <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <span className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>
          <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5 ml-2">
            <Cpu className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            COMPANION_CONSOLE.sh ({language})
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={resetEditor}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer transition-colors"
            title={userLanguage === 'pt-BR' ? 'Resetar Código' : 'Reset Code'}
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Editor Main Body */}
      <div className="flex flex-1 min-h-[220px] font-mono text-sm relative leading-relaxed">
        {/* Line Numbers */}
        <div className="w-12 py-3 bg-slate-950/50 text-right pr-3 select-none border-r border-slate-800 text-slate-600">
          {lines.map((ln) => (
            <div key={ln}>{ln}</div>
          ))}
        </div>

        {/* Code Input Area */}
        <div className="flex-1 relative p-3">
          {/* Overlay highlighted code */}
          <pre className="absolute inset-0 p-3 pointer-events-none whitespace-pre-wrap break-all overflow-hidden font-mono z-0">
            {highlightCode(code)}
          </pre>

          {/* Actual textarea for user typing */}
          <textarea
            ref={textareaRef}
            value={code}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            className="absolute inset-0 p-3 bg-transparent text-transparent caret-cyan-400 selection:bg-slate-700/60 font-mono resize-none focus:outline-none w-full h-full whitespace-pre-wrap break-all overflow-y-auto z-10"
            spellCheck="false"
            id="editor-input-area"
          />
        </div>
        
        {/* Floating holographic companion helper */}
        <div className="absolute right-4 bottom-4 flex items-center gap-1 bg-cyan-950/40 border border-cyan-800/40 backdrop-blur-md rounded-full px-2.5 py-1 text-[10px] font-semibold text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.3)] select-none">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
          AI Core Online
        </div>
      </div>

      {/* Code Editor Actions Footer */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950/60 border-t border-slate-800">
        <span className="text-[11px] text-slate-500 italic">
          {userLanguage === 'pt-BR' 
            ? "Nota: Escreva manualmente para exercitar a memória muscular." 
            : "Note: Type manually to train muscle memory."}
        </span>
        
        <button
          onClick={executeCode}
          disabled={isCompiling}
          id="btn-run-code"
          className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white font-semibold text-xs cursor-pointer hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
        >
          {isCompiling ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              {userLanguage === 'pt-BR' ? 'Compilando Sandbox...' : 'Compiling Sandbox...'}
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              {userLanguage === 'pt-BR' ? 'Rodar Testes' : 'Run Tests'}
            </>
          )}
        </button>
      </div>

      {/* Humorous Witty Anti-Cheat Hologram modal */}
      <AnimatePresence>
        {cheatModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center z-50"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 20 }}
              className="max-w-md flex flex-col items-center gap-4"
            >
              {/* Holographic glowing hologram mascot circle */}
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-cyan-400 to-indigo-500 flex items-center justify-center p-0.5 shadow-[0_0_30px_rgba(6,182,212,0.6)] animate-pulse relative">
                <div className="absolute inset-0 rounded-full border border-cyan-300 animate-ping opacity-35" />
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center">
                  <Cpu className="w-10 h-10 text-cyan-400" />
                </div>
              </div>

              <h3 className="text-lg font-mono font-bold text-cyan-400 tracking-wider uppercase">
                {userLanguage === 'pt-BR' ? '🚨 FLUXO DE COLA INTERCEPTADO' : '🚨 COPY-PASTE BLOCK DETECTED'}
              </h3>
              
              <p className="text-slate-300 font-mono text-sm leading-relaxed border-l-2 border-cyan-500 pl-4 py-1.5 text-left bg-cyan-950/20 max-h-[140px] overflow-y-auto">
                "{cheatMessage || (userLanguage === 'pt-BR' 
                  ? "Ops! Que tal escrevermos este código juntos de forma manual para acelerar o seu cérebro de desenvolvedor?" 
                  : "Whoops! Let's type this code down manually to boost your developer memory! Can we do that?")}"
              </p>

              <button
                onClick={() => setCheatModalOpen(false)}
                className="mt-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-mono text-xs font-semibold hover:shadow-[0_0_15px_rgba(6,182,212,0.6)] transition-all cursor-pointer hover:scale-105 active:scale-95"
              >
                {userLanguage === 'pt-BR' ? 'Entendido, vou digitar!' : 'Got it, let me type!'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
