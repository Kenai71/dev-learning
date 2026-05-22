'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Flame, Trophy, Award, Lock, BookOpen, User, Settings, 
  ArrowLeft, RefreshCw, CheckCircle2, XCircle, LogOut, 
  Globe, Code, AlertTriangle, ShieldAlert, Check, Play, PlayCircle,
  Eye, EyeOff, Cloud, Database, Cpu, Infinity, Bot, Server, ArrowDown
} from 'lucide-react';

import ThemeToggle from '../components/ThemeToggle';
import LevelProgress from '../components/LevelProgress';
import CodeEditor from '../components/CodeEditor';
import NodeMap from '../components/NodeMap';

import { 
  initializeDB, saveDB, checkAndUpdateStreak, PROGRESSION_NODES, recordSRSEvaluation 
} from '../services/db';
import { generateQuestions, evaluateCode } from '../services/gemini';

import JavaScriptIcon from '../components/icons/JavaScriptIcon';
import PythonIcon from '../components/icons/PythonIcon';
import HtmlIcon from '../components/icons/HtmlIcon';
import CssIcon from '../components/icons/CssIcon';
import SqlIcon from '../components/icons/SqlIcon';
import JavaIcon from '../components/icons/JavaIcon';
import MentorChat from '../components/MentorChat';
import LoginView from '../components/LoginView';
import DashboardView from '../components/DashboardView';



function useParallax() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;
      setOffset({ x, y });
    };
    const handleDeviceOrientation = (e) => {
      if (e.beta && e.gamma) {
        const x = (e.gamma / 90) * 30; // -90 to 90
        const y = (e.beta / 180) * 30; // -180 to 180
        setOffset({ x, y });
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('deviceorientation', handleDeviceOrientation);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
    };
  }, []);
  return offset;
}

