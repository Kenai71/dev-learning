'use client';

import { motion } from 'framer-motion';
import { Code, Trophy } from 'lucide-react';
import JavaScriptIcon from './icons/JavaScriptIcon';
import PythonIcon from './icons/PythonIcon';
import HtmlIcon from './icons/HtmlIcon';
import CssIcon from './icons/CssIcon';
import SqlIcon from './icons/SqlIcon';
import LevelProgress from './LevelProgress';

export default function DashboardView({
  state,
  translations,
  currentLang,
  startLanguage,
  getLangAccents
}) {
  return (
    <motion.div
      key="dashboard"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="flex flex-col gap-8"
    >
      <div className="relative overflow-hidden rounded-3xl p-8 bg-gradient-to-r from-cyan-600 to-blue-600 shadow-xl shadow-cyan-900/20 text-white flex items-center justify-between">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
        <div className="relative z-10">
          <span className="text-sm font-bold text-cyan-200 uppercase tracking-widest block font-mono mb-2">
            {translations.dashboardTitle}
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold mt-1">
            Olá, {state.user?.username}!
          </h1>
          <p className="text-cyan-100 mt-2">Prontinho para programar hoje? Escolha sua trilha e comece a diversão.</p>
        </div>
        <div className="hidden md:block relative z-10 p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
          <Code className="w-12 h-12 text-cyan-50" />
        </div>
      </div>

      {/* Language Selector Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        
        {/* 1. JavaScript */}
        {(() => {
          const completed = state.progress?.javascript?.completedNodes?.length || 0;
          const level = state.progress?.javascript?.level || 1;
          const started = completed > 0 || level > 1;
          const styles = getLangAccents('javascript');
          return (
            <motion.div
              whileHover={{ y: -8 }}
              onClick={() => startLanguage('javascript')}
              className={`glass-panel bg-white dark:bg-slate-800/75 dark:bg-slate-900/65 rounded-3xl p-6 border ${styles.border} flex flex-col justify-between min-h-[220px] transition-all duration-300 cursor-pointer relative overflow-hidden ${started ? styles.glow : ''}`}
            >
              <div className="flex justify-between items-start">
                <div className={`p-3 rounded-2xl ${started ? 'bg-yellow-500/10' : 'bg-slate-200/50 dark:bg-slate-800/50'}`}>
                  <JavaScriptIcon className={`w-8 h-8 ${started ? styles.iconColor : 'text-slate-400 dark:text-slate-600'}`} style={{ color: started ? styles.hex : '' }} />
                </div>
                <span className="text-[10px] font-bold font-mono tracking-wider uppercase px-2.5 py-1 bg-slate-100/60 dark:bg-slate-950/80 rounded-lg text-slate-500">
                  {started ? 'Active' : 'Unstarted'}
                </span>
              </div>

              <div className="mt-8 flex-1">
                <h3 className={`text-xl font-black ${started ? 'text-slate-800 dark:text-slate-100 dark:text-white' : 'text-slate-400 dark:text-slate-600'}`}>
                  JavaScript
                </h3>
                <p className="text-xs text-slate-400 mt-1 font-mono">
                  {started ? 'DOM, APIs, Async, Logic' : 'Start Web Logic Scripting'}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 dark:border-slate-800/80">
                <LevelProgress level={level} language={currentLang} />
              </div>
            </motion.div>
          );
        })()}

        {/* 2. Python */}
        {(() => {
          const completed = state.progress?.python?.completedNodes?.length || 0;
          const level = state.progress?.python?.level || 1;
          const started = completed > 0 || level > 1;
          const styles = getLangAccents('python');
          return (
            <motion.div
              whileHover={{ y: -8 }}
              onClick={() => startLanguage('python')}
              className={`glass-panel bg-white dark:bg-slate-800/75 dark:bg-slate-900/65 rounded-3xl p-6 border ${styles.border} flex flex-col justify-between min-h-[220px] transition-all duration-300 cursor-pointer relative overflow-hidden ${started ? styles.glow : ''}`}
            >
              <div className="flex justify-between items-start">
                <div className={`p-3 rounded-2xl ${started ? 'bg-cyan-500/10' : 'bg-slate-200/50 dark:bg-slate-800/50'}`}>
                  <PythonIcon className={`w-8 h-8 ${started ? styles.iconColor : 'text-slate-400 dark:text-slate-600'}`} style={{ color: started ? styles.hex : '' }} />
                </div>
                <span className="text-[10px] font-bold font-mono tracking-wider uppercase px-2.5 py-1 bg-slate-100/60 dark:bg-slate-950/80 rounded-lg text-slate-500">
                  {started ? 'Active' : 'Unstarted'}
                </span>
              </div>

              <div className="mt-8 flex-1">
                <h3 className={`text-xl font-black ${started ? 'text-slate-800 dark:text-slate-100 dark:text-white' : 'text-slate-400 dark:text-slate-600'}`}>
                  Python
                </h3>
                <p className="text-xs text-slate-400 mt-1 font-mono">
                  {started ? 'Data Science, APIs, AI, Algorithms' : 'Start scripting & Data Science'}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 dark:border-slate-800/80">
                <LevelProgress level={level} language={currentLang} />
              </div>
            </motion.div>
          );
        })()}

        {/* 3. HTML */}
        {(() => {
          const completed = state.progress?.html?.completedNodes?.length || 0;
          const level = state.progress?.html?.level || 1;
          const started = completed > 0 || level > 1;
          const styles = getLangAccents('html');
          return (
            <motion.div
              whileHover={{ y: -8 }}
              onClick={() => startLanguage('html')}
              className={`glass-panel bg-white dark:bg-[#1f2937] rounded-3xl p-6 border ${styles.border} flex flex-col justify-between min-h-[220px] transition-all duration-300 cursor-pointer relative overflow-hidden ${started ? styles.glow : ''}`}
            >
              <div className="flex justify-between items-start">
                <div className={`p-3 rounded-2xl ${started ? 'bg-orange-500/10' : 'bg-slate-200/50 dark:bg-slate-800/50'}`}>
                  <HtmlIcon className="w-8 h-8" />
                </div>
                <span className="text-[10px] font-bold font-mono tracking-wider uppercase px-2.5 py-1 bg-slate-100/60 dark:bg-slate-950/80 rounded-lg text-slate-500">
                  {started ? 'Active' : 'Unstarted'}
                </span>
              </div>

              <div className="mt-8 flex-1">
                <h3 className={`text-xl font-black ${started ? 'text-slate-800 dark:text-white' : 'text-slate-400 dark:text-slate-600'}`}>
                  HTML
                </h3>
                <p className="text-xs text-slate-400 mt-1 font-mono">
                  {started ? 'Tags, Semântica, Formulários' : 'Estruture páginas web'}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <LevelProgress level={level} language={currentLang} />
              </div>
            </motion.div>
          );
        })()}

        {/* 4. CSS */}
        {(() => {
          const completed = state.progress?.css?.completedNodes?.length || 0;
          const level = state.progress?.css?.level || 1;
          const started = completed > 0 || level > 1;
          const styles = getLangAccents('css');
          return (
            <motion.div
              whileHover={{ y: -8 }}
              onClick={() => startLanguage('css')}
              className={`glass-panel bg-white dark:bg-[#1f2937] rounded-3xl p-6 border ${styles.border} flex flex-col justify-between min-h-[220px] transition-all duration-300 cursor-pointer relative overflow-hidden ${started ? styles.glow : ''}`}
            >
              <div className="flex justify-between items-start">
                <div className={`p-3 rounded-2xl ${started ? 'bg-blue-500/10' : 'bg-slate-200/50 dark:bg-slate-800/50'}`}>
                  <CssIcon className="w-8 h-8" />
                </div>
                <span className="text-[10px] font-bold font-mono tracking-wider uppercase px-2.5 py-1 bg-slate-100/60 dark:bg-slate-950/80 rounded-lg text-slate-500">
                  {started ? 'Active' : 'Unstarted'}
                </span>
              </div>

              <div className="mt-8 flex-1">
                <h3 className={`text-xl font-black ${started ? 'text-slate-800 dark:text-white' : 'text-slate-400 dark:text-slate-600'}`}>
                  CSS
                </h3>
                <p className="text-xs text-slate-400 mt-1 font-mono">
                  {started ? 'Flexbox, Grid, Animações' : 'Estilize suas páginas'}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <LevelProgress level={level} language={currentLang} />
              </div>
            </motion.div>
          );
        })()}

        {/* 5. SQL */}
        {(() => {
          const completed = state.progress?.sql?.completedNodes?.length || 0;
          const level = state.progress?.sql?.level || 1;
          const started = completed > 0 || level > 1;
          const styles = getLangAccents('sql');
          return (
            <motion.div
              whileHover={{ y: -8 }}
              onClick={() => startLanguage('sql')}
              className={`glass-panel bg-white dark:bg-[#1f2937] rounded-3xl p-6 border ${styles.border} flex flex-col justify-between min-h-[220px] transition-all duration-300 cursor-pointer relative overflow-hidden ${started ? styles.glow : ''}`}
            >
              <div className="flex justify-between items-start">
                <div className={`p-3 rounded-2xl ${started ? 'bg-blue-600/10' : 'bg-slate-200/50 dark:bg-slate-800/50'}`}>
                  <SqlIcon className="w-8 h-8" />
                </div>
                <span className="text-[10px] font-bold font-mono tracking-wider uppercase px-2.5 py-1 bg-slate-100/60 dark:bg-slate-950/80 rounded-lg text-slate-500">
                  {started ? 'Active' : 'Unstarted'}
                </span>
              </div>

              <div className="mt-8 flex-1">
                <h3 className={`text-xl font-black ${started ? 'text-slate-800 dark:text-white' : 'text-slate-400 dark:text-slate-600'}`}>
                  SQL
                </h3>
                <p className="text-xs text-slate-400 mt-1 font-mono">
                  {started ? 'SELECT, JOIN, Agregações' : 'Domine bancos de dados'}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <LevelProgress level={level} language={currentLang} />
              </div>
            </motion.div>
          );
        })()}

      </div>

      {/* Monthly attempts metrics widget card */}
      <div className="glass-panel bg-white dark:bg-slate-800/50 dark:bg-slate-900/50 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between border border-slate-200 dark:border-slate-700 dark:border-slate-800/85">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm md:text-base text-slate-700 dark:text-white font-mono">
              {translations.attemptsText} {state.attemptsLeft} / 2
            </h4>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Você pode tentar subir de nível 2 vezes ao mês. Progresso reseta em caso de aprovação!
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
