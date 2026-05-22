'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { 
  Code, Globe, Bot, ArrowLeft, User, Lock, 
  ShieldAlert, AlertTriangle, Play, EyeOff, Eye 
} from 'lucide-react';

import JavaScriptIcon from './icons/JavaScriptIcon';
import HtmlIcon from './icons/HtmlIcon';
import CssIcon from './icons/CssIcon';
import SqlIcon from './icons/SqlIcon';
import PythonIcon from './icons/PythonIcon';
import JavaIcon from './icons/JavaIcon';

export default function LoginView({
  translations,
  currentLang,
  isRegistering,
  setIsRegistering,
  showAuthForm,
  setShowAuthForm,
  showLangMenu,
  setShowLangMenu,
  usernameInput,
  setUsernameInput,
  passwordInput,
  setPasswordInput,
  confirmPasswordInput,
  setConfirmPasswordInput,
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  loginError,
  setLoginError,
  handleAuth,
  px,
  py,
  onChangeLang
}) {
  return (
    <motion.div
      key="login"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full relative min-h-[85vh] flex flex-col justify-center"
    >
      {/* Header logo & language inside the login page */}
      <header className="w-full flex justify-between items-center px-6 md:px-12 py-6 absolute top-0 left-0 right-0 z-50">
         <div className="flex items-center gap-2">
           <Code className="w-8 h-8 text-[#1e40af] dark:text-blue-400" />
           <span className="text-2xl font-black text-[#1e40af] dark:text-blue-400 tracking-tight">Code Quest</span>
         </div>
         <div className="flex items-center gap-4 relative">
           <button 
             onClick={() => setShowLangMenu(!showLangMenu)}
             className="p-2.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 hover:text-[#1e40af] dark:text-slate-400 dark:hover:text-blue-400 cursor-pointer shadow-sm hover:shadow transition-all"
             title="Select Language"
           >
             <Globe className="w-5 h-5" />
           </button>
           
           <AnimatePresence>
             {showLangMenu && (
               <motion.div 
                 initial={{ opacity: 0, y: -10 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0, y: -10 }}
                 className="absolute top-14 right-0 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden z-50 flex flex-col"
               >
                 <button onClick={() => { onChangeLang('pt-BR'); setShowLangMenu(false); }} className="text-left px-4 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">Português (BR)</button>
                 <button onClick={() => { onChangeLang('en'); setShowLangMenu(false); }} className="text-left px-4 py-3 text-sm font-semibold text-slate-500 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">English</button>
               </motion.div>
             )}
           </AnimatePresence>
         </div>
      </header>

      {/* Main content split */}
      <div className="flex-1 flex flex-col lg:flex-row items-center justify-center max-w-6xl mx-auto w-full gap-12 mt-20 px-6">
        
        {/* Left side: Illustration & Draggable Elements */}
        <div className="relative w-full lg:w-1/2 h-[400px] md:h-[500px] flex items-center justify-center">
          {/* Central Illustration Simulator */}
          <div className="relative w-full max-w-sm aspect-[4/3] bg-slate-50 dark:bg-slate-900 border-4 border-slate-200 dark:border-slate-700 rounded-3xl shadow-xl flex flex-col overflow-hidden">
            <div className="w-full h-8 bg-slate-200 flex items-center px-4 gap-1.5">
               <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
               <div className="w-2.5 h-2.5 rounded-full bg-yellow-400"></div>
               <div className="w-2.5 h-2.5 rounded-full bg-emerald-400"></div>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center gap-4 text-slate-300 relative overflow-hidden">
               {/* Code lines mockup */}
               <div className="absolute top-4 left-4 flex flex-col gap-3 w-3/4 opacity-40">
                 <div className="h-2 w-1/2 bg-[#1e40af] dark:bg-blue-600 rounded"></div>
                 <div className="h-2 w-3/4 bg-sky-500 rounded"></div>
                 <div className="h-2 w-1/4 bg-emerald-500 rounded ml-4"></div>
                 <div className="h-2 w-2/4 bg-amber-500 rounded ml-4"></div>
                 <div className="h-2 w-1/3 bg-rose-500 rounded"></div>
               </div>
               
               <Bot className="w-24 h-24 text-[#1e40af] dark:text-blue-400 z-10" />
               <div className="font-mono text-sm font-bold text-slate-400 z-10">MENTOR IA ONLINE</div>
            </div>
          </div>

          {/* Floating Draggable Elements (Only bottom ones left: JS, CSS, SQL) */}
          <motion.div 
            style={{ x: px * 1.5, y: py * 1.5 }} 
            drag 
            dragConstraints={{ left: -150, right: 150, top: -150, bottom: 150 }} 
            whileHover={{ scale: 1.15 }} 
            className="absolute bottom-6 right-10 p-3.5 bg-white dark:bg-[#1f2937] rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 cursor-grab active:cursor-grabbing z-10"
          >
            <JavaScriptIcon className="w-8 h-8" />
          </motion.div>

          <motion.div 
            style={{ x: px * -1.8, y: py * -1.8 }} 
            drag 
            dragConstraints={{ left: -150, right: 150, top: -150, bottom: 150 }} 
            whileHover={{ scale: 1.15 }} 
            className="absolute bottom-16 left-6 p-3.5 bg-white dark:bg-[#1f2937] rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 cursor-grab active:cursor-grabbing z-10"
          >
            <CssIcon className="w-8 h-8" />
          </motion.div>
          
          <motion.div 
            style={{ x: px * 1.2, y: py * -1.2 }} 
            drag 
            dragConstraints={{ left: -150, right: 150, top: -150, bottom: 150 }} 
            whileHover={{ scale: 1.15 }} 
            className="absolute bottom-2 left-1/3 p-3 bg-white dark:bg-[#1f2937] rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 cursor-grab active:cursor-grabbing z-10"
          >
            <SqlIcon className="w-7 h-7" />
          </motion.div>
        </div>

        {/* Right side: Texts and Auth */}
        <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left z-10">
          <AnimatePresence mode="wait">
            {!showAuthForm ? (
              <motion.div 
                key="hero-text"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col items-center lg:items-start w-full"
              >
                <h1 className="text-4xl md:text-5xl lg:text-[54px] font-black text-slate-900 dark:text-white leading-[1.1] tracking-tight mb-8 font-sans">
                  O jeito inteligente, guiado por IA e divertido de aprender programação!
                </h1>
                
                <div className="flex flex-col gap-4 w-full max-w-sm">
                  <button 
                    onClick={() => { setIsRegistering(true); setShowAuthForm(true); }}
                    className="w-full py-4 bg-[#1e40af] dark:bg-blue-600 hover:bg-[#1e3a8a] dark:hover:bg-blue-500 text-white font-bold rounded-2xl shadow-lg shadow-blue-900/20 transition-all hover:-translate-y-1 font-mono uppercase tracking-widest text-[13px]"
                  >
                    COMECE AGORA
                  </button>
                  <button 
                    onClick={() => { setIsRegistering(false); setShowAuthForm(true); }}
                    className="w-full py-4 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:bg-slate-900 text-[#1e40af] dark:text-blue-400 border-2 border-[#1e40af] font-bold rounded-2xl shadow-sm transition-all hover:-translate-y-1 font-mono uppercase tracking-widest text-[13px]"
                  >
                    JÁ TENHO UMA CONTA
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="auth-form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="w-full max-w-md bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-2xl relative border border-slate-100 dark:border-slate-800"
              >
                <button 
                  onClick={() => setShowAuthForm(false)}
                  className="absolute top-4 left-4 p-2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                
                <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 text-center mb-6 font-mono uppercase mt-2">
                  {isRegistering ? 'Criar Conta' : 'Acessar Conta'}
                </h2>

                <form onSubmit={handleAuth} className="flex flex-col gap-4">
                  {/* Codename (Name) Field */}
                  <div className="relative">
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-1.5 font-mono">
                      {translations.username}
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                        <User className="w-4 h-4" />
                      </span>
                      <input 
                        type="text" 
                        value={usernameInput}
                        onChange={(e) => setUsernameInput(e.target.value)}
                        className="w-full pl-10 pr-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#1e40af] focus:ring-4 focus:ring-[#1e40af]/10 transition-all font-sans font-medium text-sm placeholder:text-slate-400"
                        placeholder="e.g. NeoCoder"
                        required
                      />
                    </div>
                  </div>

                  {/* Access Key (Password) Field */}
                  <div className="relative">
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-1.5 font-mono">
                      {translations.password}
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </span>
                      <input 
                        type={showPassword ? "text" : "password"} 
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        className="w-full pl-10 pr-11 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#1e40af] focus:ring-4 focus:ring-[#1e40af]/10 transition-all font-sans font-medium text-sm placeholder:text-slate-400"
                        placeholder="••••••••"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-[#1e40af] dark:text-blue-400 transition-colors cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Access Key Field (Animate in Sign Up mode) */}
                  <AnimatePresence initial={false}>
                    {isRegistering && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                        animate={{ opacity: 1, height: "auto", marginTop: 4 }}
                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <div className="relative py-1">
                          <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-1.5 font-mono">
                            {translations.confirmPassword}
                          </label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                              <ShieldAlert className="w-4 h-4" />
                            </span>
                            <input 
                              type={showConfirmPassword ? "text" : "password"} 
                              value={confirmPasswordInput}
                              onChange={(e) => setConfirmPasswordInput(e.target.value)}
                              className={`w-full pl-10 pr-11 py-3.5 rounded-xl border bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-4 transition-all font-sans font-medium text-sm placeholder:text-slate-400 ${
                                confirmPasswordInput && passwordInput !== confirmPasswordInput
                                  ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10'
                                  : confirmPasswordInput && passwordInput === confirmPasswordInput
                                  ? 'border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/10'
                                  : 'border-slate-200 dark:border-slate-700 focus:border-[#1e40af] focus:ring-[#1e40af]/10'
                              }`}
                              placeholder="••••••••"
                              required={isRegistering}
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-[#1e40af] dark:text-blue-400 transition-colors cursor-pointer"
                            >
                              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                          
                          {/* Live mismatch checks */}
                          {confirmPasswordInput && passwordInput !== confirmPasswordInput && (
                            <motion.span 
                              initial={{ opacity: 0, y: -5 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="text-[10px] text-red-500 font-mono mt-1.5 block font-semibold"
                            >
                              ⚠ {translations.passwordMismatch}
                            </motion.span>
                          )}
                          {confirmPasswordInput && passwordInput === confirmPasswordInput && (
                            <motion.span 
                              initial={{ opacity: 0, y: -5 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="text-[10px] text-emerald-500 font-mono mt-1.5 block font-semibold flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" /> Chaves idênticas!
                            </motion.span>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Authentication Alerts */}
                  {loginError && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-red-50 border border-red-200 px-4 py-3 rounded-xl flex items-start gap-2.5"
                    >
                      <AlertTriangle className="w-4.5 h-4.5 text-red-500 shrink-0 mt-0.5" />
                      <span className="text-xs text-red-600 font-mono font-medium leading-relaxed">
                        {loginError}
                      </span>
                    </motion.div>
                  )}

                  {/* High-Tech Submit Button */}
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-3.5 rounded-xl text-white font-bold font-mono tracking-wider transition-all duration-300 cursor-pointer shadow-lg flex items-center justify-center gap-2 bg-[#1e40af] dark:bg-blue-600 hover:bg-[#1e3a8a] dark:hover:bg-blue-500 mt-2"
                  >
                    <span>{isRegistering ? translations.register : translations.login}</span>
                    <Play className="w-4 h-4 fill-current ml-0.5 shrink-0" />
                  </motion.button>
                  
                  <button 
                    type="button"
                    onClick={() => { setIsRegistering(!isRegistering); setLoginError(''); }}
                    className="text-[11px] text-slate-500 hover:text-[#1e40af] dark:text-blue-400 font-mono mt-2 cursor-pointer transition-colors"
                  >
                    {isRegistering ? 'Já tem uma conta? Entrar' : 'Não tem conta? Cadastrar'}
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Language Carousel Footer */}
      <div className="w-full mt-16 pb-8 px-6 overflow-hidden flex flex-col items-center justify-center opacity-80 pointer-events-none select-none">
         <div className="flex items-center gap-8 md:gap-12 text-slate-500">
            <div className="flex flex-col items-center gap-2"><PythonIcon className="w-10 h-10 opacity-50" /><span className="text-[10px] font-black tracking-widest font-mono">PYTHON</span></div>
            <div className="flex flex-col items-center gap-2"><JavaScriptIcon className="w-10 h-10 opacity-50" /><span className="text-[10px] font-black tracking-widest font-mono">JAVASCRIPT</span></div>
            <div className="flex flex-col items-center gap-2"><HtmlIcon className="w-10 h-10 opacity-50" /><span className="text-[10px] font-black tracking-widest font-mono">HTML</span></div>
            <div className="flex flex-col items-center gap-2"><CssIcon className="w-10 h-10 opacity-50" /><span className="text-[10px] font-black tracking-widest font-mono">CSS</span></div>
            <div className="flex flex-col items-center gap-2"><SqlIcon className="w-10 h-10 opacity-50" /><span className="text-[10px] font-black tracking-widest font-mono">SQL</span></div>
         </div>
      </div>
    </motion.div>
  );
}

function Check({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}
