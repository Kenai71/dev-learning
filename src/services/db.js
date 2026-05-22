// Local database and state management for Code Quest

const DEFAULT_STATE = {
  user: null, // logged-in user profile
  streak: 0,
  lastActiveDate: null,
  language: 'pt-BR', // 'pt-BR' or 'en'
  theme: 'light', // 'dark' or 'light'
  attemptsLeft: 2,
  lastAttemptMonth: null, // "YYYY-MM"
  srsQueue: [], // Spaced Repetition System items: { topic, difficulty, consecutiveCorrect, lastReviewDate }
  progress: {
    javascript: { level: 1, completedNodes: [] },
    python: { level: 1, completedNodes: [] },
    html: { level: 1, completedNodes: [] },
    css: { level: 1, completedNodes: [] },
    sql: { level: 1, completedNodes: [] }
  }
};

// Fixed Skill Tree Nodes for each language level
export const PROGRESSION_NODES = [
  { id: 'vars', titlePt: 'Variáveis e Tipos', titleEn: 'Variables & Types', type: 'concept' },
  { id: 'ops', titlePt: 'Operadores', titleEn: 'Operators', type: 'concept' },
  { id: 'conds', titlePt: 'Condicionais', titleEn: 'Conditionals', type: 'concept' },
  { id: 'rev1', titlePt: 'Revisão Rápida', titleEn: 'Quick Review', type: 'review' },
  { id: 'loops', titlePt: 'Loops & Laços', titleEn: 'Loops & Iteration', type: 'concept' },
  { id: 'arrays', titlePt: 'Vetores e Listas', titleEn: 'Arrays & Lists', type: 'concept' },
  { id: 'rev2', titlePt: 'Revisão Avançada', titleEn: 'Advanced Review', type: 'review' },
  { id: 'funcs', titlePt: 'Funções', titleEn: 'Functions', type: 'concept' },
  { id: 'gateway', titlePt: 'Portal de Nível', titleEn: 'Level Gateway', type: 'gateway' }
];