export default function Home() {
  // Global State
  const { x: px, y: py } = useParallax();
  const [state, setState] = useState(null);
  const [activeTab, setActiveTab] = useState('login'); // 'login', 'dashboard', 'path', 'levelTest', 'practice', 'profile'
  
  // Login / Register state
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Selected Language progression path state
  const [selectedLanguage, setSelectedLanguage] = useState(null); // 'javascript', 'python', 'htmlcss', 'sql'
  
  // Practice / Node execution state
  const [currentNode, setCurrentNode] = useState(null);
  const [nodeQuestions, setNodeQuestions] = useState(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [practiceAnswers, setPracticeAnswers] = useState({ choices: [], code: '' });
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [practiceStep, setPracticeStep] = useState('quiz'); // 'quiz', 'code', 'result'
  const [aiFeedback, setAiFeedback] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  // Level Up Test state
  const [testQuestions, setTestQuestions] = useState(null);
  const [testAnswers, setTestAnswers] = useState({ q0: null, q1: null, q2: null, code: '' });
  const [testStep, setTestStep] = useState('questions'); // 'questions', 'code', 'result'
  const [testResult, setTestResult] = useState(null);

  // Profile configuration states
  const [newUsername, setNewUsername] = useState('');

  // Translations dictionary
  const t = {
    'pt-BR': {
      title: "Code Quest",
      subtitle: "Aprenda programação de um jeito revolucionário",
      username: "Codinome (Nome)",
      password: "Chave de Acesso (Senha)",
      confirmPassword: "Confirmar Chave (Confirme a Senha)",
      passwordMismatch: "As senhas não coincidem.",
      login: "Iniciar Aventura",
      register: "Registrar Recruta",
      noAccount: "Novo por aqui?",
      hasAccount: "Já possui credenciais?",
      tabSignin: "Entrar",
      tabSignup: "Cadastrar",
      localSaveTip: "Suas credenciais são armazenadas localmente em segurança no seu navegador para total privacidade.",
      dashboardTitle: "Central de Comando",
      selectLanguage: "Selecione uma Linguagem de Código",
      attemptsText: "Tentativas de Subida de Nível este mês:",
      streakText: "Ofensiva Consecutiva:",
      back: "Voltar",
      levelUpTitle: "Portal de Ascensão",
      warningPaste: "Nota de Honra: Não cole código pronto para não prejudicar seu aprendizado cerebral real!",
      srsNodeTitle: "Repetição Espaçada (Revisão de Erros)",
      practiceTitle: "Treino de Código",
      submit: "Submeter Solução",
      next: "Avançar",
      finish: "Finalizar Prática",
      profileTitle: "Perfil do Piloto",
      settingsTitle: "Painel de Sistemas",
      langSelect: "Idioma de Diálogo:",
      themeSelect: "Modo Estético:",
      resetBtn: "Resetar Progresso",
      logoutBtn: "Encerrar Sessão",
      incorrect: "Incorreto!",
      correct: "Excelente! Resposta Correta.",
      passedLevelUp: "Parabéns Recruta! Você subiu de nível!",
      failedLevelUp: "Ascensão Negada! Continue treinando mais no seu nível atual."
    },
    'en': {
      title: "Code Quest",
      subtitle: "Learn programming in a revolutionary way",
      username: "Codename (Name)",
      password: "Access Key (Password)",
      confirmPassword: "Confirm Access Key (Confirm Password)",
      passwordMismatch: "Passwords do not match.",
      login: "Launch Adventure",
      register: "Register Recruit",
      noAccount: "New here?",
      hasAccount: "Already registered?",
      tabSignin: "Sign In",
      tabSignup: "Sign Up",
      localSaveTip: "Your credentials are stored securely in local browser storage for maximum privacy.",
      dashboardTitle: "Command Center",
      selectLanguage: "Select a Programming Language",
      attemptsText: "Level Up Attempts left this month:",
      streakText: "Consecutive Streak:",
      back: "Back",
      levelUpTitle: "Ascension Gateway",
      warningPaste: "Honor Note: Do not paste ready-made code! Protect your real brain muscle memory!",
      srsNodeTitle: "Spaced Repetition (Error Review)",
      practiceTitle: "Code Practice",
      submit: "Submit Solution",
      next: "Next",
      finish: "Finish Practice",
      profileTitle: "Pilot Profile",
      settingsTitle: "Systems Panel",
      langSelect: "Dialogue Language:",
      themeSelect: "Aesthetics Mode:",
      resetBtn: "Reset Progress",
      logoutBtn: "Log Out",
      incorrect: "Incorrect!",
      correct: "Excellent! Correct Answer.",
      passedLevelUp: "Congratulations Recruit! You have Leveled Up!",
      failedLevelUp: "Ascension Denied! Keep training at your current level."
    }
  };

  const currentLang = state?.language || 'pt-BR';
  const translations = t[currentLang];

  // Initialize data on load
  useEffect(() => {
    const loadedState = initializeDB();
    if (loadedState.user) {
      const stateWithStreak = checkAndUpdateStreak(loadedState);
      setState(stateWithStreak);
      setActiveTab('dashboard');
    } else {
      setState(loadedState);
    }
  }, []);

  // Set Theme configuration initially
  useEffect(() => {
    if (state?.theme) {
      const root = window.document.documentElement;
      if (state.theme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [state?.theme]);

  // Save DB helper
  const updateState = (newState) => {
    setState(newState);
    saveDB(newState);
  };

  const handleChangeLang = (lang) => {
    const newState = { ...state };
    newState.language = lang;
    updateState(newState);
  };

  // Auth Operations
  const handleAuth = (e) => {
    e.preventDefault();
    setLoginError('');

    if (isRegistering) {
      if (!usernameInput || !passwordInput || !confirmPasswordInput) {
        setLoginError(currentLang === 'pt-BR' ? 'Preencha todos os campos.' : 'Please fill in all fields.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setLoginError(translations.passwordMismatch);
        return;
      }
    } else {
      if (!usernameInput || !passwordInput) {
        setLoginError(currentLang === 'pt-BR' ? 'Preencha todos os campos.' : 'Please fill in all fields.');
        return;
      }
    }

    const newState = { ...state };
    if (isRegistering) {
      newState.user = { username: usernameInput, password: passwordInput };
      newState.streak = 1;
      newState.lastActiveDate = new Date().toDateString();
      setNewUsername(usernameInput);
      updateState(newState);
      setActiveTab('dashboard');
    } else {
      if (state.user && state.user.username === usernameInput && state.user.password === passwordInput) {
        const stateWithStreak = checkAndUpdateStreak(newState);
        setNewUsername(stateWithStreak.user.username);
        updateState(stateWithStreak);
        setActiveTab('dashboard');
      } else {
        setLoginError(currentLang === 'pt-BR' ? 'Credenciais inválidas ou usuário inexistente.' : 'Invalid credentials or user does not exist.');
      }
    }
  };

  // Select Language & Start Progression
  const startLanguage = (langKey) => {
    const newState = { ...state };
    // Colorize the icon on first click
    if (!newState.progress[langKey].completedNodes) {
      newState.progress[langKey].completedNodes = [];
    }
    updateState(newState);
    setSelectedLanguage(langKey);
    setActiveTab('path');
  };

  // Return specific language neon accent styles
  const getLangAccents = (langKey) => {
    switch (langKey) {
      case 'javascript':
        return {
          glow: 'shadow-[0_0_20px_rgba(234,179,8,0.3)]',
          border: 'border-yellow-500/30 dark:border-yellow-500/20',
          text: 'text-yellow-500',
          bg: 'from-yellow-500 to-amber-600',
          iconColor: 'text-yellow-400',
          hex: '#eab308'
        };
      case 'python':
        return {
          glow: 'shadow-[0_0_20px_rgba(6,182,212,0.3)]',
          border: 'border-cyan-500/30 dark:border-cyan-500/20',
          text: 'text-cyan-400',
          bg: 'from-cyan-500 to-blue-600',
          iconColor: 'text-cyan-400',
          hex: '#06b6d4'
        };
      case 'html':
        return {
          glow: 'shadow-[0_0_20px_rgba(230,81,0,0.3)]',
          border: 'border-orange-600/30 dark:border-orange-500/20',
          text: 'text-orange-600',
          bg: 'from-orange-500 to-red-600',
          iconColor: 'text-orange-500',
          hex: '#E65100'
        };
      case 'css':
        return {
          glow: 'shadow-[0_0_20px_rgba(2,119,189,0.3)]',
          border: 'border-blue-500/30 dark:border-blue-400/20',
          text: 'text-blue-500',
          bg: 'from-blue-500 to-blue-700',
          iconColor: 'text-blue-500',
          hex: '#0277BD'
        };
      case 'sql':
        return {
          glow: 'shadow-[0_0_20px_rgba(249,115,22,0.3)]',
          border: 'border-orange-500/30 dark:border-orange-500/20',
          text: 'text-orange-500',
          bg: 'from-orange-500 to-red-600',
          iconColor: 'text-orange-400',
          hex: '#f97316'
        };
      default:
        return { glow: '', border: '', text: '', bg: '', iconColor: '', hex: '' };
    }
  };

  // Node Map Click Action
  const handleNodeClick = async (node, status) => {
    if (status === 'locked') return;

    setCurrentNode(node);
    setIsLoadingQuestions(true);
    
    // Level Up Gateway Test Trigger
    if (node.type === 'gateway') {
      setActiveTab('levelTest');
      setTestStep('questions');
      setTestResult(null);
      setTestAnswers({ q0: null, q1: null, q2: null, code: '' });
      try {
        const response = await generateQuestions(
          selectedLanguage, 
          state.progress[selectedLanguage].level, 
          'gateway', 
          'gateway', 
          currentLang
        );
        setTestQuestions(response);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoadingQuestions(false);
      }
      return;
    }

    // Standard practice / SRS Review trigger
    setActiveTab('practice');
    setPracticeStep('quiz');
    setCurrentQuestionIdx(0);
    setSelectedOption(null);
    setAiFeedback(null);
    setPracticeAnswers({ choices: [], code: '' });

    try {
      const response = await generateQuestions(
        selectedLanguage, 
        state.progress[selectedLanguage].level, 
        node.type, 
        node.id, 
        currentLang
      );
      setNodeQuestions(response);
      
      // If code_only format (no questions array), skip quiz and go to code
      if (!response.questions || response.questions.length === 0) {
        setPracticeStep('code');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  // Handle Quiz Select
  const handleOptionSelect = (idx) => {
    setSelectedOption(idx);
  };

  // Submit Practice Quiz Question
  const handleQuizSubmit = () => {
    if (selectedOption === null) return;
    
    const isCorrect = selectedOption === nodeQuestions.questions[currentQuestionIdx].answer;
    const newChoices = [...practiceAnswers.choices, { questionIdx: currentQuestionIdx, isCorrect }];
    
    setPracticeAnswers(prev => ({
      ...prev,
      choices: newChoices
    }));

    // Record correct/incorrect status into Spaced Repetition queue
    const updatedState = recordSRSEvaluation(state, `${selectedLanguage}_${currentNode.id}`, isCorrect);
    setState(updatedState);

    // Next step
    if (currentQuestionIdx + 1 < nodeQuestions.questions.length) {
      setCurrentQuestionIdx(prev => prev + 1);
      setSelectedOption(null);
    } else if (nodeQuestions.codeChallenge) {
      // Mixed mode: go to code step
      setPracticeStep('code');
    } else {
      // Quiz-only mode: complete directly and evaluate score
      const correctCount = newChoices.filter(c => c.isCorrect).length;
      const totalCount = newChoices.length;
      const accuracy = Math.round((correctCount / totalCount) * 100);
      const passed = accuracy >= 60;

      if (passed) {
        const newState = { ...state };
        if (!newState.progress[selectedLanguage].completedNodes.includes(currentNode.id)) {
          newState.progress[selectedLanguage].completedNodes.push(currentNode.id);
        }
        updateState(newState);
      }

      setPracticeStep('result');
      setAiFeedback({
        accuracy,
        passed,
        review: passed
          ? (currentLang === 'pt-BR' ? 'Excelente trabalho! Você atingiu a pontuação necessária!' : 'Great job! You achieved the required score!')
          : (currentLang === 'pt-BR' ? 'Acurácia insuficiente. Você precisa de pelo menos 60% para passar.' : 'Insufficient accuracy. You need at least 60% to pass.'),
        suggestions: passed ? [] : [currentLang === 'pt-BR' ? 'Refaça a atividade para consolidar seu aprendizado!' : 'Redo the activity to consolidate your learning!']
      });
    }
  };

  // Submit Practice Code Solution
  const handlePracticeCodeSubmit = async (userCode) => {
    setIsEvaluating(true);
    try {
      // Handle code_only mode with codeChallenges array
      const challenge = nodeQuestions.codeChallenge || nodeQuestions.codeChallenges?.[0];
      if (!challenge) {
        throw new Error("No code challenge found");
      }
      
      const evaluation = await evaluateCode(
        selectedLanguage,
        userCode,
        challenge.q,
        challenge.solution,
        currentLang
      );
      
      const codeAccuracy = Number(evaluation.accuracy || 0);
      const hasQuiz = nodeQuestions.questions && nodeQuestions.questions.length > 0;
      let finalAccuracy = 0;
      
      if (hasQuiz) {
        const quizAccuracy = (practiceAnswers.choices.filter(c => c.isCorrect).length / practiceAnswers.choices.length) * 100;
        finalAccuracy = (quizAccuracy + codeAccuracy) / 2;
      } else {
        finalAccuracy = codeAccuracy;
      }

      const passed = finalAccuracy >= 60;

      if (passed) {
        const newState = { ...state };
        if (!newState.progress[selectedLanguage].completedNodes.includes(currentNode.id)) {
          newState.progress[selectedLanguage].completedNodes.push(currentNode.id);
        }
        updateState(newState);
      }

      setAiFeedback({
        ...evaluation,
        accuracy: Math.round(finalAccuracy),
        passed: passed
      });

      setPracticeStep('result');
    } catch (e) {
      console.error(e);
    } finally {
      setIsEvaluating(false);
    }
  };

  // Submit Level Up Gateway Test (Orchestrates passing logic)
  const handleLevelUpSubmit = async (userCode) => {
    if (state.attemptsLeft <= 0) {
      alert(currentLang === 'pt-BR' 
        ? "Você não possui mais tentativas este mês! Aguarde a virada do calendário." 
        : "No attempts remaining this month! Wait until next month to try again.");
      return;
    }

    setIsEvaluating(true);
    
    // Decrement remaining monthly attempt immediately
    const newState = { ...state };
    newState.attemptsLeft -= 1;
    updateState(newState);

    try {
      // 1. Evaluate Choices
      let choiceScore = 0;
      if (testAnswers.q0 === testQuestions.questions[0].answer) choiceScore += 1;
      if (testAnswers.q1 === testQuestions.questions[1].answer) choiceScore += 1;
      if (testAnswers.q2 === testQuestions.questions[2].answer) choiceScore += 1;

      // 2. Evaluate Code with Gemini
      const evaluation = await evaluateCode(
        selectedLanguage,
        userCode,
        testQuestions.codeChallenge.q,
        testQuestions.codeChallenge.solution,
        currentLang
      );

      // Check passing criteria: 2 multiple choice correct AND >= 70% code accuracy
      const passed = choiceScore >= 2 && evaluation.accuracy >= 60;

      if (passed) {
        // Upgrade user level, reset progress paths
        newState.progress[selectedLanguage].level = Math.min(4, newState.progress[selectedLanguage].level + 1);
        newState.progress[selectedLanguage].completedNodes = []; // Reset progression tree
      }

      updateState(newState);
      setTestResult({
        passed,
        choiceScore,
        accuracy: evaluation.accuracy,
        review: evaluation.review,
        suggestions: evaluation.suggestions
      });
      setTestStep('result');

    } catch (e) {
      console.error(e);
    } finally {
      setIsEvaluating(false);
    }
  };

  // Change Profile options
  const handleProfileSave = (e) => {
    e.preventDefault();
    if (!newUsername) return;
    const newState = { ...state };
    newState.user.username = newUsername;
    updateState(newState);
    alert(currentLang === 'pt-BR' ? 'Perfil atualizado com sucesso!' : 'Profile updated successfully!');
  };

  const handleResetProgress = () => {
    if (confirm(currentLang === 'pt-BR' 
      ? 'Tem certeza de que deseja resetar TODAS as suas linguagens e progressos? Esta ação não pode ser desfeita.' 
      : 'Are you sure you want to reset ALL language progress? This action is permanent.')) {
      const newState = { ...state };
      newState.progress = {
        javascript: { level: 1, completedNodes: [] },
        python: { level: 1, completedNodes: [] },
        htmlcss: { level: 1, completedNodes: [] },
        sql: { level: 1, completedNodes: [] }
      };
      newState.attemptsLeft = 2;
      updateState(newState);
      alert(currentLang === 'pt-BR' ? 'Jornada resetada!' : 'Journey reset!');
    }
  };

  const handleLogout = () => {
    const newState = { ...state };
    newState.user = null;
    updateState(newState);
    setActiveTab('login');
  };

  // Loading indicator for questions retrieval
  if (!state) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center font-mono">
        <RefreshCw className="w-10 h-10 text-cyan-400 animate-spin" />
        <span className="text-xs text-cyan-400 mt-4 tracking-widest uppercase">LOADING CODE QUEST...</span>
      </div>
    );
  }

  return (
    <>
    <main className="min-h-screen grid-bg relative overflow-x-hidden">
      
      {/* Background cyber lines glow decorator */}
      <div className="absolute top-0 right-0 -z-50 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 left-0 -z-50 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[120px]" />

      {/* Global Navbar */}
      {activeTab !== 'login' && (
        <header className="sticky top-0 w-full z-40 bg-white dark:bg-slate-800/70 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-700/80 dark:border-slate-900/80 backdrop-blur-md px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-400 to-indigo-500 flex items-center justify-center p-0.5 shadow-md shadow-cyan-500/20">
              <Code className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold tracking-wider text-sm md:text-base text-slate-800 dark:text-slate-100 dark:text-white font-mono uppercase bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
              {translations.title}
            </span>
          </div>

          <div className="flex items-center gap-3 md:gap-5">
            {/* Streak widget */}
            <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full text-amber-500 font-bold font-mono text-xs shadow-[0_0_10px_rgba(245,158,11,0.1)]">
              <img src="/flame.png" className="w-5 h-5 animate-pulse drop-shadow-[0_0_5px_rgba(245,158,11,0.8)]" alt="flame" />
              <span>{state.streak}D</span>
            </div>

            {/* Language path attempts display */}
            <div className="hidden md:flex items-center gap-1.5 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full text-indigo-400 font-mono text-xs">
              <Award className="w-4 h-4" />
              <span>Attempts: {state.attemptsLeft}</span>
            </div>

            {/* Actions panel */}
            <nav className="flex items-center gap-2">
              <button 
                onClick={() => setActiveTab('dashboard')} 
                className={`p-2 rounded-full transition-all cursor-pointer ${activeTab === 'dashboard' ? 'bg-cyan-500/10 text-cyan-400' : 'hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500'}`}
                title="Dashboard"
              >
                <Trophy className="w-5 h-5" />
              </button>
              <button 
                onClick={() => {
                  setNewUsername(state.user?.username || '');
                  setActiveTab('profile');
                }} 
                className={`p-2 rounded-full transition-all cursor-pointer ${activeTab === 'profile' ? 'bg-cyan-500/10 text-cyan-400' : 'hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500'}`}
                title="Profile"
              >
                <User className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setShowLangMenu(!showLangMenu)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 transition-all cursor-pointer"
                title="Select Language"
              >
                <Globe className="w-5 h-5" />
              </button>
              <ThemeToggle initialTheme={state.theme} onChange={(t) => {
                const newState = { ...state };
                newState.theme = t;
                updateState(newState);
              }} />
            </nav>
          </div>
        </header>
      )}

      {/* Main viewport transitions container */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <AnimatePresence mode="wait">
          
                    {/* TAB 1: Login / Landing Panel */}
          {activeTab === 'login' && (
            <LoginView
              translations={translations}
              currentLang={currentLang}
              isRegistering={isRegistering}
              setIsRegistering={setIsRegistering}
              showAuthForm={showAuthForm}
              setShowAuthForm={setShowAuthForm}
              showLangMenu={showLangMenu}
              setShowLangMenu={setShowLangMenu}
              usernameInput={usernameInput}
              setUsernameInput={setUsernameInput}
              passwordInput={passwordInput}
              setPasswordInput={setPasswordInput}
              confirmPasswordInput={confirmPasswordInput}
              setConfirmPasswordInput={setConfirmPasswordInput}
              showPassword={showPassword}
              setShowPassword={setShowPassword}
              showConfirmPassword={showConfirmPassword}
              setShowConfirmPassword={setShowConfirmPassword}
              loginError={loginError}
              setLoginError={setLoginError}
              handleAuth={handleAuth}
              px={px}
              py={py}
              onChangeLang={handleChangeLang}
            />
          )}
{/* TAB 2: Dashboard View */}
          {activeTab === 'dashboard' && (
            <DashboardView
              state={state}
              translations={translations}
              currentLang={currentLang}
              startLanguage={startLanguage}
              getLangAccents={getLangAccents}
            />
          )}

          {/* TAB 3: Skill Tree Progression Path Node Map */}
          {activeTab === 'path' && (
            <motion.div
              key="path"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="flex flex-col gap-6"
            >
              <div>
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className="flex items-center gap-2 text-xs font-bold text-cyan-400 hover:text-cyan-300 font-mono uppercase cursor-pointer"
                  id="btn-back-dashboard"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              </div>

              <div className="glass-panel bg-white dark:bg-slate-800/70 dark:bg-slate-900/65 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-700/80 dark:border-slate-800/80 shadow-xl max-w-xl mx-auto w-full relative">
                <NodeMap 
                  completedNodes={selectedLanguage ? (state.progress?.[selectedLanguage]?.completedNodes || []) : []}
                  currentLanguageName={selectedLanguage}
                  userLanguage={currentLang}
                  onNodeClick={handleNodeClick}
                />
              </div>
            </motion.div>
          )}

          {/* TAB 4: Standard Practice Modal/Quiz Interface */}
          {activeTab === 'practice' && (
            <motion.div
              key="practice"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-2xl mx-auto"
            >
              <div className="mb-6 flex justify-between items-center">
                <button
                  onClick={() => setActiveTab('path')}
                  className="flex items-center gap-2 text-xs font-bold text-cyan-400 hover:text-cyan-300 font-mono uppercase cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <span className="text-xs font-bold text-indigo-400 font-mono uppercase bg-indigo-950/20 px-3 py-1 rounded-full border border-indigo-900/30">
                  {currentNode?.type === 'review' ? translations.srsNodeTitle : translations.practiceTitle}
                </span>
              </div>

              <div className="glass-panel bg-white dark:bg-slate-800/75 dark:bg-slate-900/65 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-700/80 dark:border-slate-800/80 shadow-2xl relative">
                {isLoadingQuestions ? (
                  <div className="flex flex-col items-center justify-center min-h-[300px] font-mono gap-3 text-cyan-400 select-none">
                    <div className="w-12 h-12 rounded-full border-2 border-cyan-400/30 border-t-cyan-400 animate-spin" />
                    <span>Curating Custom Path Challenge via Gemini AI...</span>
                  </div>
                ) : nodeQuestions ? (
                  <>
                    {/* STEP 1: Quiz Multiple Choice */}
                    {practiceStep === 'quiz' && (
                      <div className="flex flex-col gap-6">
                        <div className="flex justify-between items-center text-xs font-mono text-slate-400">
                          <span>QUESTION {currentQuestionIdx + 1} OF {nodeQuestions.questions.length}</span>
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                        </div>

                        <h3 className="text-lg md:text-xl font-extrabold text-slate-800 dark:text-slate-100 dark:text-white leading-relaxed">
                          {nodeQuestions.questions[currentQuestionIdx].q}
                        </h3>

                        <div className="flex flex-col gap-3.5 mt-2">
                          {nodeQuestions.questions[currentQuestionIdx].options.map((opt, oIdx) => (
                            <button
                              key={oIdx}
                              onClick={() => handleOptionSelect(oIdx)}
                              className={`w-full text-left p-4 rounded-xl font-mono text-sm border transition-all duration-200 cursor-pointer ${
                                selectedOption === oIdx
                                  ? 'bg-cyan-500/10 border-cyan-400 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                                  : 'bg-slate-50 dark:bg-slate-900 dark:bg-slate-900 border-slate-200 dark:border-slate-700 dark:border-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <span className="font-bold text-xs mr-3 text-slate-400">{String.fromCharCode(65 + oIdx)}.</span>
                              {opt}
                            </button>
                          ))}
                        </div>

                        <button
                          onClick={handleQuizSubmit}
                          disabled={selectedOption === null}
                          className="mt-6 w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold font-mono tracking-wider hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] disabled:opacity-50 transition-all cursor-pointer"
                        >
                          {translations.submit}
                        </button>
                      </div>
                    )}

                    {/* STEP 2: Code Editor Coding challenge */}
                    {practiceStep === 'code' && (
                      <div className="flex flex-col gap-6">
                        <div className="flex justify-between items-center text-xs font-mono text-slate-400">
                          <span>STEP 2: CODE CONSOLE CHALLENGE</span>
                          <span className="text-cyan-400 font-bold uppercase tracking-wider">HOLOGRAPHIC COMPILING</span>
                        </div>

                        <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 leading-relaxed text-sm dark:text-slate-300">
                          <h4 className="font-bold text-cyan-400 font-mono mb-2">Exercício:</h4>
                          {nodeQuestions.codeChallenge.q}
                        </div>

                        <CodeEditor 
                          initialCode={nodeQuestions.codeChallenge.template}
                          language={selectedLanguage}
                          userLanguage={currentLang}
                          onSubmit={handlePracticeCodeSubmit}
                        />
                      </div>
                    )}

                    {/* STEP 3: Evaluation results screen */}
                    {practiceStep === 'result' && aiFeedback && (
                      <div className="flex flex-col gap-6 items-center text-center">
                        {aiFeedback.passed ? (
                          <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center p-0.5 shadow-md shadow-emerald-500/20 mb-2">
                            <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                          </div>
                        ) : (
                          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center p-0.5 shadow-md shadow-red-500/20 mb-2">
                            <XCircle className="w-10 h-10 text-red-400" />
                          </div>
                        )}

                        <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 dark:text-white">
                          {aiFeedback.passed ? "Avaliação do Instrutor Concluída!" : "Acurácia Insuficiente!"}
                        </h3>

                        <div className="w-full text-left font-mono text-sm max-w-lg bg-slate-950/60 border border-slate-800 rounded-2xl p-5 mt-2 flex flex-col gap-4">
                          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                            <span className="text-xs text-slate-400 font-bold tracking-widest uppercase">MÉTRICA DE ACURÁCIA:</span>
                            <span className={`text-xl font-black ${aiFeedback.passed ? 'text-emerald-400' : 'text-red-400'}`}>
                              {aiFeedback.accuracy}% Correct
                            </span>
                          </div>

                          <div>
                            <span className="text-xs text-slate-400 font-bold tracking-widest uppercase block mb-1">Feedback Detalhado:</span>
                            <p className="text-slate-300 leading-relaxed text-xs">
                              {aiFeedback.review}
                            </p>
                          </div>

                          {aiFeedback.suggestions && aiFeedback.suggestions.length > 0 && (
                            <div>
                              <span className="text-xs text-slate-400 font-bold tracking-widest uppercase block mb-1.5">Sugestões de Refatoração:</span>
                              <ul className="flex flex-col gap-1.5">
                                {aiFeedback.suggestions.map((s, idx) => (
                                  <li key={idx} className="text-slate-300 text-xs flex items-start gap-2">
                                    <span className="text-cyan-400 text-xs mt-0.5">▪</span>
                                    <span>{s}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        {aiFeedback.passed ? (
                          <button
                            onClick={() => setActiveTab('path')}
                            className="mt-6 w-full max-w-sm py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 text-white font-bold font-mono tracking-wider hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all cursor-pointer"
                          >
                            {translations.finish}
                          </button>
                        ) : (
                          <button
                            onClick={() => handleNodeClick(currentNode, 'active')}
                            className="mt-6 w-full max-w-sm py-3.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 text-white font-bold font-mono tracking-wider hover:shadow-[0_0_20px_rgba(239,68,68,0.4)] transition-all cursor-pointer"
                          >
                            Refazer Atividade
                          </button>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-10 font-mono text-red-400">
                    Falha ao baixar os dados do Portal Gemini. Tente novamente.
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* TAB 5: Gateway Ascension Level-Up Test Portal */}
          {activeTab === 'levelTest' && (
            <motion.div
              key="levelTest"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-3xl mx-auto"
            >
              <div className="mb-6 flex justify-between items-center">
                <button
                  onClick={() => setActiveTab('path')}
                  className="flex items-center gap-2 text-xs font-bold text-cyan-400 hover:text-cyan-300 font-mono uppercase cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <span className="text-xs font-bold text-amber-500 font-mono uppercase bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20 animate-pulse">
                  {translations.levelUpTitle}
                </span>
              </div>

              {/* Paste Block anti-cheat alert banner warnings */}
              <div className="mb-6 bg-amber-500/10 border border-amber-500/30 text-amber-500 rounded-xl p-4 flex items-start gap-3 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
                <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0 animate-bounce" />
                <p className="text-xs font-mono leading-relaxed">
                  {translations.warningPaste}
                </p>
              </div>

              <div className="glass-panel bg-white dark:bg-slate-800/75 dark:bg-slate-900/65 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-700/80 dark:border-slate-800/80 shadow-2xl relative">
                {isLoadingQuestions ? (
                  <div className="flex flex-col items-center justify-center min-h-[300px] font-mono gap-3 text-cyan-400">
                    <div className="w-12 h-12 rounded-full border-2 border-cyan-400/30 border-t-cyan-400 animate-spin" />
                    <span>Gemini AI is crafting your Ascension Level Test...</span>
                  </div>
                ) : testQuestions ? (
                  <>
                    {/* STEP 1: All 3 multiple choice questions in a single portal screen */}
                    {testStep === 'questions' && (
                      <div className="flex flex-col gap-8">
                        <div className="border-b border-slate-200 dark:border-slate-700 dark:border-slate-800 pb-4">
                          <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 dark:text-white">
                            Seção 1: Diagnóstico Teórico de Sistemas (3 Questões)
                          </h3>
                        </div>

                        {testQuestions.questions.map((q, qIdx) => (
                          <div key={qIdx} className="flex flex-col gap-3 border-l-2 border-indigo-500 pl-4 py-1">
                            <span className="text-xs font-mono font-bold text-slate-400 uppercase">QUESTÃO 0{qIdx + 1}:</span>
                            <h4 className="text-base font-extrabold text-slate-800 dark:text-slate-100 dark:text-white leading-relaxed">
                              {q.q}
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-2">
                              {q.options.map((opt, oIdx) => {
                                const ansKey = `q${qIdx}`;
                                const isSelected = testAnswers[ansKey] === oIdx;
                                return (
                                  <button
                                    key={oIdx}
                                    onClick={() => setTestAnswers(prev => ({ ...prev, [ansKey]: oIdx }))}
                                    className={`text-left p-3.5 rounded-xl border font-mono text-xs transition-all cursor-pointer ${
                                      isSelected
                                        ? 'bg-indigo-500/10 border-indigo-400 text-indigo-400 font-bold'
                                        : 'bg-slate-50 dark:bg-slate-900 dark:bg-slate-900 border-slate-200 dark:border-slate-700 dark:border-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                                    }`}
                                  >
                                    <span className="font-bold mr-2 text-slate-400">{String.fromCharCode(65 + oIdx)}.</span>
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}

                        <button
                          onClick={() => {
                            if (testAnswers.q0 === null || testAnswers.q1 === null || testAnswers.q2 === null) {
                              alert(currentLang === 'pt-BR' ? 'Responda todas as perguntas!' : 'Answer all questions!');
                              return;
                            }
                            setTestStep('code');
                          }}
                          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold font-mono tracking-wider hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all cursor-pointer"
                        >
                          Seguir para Console Prático
                        </button>
                      </div>
                    )}

                    {/* STEP 2: Writing code task in editor */}
                    {testStep === 'code' && (
                      <div className="flex flex-col gap-6">
                        <div className="border-b border-slate-200 dark:border-slate-700 dark:border-slate-800 pb-4">
                          <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 dark:text-white">
                            Seção 2: Desafio Prático de Lógica e Sandbox
                          </h3>
                        </div>

                        <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 leading-relaxed text-sm dark:text-slate-300">
                          {testQuestions.codeChallenge.q}
                        </div>

                        <CodeEditor
                          initialCode={testQuestions.codeChallenge.template}
                          language={selectedLanguage}
                          userLanguage={currentLang}
                          onSubmit={handleLevelUpSubmit}
                        />
                      </div>
                    )}

                    {/* STEP 3: Evaluation gate failure or success screens */}
                    {testStep === 'result' && testResult && (
                      <div className="flex flex-col gap-6 items-center text-center">
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center p-0.5 shadow-md mb-2 ${
                          testResult.passed ? 'bg-emerald-500/10 shadow-emerald-500/20' : 'bg-red-500/10 shadow-red-500/20'
                        }`}>
                          {testResult.passed ? (
                            <Check className="w-10 h-10 text-emerald-400" />
                          ) : (
                            <ShieldAlert className="w-10 h-10 text-red-400" />
                          )}
                        </div>

                        <h3 className="text-3xl font-black text-slate-800 dark:text-slate-100 dark:text-white">
                          {testResult.passed ? translations.passedLevelUp : translations.failedLevelUp}
                        </h3>

                        <div className="w-full text-left font-mono text-sm max-w-lg bg-slate-950/60 border border-slate-800 rounded-2xl p-5 mt-2 flex flex-col gap-4">
                          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                            <span className="text-xs text-slate-400 font-bold uppercase">Questões Acertadas:</span>
                            <span className="text-sm font-bold text-white">
                              {testResult.choiceScore} / 3
                            </span>
                          </div>

                          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                            <span className="text-xs text-slate-400 font-bold uppercase">Acurácia do Código:</span>
                            <span className={`text-sm font-black ${testResult.accuracy >= 70 ? 'text-emerald-400' : 'text-red-400'}`}>
                              {testResult.accuracy}%
                            </span>
                          </div>

                          <div>
                            <span className="text-xs text-slate-400 font-bold block mb-1">Feedback do Gemini AI:</span>
                            <p className="text-slate-300 leading-relaxed text-xs">
                              {testResult.review}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedLanguage(null);
                            setActiveTab('dashboard');
                          }}
                          className="mt-6 w-full max-w-sm py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold font-mono tracking-wider hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all cursor-pointer"
                        >
                          Ir para Comando Principal
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-10 font-mono text-red-400">
                    O Portal Gemini falhou ao conectar. Tente novamente.
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* TAB 6: Pilot Profile & Configuration Systems Page */}
          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-xl mx-auto"
            >
              <div className="mb-6">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className="flex items-center gap-2 text-xs font-bold text-cyan-400 hover:text-cyan-300 font-mono uppercase cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              </div>

              <div className="glass-panel bg-white dark:bg-slate-800/75 dark:bg-slate-900/65 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-700/80 dark:border-slate-800/80 shadow-2xl relative flex flex-col gap-6">
                
                {/* Header Profile Title */}
                <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-700 dark:border-slate-800 pb-5">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-cyan-400 to-indigo-500 flex items-center justify-center p-0.5 shadow-md shadow-cyan-500/20">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 dark:text-white">
                      {translations.profileTitle}
                    </h2>
                    <p className="text-xs text-slate-400 font-mono">
                      Controle e parametrizações centrais do seu cockpit
                    </p>
                  </div>
                </div>

                {/* Pilot details parameters form */}
                <form onSubmit={handleProfileSave} className="flex flex-col gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                      Codinome do Usuário
                    </label>
                    <input 
                      type="text"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 dark:bg-slate-900/50 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all font-mono text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-bold font-mono text-xs tracking-wider transition-all self-end cursor-pointer"
                  >
                    Salvar Nome
                  </button>
                </form>

                {/* Settings internationalization selectors */}
                <div className="flex flex-col gap-4 pt-4 border-t border-slate-200 dark:border-slate-700 dark:border-slate-800/80">
                  <h3 className="text-sm font-bold font-mono text-slate-800 dark:text-slate-100 dark:text-white uppercase tracking-wider">
                    {translations.settingsTitle}
                  </h3>

                  {/* Dialogue Selector Toggle */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <Globe className="w-4 h-4 text-cyan-400" />
                      {translations.langSelect}
                    </span>
                    
                    <select
                      value={state.language}
                      onChange={(e) => {
                        const newState = { ...state };
                        newState.language = e.target.value;
                        updateState(newState);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 dark:border-slate-800 bg-white dark:bg-slate-800 dark:bg-slate-900 text-xs font-mono text-slate-800 dark:text-slate-100 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    >
                      <option value="pt-BR">Português (Brasil)</option>
                      <option value="en">English (US)</option>
                    </select>
                  </div>
                </div>

                {/* Destructive cockpit actions */}
                <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-slate-200 dark:border-slate-700 dark:border-slate-800/80 mt-2">
                  <button
                    onClick={handleResetProgress}
                    className="flex-1 py-3 rounded-xl border border-red-500/30 hover:border-red-500 hover:bg-red-500/10 text-red-500 font-bold font-mono text-xs tracking-wider transition-all cursor-pointer"
                  >
                    {translations.resetBtn}
                  </button>
                  
                  <button
                    onClick={handleLogout}
                    className="flex-1 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-bold font-mono text-xs tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    {translations.logoutBtn}
                  </button>
                </div>

              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </section>

    </main>

      {/* Mentor IA Chat - only visible when logged in */}
      {activeTab !== 'login' && (
        <MentorChat language={selectedLanguage || ''} userLanguage={currentLang} />
      )}
    </>
  );
}