// Local Cache / Mock database to avoid over-requesting the API
export const FALLBACK_QUESTIONS = {
  javascript: {
    1: { // Level 1: Sem Experiencia -> Novato
      vars: {
        choices: [
          {
            q: "Como você declara uma variável que não pode ser reatribuída no JavaScript?",
            options: ["var x = 5;", "let x = 5;", "const x = 5;", "variable x = 5;"],
            answer: 2
          },
          {
            q: "Qual tipo de dados representa apenas verdadeiro ou falso?",
            options: ["Number", "String", "Boolean", "Undefined"],
            answer: 2
          },
          {
            q: "Qual o resultado detypeof '42'?",
            options: ["number", "string", "boolean", "object"],
            answer: 1
          }
        ],
        code: {
          q: "Crie uma constante chamada 'nome' com o valor 'CodeQuest' e uma variável let chamada 'idade' com o valor 10.",
          template: "// Escreva seu código abaixo\n",
          solution: "const nome = 'CodeQuest';\nlet idade = 10;",
          validationRegex: /const\s+nome\s*=\s*['"]CodeQuest['"]\s*;?\s*let\s+idade\s*=\s*10\s*;?/
        }
      },
      ops: {
        choices: [
          {
            q: "Qual operador é usado para verificar igualdade estrita (valor e tipo)?",
            options: ["=", "==", "===", "!="],
            answer: 2
          },
          {
            q: "Qual o valor de 10 % 3 no JavaScript?",
            options: ["1", "3", "0", "3.33"],
            answer: 0
          },
          {
            q: "Qual operador representa o 'E' lógico?",
            options: ["||", "&&", "!", "&"],
            answer: 1
          }
        ],
        code: {
          q: "Crie uma variável 'resultado' que seja o resto da divisão de 15 por 4.",
          template: "// Calcule o resto da divisão\nlet resultado = ",
          solution: "let resultado = 15 % 4;",
          validationRegex: /resultado\s*=\s*15\s*%\s*4/
        }
      },
      conds: {
        choices: [
          {
            q: "Qual a sintaxe correta para um bloco if?",
            options: ["if x > 5 {}", "if (x > 5) {}", "if x > 5 then {}", "if [x > 5] {}"],
            answer: 1
          },
          {
            q: "Como escrever uma condicional else if?",
            options: ["elseif (cond)", "else if (cond)", "elif (cond)", "else (cond)"],
            answer: 1
          },
          {
            q: "Qual o valor de (false || true) && !false?",
            options: ["false", "true", "undefined", "error"],
            answer: 1
          }
        ],
        code: {
          q: "Escreva uma estrutura condicional que define a variável 'status' como 'aprovado' se a nota for maior ou igual a 7, caso contrário 'reprovado'. Assuma que a variável 'nota' já existe.",
          template: "let nota = 8;\nlet status;\n// Digite seu if/else abaixo\n",
          solution: "if (nota >= 7) {\n  status = 'aprovado';\n} else {\n  status = 'reprovado';\n}",
          validationRegex: /if\s*\(\s*nota\s*>=\s*7\s*\)\s*\{\s*status\s*=\s*['"]aprovado['"]\s*;?\s*\}\s*else\s*\{\s*status\s*=\s*['"]reprovado['"]\s*;?\s*\}/
        }
      },
      loops: {
        choices: [
          {
            q: "Qual laço executa seu código pelo menos uma vez antes de checar a condição?",
            options: ["for", "while", "do...while", "forEach"],
            answer: 2
          },
          {
            q: "Como interromper a execução de um loop imediatamente?",
            options: ["exit", "return", "break", "stop"],
            answer: 2
          },
          {
            q: "Qual a estrutura de um loop for padrão?",
            options: ["for (let i = 0; i < 5; i++)", "for (i = 0 to 5)", "for (let i < 5; i++)", "for (let i = 0; i < 5)"],
            answer: 0
          }
        ],
        code: {
          q: "Crie um loop 'while' que incrementa a variável 'contador' de 0 até que ela seja igual a 5.",
          template: "let contador = 0;\n// Faça o loop while aqui\n",
          solution: "while (contador < 5) {\n  contador++;\n}",
          validationRegex: /while\s*\(\s*contador\s*<\s*5\s*\)\s*\{\s*(contador\+\+|contador\s*=\s*contador\s*\+\s*1|contador\s*\+=\s*1)\s*;?\s*\}/
        }
      },
      arrays: {
        choices: [
          {
            q: "Qual propriedade indica o tamanho de um array no JavaScript?",
            options: ["size", "count", "length", "index"],
            answer: 2
          },
          {
            q: "Como adicionar um elemento ao final de um array?",
            options: ["arr.push(elem)", "arr.add(elem)", "arr.append(elem)", "arr.insertLast(elem)"],
            answer: 0
          },
          {
            q: "Qual o índice do primeiro elemento de um array?",
            options: ["1", "0", "-1", "primeiro"],
            answer: 1
          }
        ],
        code: {
          q: "Crie um array chamado 'frutas' com as strings 'maçã' e 'banana', e adicione 'uva' a ele usando o método correto.",
          template: "let frutas = [];\n// Insira seu código abaixo\n",
          solution: "let frutas = ['maçã', 'banana'];\nfrutas.push('uva');",
          validationRegex: /frutas\s*=\s*\[\s*['"]maçã['"]\s*,\s*['"]banana['"]\s*\]\s*;?\s*frutas\.push\(\s*['"]uva['"]\s*\)/
        }
      },
      funcs: {
        choices: [
          {
            q: "Qual palavra-chave é usada para criar uma função?",
            options: ["def", "function", "fn", "create"],
            answer: 1
          },
          {
            q: "Como retornar um valor de uma função?",
            options: ["exit value;", "send value;", "return value;", "output value;"],
            answer: 2
          },
          {
            q: "Como declaramos uma arrow function no JavaScript?",
            options: ["const f = () => {}", "const f = function() {}", "const f = function => {}", "const f = () -> {}"],
            answer: 0
          }
        ],
        code: {
          q: "Escreva uma função chamada 'soma' que aceita dois parâmetros (a, b) e retorna a soma deles.",
          template: "// Crie a função soma\n",
          solution: "function soma(a, b) {\n  return a + b;\n}",
          validationRegex: /function\s+soma\s*\(\s*a\s*,\s*b\s*\)\s*\{\s*return\s+a\s*\+\s*b\s*;?\s*\}/
        }
      }
    }
  },
  python: {
    1: {
      vars: {
        choices: [
          { q: "Como declarar uma variável em Python?", options: ["var x = 5", "let x = 5", "x = 5", "int x = 5"], answer: 2 },
          { q: "Qual função imprime algo na tela em Python?", options: ["echo()", "print()", "console.log()", "System.out()"], answer: 1 },
          { q: "Python é uma linguagem fortemente ou fracamente tipada?", options: ["Fortemente tipada", "Fracamente tipada", "Não tipada", "Apenas estática"], answer: 0 }
        ],
        code: {
          q: "Crie uma variável 'nome' com o valor 'Python'.",
          template: "# Escreva abaixo\n",
          solution: "nome = 'Python'",
          validationRegex: /nome\s*=\s*['"]Python['"]/
        }
      }
    }
  },
  html: {
    1: {
      vars: {
        choices: [
          { q: "O que significa a sigla HTML?", options: ["Hyper Text Markup Language", "Home Tool Markup Language", "Hyperlinks and Text Markup Language", "Hyper Tool Multi Language"], answer: 0 },
          { q: "Qual tag HTML é usada para o maior cabeçalho?", options: ["<heading>", "<h6>", "<h1>", "<head>"], answer: 2 },
          { q: "Qual tag HTML cria um parágrafo?", options: ["<paragraph>", "<p>", "<text>", "<para>"], answer: 1 }
        ],
        code: {
          q: "Crie uma tag <h1> com o texto 'Ola'.",
          template: "<!-- Digite aqui -->\n",
          solution: "<h1>Ola</h1>",
          validationRegex: /<h1.*>Ola<\/h1>/
        }
      }
    }
  },
  css: {
    1: {
      vars: {
        choices: [
          { q: "Qual propriedade CSS altera a cor de fundo?", options: ["color", "bgcolor", "background-color", "bg"], answer: 2 },
          { q: "Como você seleciona um elemento com id 'titulo' em CSS?", options: [".titulo", "#titulo", "titulo", "*titulo"], answer: 1 },
          { q: "Qual propriedade CSS define o tamanho da fonte?", options: ["text-size", "font-size", "text-style", "font-style"], answer: 1 }
        ],
        code: {
          q: "Escreva uma regra CSS que deixe todos os parágrafos com cor azul.",
          template: "/* Seu CSS aqui */\n",
          solution: "p { color: blue; }",
          validationRegex: /p\s*\{\s*color\s*:\s*blue\s*;?\s*\}/
        }
      }
    }
  },
  sql: {
    1: {
      vars: {
        choices: [
          { q: "O que SQL significa?", options: ["Strong Question Language", "Structured Query Language", "System Query Language", "Standard Query Logic"], answer: 1 },
          { q: "Qual comando é usado para buscar dados?", options: ["GET", "EXTRACT", "SELECT", "FETCH"], answer: 2 },
          { q: "Qual comando filtra resultados?", options: ["FILTER", "WHERE", "ORDER", "SORT"], answer: 1 }
        ],
        code: {
          q: "Selecione todos (*) da tabela 'usuarios'.",
          template: "-- Escreva a query\n",
          solution: "SELECT * FROM usuarios;",
          validationRegex: /SELECT\s+\*\s+FROM\s+usuarios/i
        }
      }
    }
  }
};

// Initialize State
export function initializeDB() {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  
  const saved = localStorage.getItem('code_quest_state');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      
      // Deep merge parsed with DEFAULT_STATE to ensure any missing fields/languages are added
      const merged = {
        ...DEFAULT_STATE,
        ...parsed,
        progress: {
          ...DEFAULT_STATE.progress,
          ...(parsed.progress || {})
        }
      };
      
      // For each language, ensure completedNodes and level are set
      for (const lang in DEFAULT_STATE.progress) {
        if (!merged.progress[lang]) {
          merged.progress[lang] = { ...DEFAULT_STATE.progress[lang] };
        } else {
          merged.progress[lang] = {
            ...DEFAULT_STATE.progress[lang],
            ...merged.progress[lang]
          };
          if (!merged.progress[lang].completedNodes) {
            merged.progress[lang].completedNodes = [];
          }
        }
      }
      
      // Validate attempt monthly counts
      const currentMonth = new Date().toISOString().substring(0, 7); // "YYYY-MM"
      if (merged.lastAttemptMonth !== currentMonth) {
        merged.attemptsLeft = 2;
        merged.lastAttemptMonth = currentMonth;
      }
      
      localStorage.setItem('code_quest_state', JSON.stringify(merged));
      return merged;
    } catch (e) {
      console.error("Failed to parse database state. Resetting.", e);
    }
  }
  
  // Set default initial month
  const state = { ...DEFAULT_STATE };
  state.lastAttemptMonth = new Date().toISOString().substring(0, 7);
  localStorage.setItem('code_quest_state', JSON.stringify(state));
  return state;
}

// Save State
export function saveDB(state) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('code_quest_state', JSON.stringify(state));
}

// Update Active Day / Streak logic
export function checkAndUpdateStreak(state) {
  const todayStr = new Date().toDateString();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toDateString();
  
  if (state.lastActiveDate === todayStr) {
    return state; // Already active today, streak safe
  }
  
  const newState = { ...state };
  if (newState.lastActiveDate === yesterdayStr) {
    newState.streak += 1;
  } else if (!newState.lastActiveDate) {
    newState.streak = 1;
  } else {
    // Streak broken
    newState.streak = 1;
  }
  newState.lastActiveDate = todayStr;
  saveDB(newState);
  return newState;
}

// SRS Spaced Repetition Scheduling
export function recordSRSEvaluation(state, topic, isCorrect) {
  const newState = { ...state };
  let itemIndex = newState.srsQueue.findIndex(i => i.topic === topic);
  const today = new Date().toISOString();
  
  if (itemIndex === -1) {
    // Add new topic tracking
    newState.srsQueue.push({
      topic,
      consecutiveCorrect: isCorrect ? 1 : 0,
      lastReviewDate: today,
      reviewIntervalDays: isCorrect ? 3 : 1 // Review in 3 days if correct, tomorrow if wrong
    });
  } else {
    const item = newState.srsQueue[itemIndex];
    if (isCorrect) {
      item.consecutiveCorrect += 1;
      // Exponential backoff interval (days): 1, 3, 7, 14, 30...
      item.reviewIntervalDays = Math.min(30, item.reviewIntervalDays * 2 + 1);
    } else {
      item.consecutiveCorrect = 0;
      item.reviewIntervalDays = 1; // reset to daily review
    }
    item.lastReviewDate = today;
  }
  
  saveDB(newState);
  return newState;
}

// Get topics due for Review
export function getSRSReviewTopics(state) {
  const today = new Date();
  return state.srsQueue.filter(item => {
    const last = new Date(item.lastReviewDate);
    const diffTime = Math.abs(today - last);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= item.reviewIntervalDays || item.consecutiveCorrect === 0;
  });
}
