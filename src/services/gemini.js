// Gemini API integration for Code Quest
import { FALLBACK_QUESTIONS } from './db';

const API_KEY = "AIzaSyAQeWc001ROY5IvjsNrFD_dfpEBvJnF-ug";
const MODEL_NAME = "gemini-1.5-flash";

/**
 * Clean raw AI response text to extract valid JSON
 * Handles markdown code blocks, extra whitespace, etc.
 */
function cleanJsonResponse(raw) {
  if (typeof raw !== 'string') return raw;
  
  // Strip markdown code fences like ```json ... ``` or ``` ... ```
  let cleaned = raw.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '');
  cleaned = cleaned.replace(/\s*```$/i, '');
  cleaned = cleaned.trim();
  
  return JSON.parse(cleaned);
}

/**
 * Common call wrapper for Gemini API
 */
async function callGemini(systemPrompt, userPrompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`;
  
  const payload = {
    contents: [
      {
        role: "user",
        parts: [{ text: `${systemPrompt}\n\nUser request:\n${userPrompt}` }]
      }
    ],
    generationConfig: {
      responseMimeType: "application/json"
    }
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API returned error ${response.status}: ${errText}`);
    }

    const data = await response.json();
    const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!textContent) {
      throw new Error("Empty candidate response from Gemini AI");
    }

    return cleanJsonResponse(textContent);
  } catch (error) {
    console.error("Gemini API direct call failed, activating backup cache...", error);
    throw error;
  }
}

/**
 * Pick a random activity format:
 * - 'mixed' = multiple choice + code (default)
 * - 'quiz_only' = only multiple choice questions (3-4)
 * - 'code_only' = only coding challenges (2)
 */
function pickActivityFormat() {
  const rand = Math.random();
  if (rand < 0.33) return 'quiz_only';
  if (rand < 0.66) return 'code_only';
  return 'mixed';
}

/**
 * 1. Generate Questions for progression path node or level-up gateway
 */
export async function generateQuestions(language, level, nodeType, nodeTopic, userLanguage = 'pt-BR') {
  const activityFormat = pickActivityFormat();
  const seed = Date.now() + Math.floor(Math.random() * 100000);
  
  let formatInstruction = '';
  
  if (activityFormat === 'quiz_only') {
    formatInstruction = `FORMAT: Generate ONLY multiple choice questions (no coding challenge).
Output JSON:
{
  "questions": [
    { "q": "Question text", "options": ["A", "B", "C", "D"], "answer": 0 },
    { "q": "Question text", "options": ["A", "B", "C", "D"], "answer": 1 },
    { "q": "Question text", "options": ["A", "B", "C", "D"], "answer": 2 }
  ]
}
Generate exactly 3 multiple choice questions. Do NOT include a codeChallenge field.`;
  } else if (activityFormat === 'code_only') {
    formatInstruction = `FORMAT: Generate ONLY coding challenges (no multiple choice).
Output JSON:
{
  "codeChallenges": [
    {
      "q": "Coding challenge description",
      "template": "Initial template code",
      "solution": "Reference solution code"
    },
    {
      "q": "Another coding challenge",
      "template": "template",
      "solution": "solution"
    }
  ]
}
Generate exactly 2 coding challenges. Do NOT include a questions field.`;
  } else {
    formatInstruction = `FORMAT: Generate a MIX of multiple choice AND coding.
Output JSON:
{
  "questions": [
    { "q": "Question text", "options": ["A", "B", "C", "D"], "answer": 0 },
    { "q": "Question text", "options": ["A", "B", "C", "D"], "answer": 1 }
  ],
  "codeChallenge": {
    "q": "Coding exercise description",
    "template": "template code",
    "solution": "reference solution"
  }
}
Generate exactly 2 multiple choice questions and 1 coding challenge.`;
  }

  const systemPrompt = `You are the core engine of Code Quest, an interactive programming learning platform. 
Your goal is to generate UNIQUE test questions. NEVER repeat questions.
Respond STRICTLY with a JSON object. Do not include markdown code blocks or backticks.

Language: ${language}
Level: ${level === 1 ? 'Beginner' : level === 2 ? 'Novice' : level === 3 ? 'Intermediate' : 'Advanced'}
Topic: ${nodeTopic}
Type: ${nodeType}
${nodeType === 'gateway' ? 'CRITICAL: This is a Level Up Gateway test. Questions MUST be highly challenging and uniquely generated. Do NOT use standard questions.' : ''}
Interface Language: ${userLanguage}
Randomness Seed: ${seed}

${formatInstruction}

CRITICAL RULES:
- Questions MUST be about ${language} and specifically about ${nodeTopic}.
- Every question must be DIFFERENT from any previous generation.
- Use the seed ${seed} to ensure maximum variety.
- All text must be in ${userLanguage === 'pt-BR' ? 'Portuguese' : 'English'}.`;

  const userPrompt = `Generate unique exercises for ${language} on topic "${nodeTopic}" at level ${level}. Seed: ${seed}. Make them creative, educational and DIFFERENT from standard textbook questions.`;

  try {
    const response = await callGemini(systemPrompt, userPrompt);
    
    // Validate response structure based on format
    if (activityFormat === 'quiz_only') {
      if (!response || !Array.isArray(response.questions) || response.questions.length === 0) {
        throw new Error("Invalid quiz_only response structure");
      }
      return response;
    } else if (activityFormat === 'code_only') {
      if (!response || !Array.isArray(response.codeChallenges) || response.codeChallenges.length === 0) {
        throw new Error("Invalid code_only response structure");
      }
      return response;
    } else {
      if (!response || !Array.isArray(response.questions) || response.questions.length === 0 || !response.codeChallenge) {
        throw new Error("Invalid mixed response structure");
      }
      return response;
    }
  } catch (error) {
    console.warn("Falling back to local static questions due to API/network error.", error);
    
    // Return structured offline fallback
    const langFallbacks = FALLBACK_QUESTIONS[language]?.[level] || FALLBACK_QUESTIONS['javascript']?.[1];
    const topicFallback = langFallbacks?.[nodeTopic] || langFallbacks?.['vars'] || Object.values(langFallbacks || {})[0];

    const choices = topicFallback?.choices || [
      { q: "O que é programação?", options: ["Arte", "Escrever código", "Comer", "Dormir"], answer: 1 },
      { q: "Qual destas é uma linguagem?", options: ["Carro", "Mesa", "Python", "Janela"], answer: 2 }
    ];

    // Shuffle fallback choices to give some variety
    const shuffled = [...choices].sort(() => Math.random() - 0.5);

    if (activityFormat === 'quiz_only') {
      return { questions: shuffled.slice(0, 3) };
    } else if (activityFormat === 'code_only') {
      return {
        codeChallenges: [
          topicFallback?.code || { q: "Crie uma variável x valendo 10.", template: "let x = ", solution: "let x = 10;" },
          { q: "Escreva um código que imprima 'Hello World'.", template: "// seu código aqui", solution: "console.log('Hello World');" }
        ]
      };
    } else {
      return {
        questions: shuffled.slice(0, 2),
        codeChallenge: topicFallback?.code || {
          q: "Crie uma variável x valendo 10.",
          template: "let x = ",
          solution: "let x = 10;"
        }
      };
    }
  }
}

/**
 * 2. Evaluate User Code submissions and return dynamic feedback
 */
export async function evaluateCode(language, userCode, challengeDescription, referenceSolution, userLanguage = 'pt-BR') {
  const systemPrompt = `You are a Senior Software Architect and the AI Companion of Code Quest.
You must evaluate code submitted by a student.
Be highly encouraging, yet technically exact and precise.

Target Language: ${language}
Challenge: ${challengeDescription}
Reference Solution: ${referenceSolution}
User's Code: ${userCode}
Feedback Language: ${userLanguage}

You MUST evaluate the code and output a JSON object containing:
{
  "accuracy": 85,
  "passed": true,
  "review": "A detailed, informative review in ${userLanguage}.",
  "suggestions": ["suggestion 1", "suggestion 2"]
}

EVALUATION CRITERIA:
- If user code is empty or just whitespace: accuracy = 0
- If user code is completely wrong or unrelated: accuracy = 10-30
- If user code has the right idea but wrong syntax: accuracy = 40-60
- If user code is mostly correct with minor issues: accuracy = 70-85
- If user code perfectly matches or exceeds the solution: accuracy = 90-100
- "passed" should be true only if accuracy >= 60

Be HONEST about the accuracy. Do NOT default to 75%.
Respond strictly in JSON.`;

  const userPrompt = `Evaluate this code submission carefully:
Code: 
\`\`\`
${userCode}
\`\`\`
Challenge was: ${challengeDescription}
Reference solution: ${referenceSolution}`;

  try {
    const result = await callGemini(systemPrompt, userPrompt);
    // Validate accuracy is a real number
    if (typeof result.accuracy !== 'number' || result.accuracy < 0 || result.accuracy > 100) {
      result.accuracy = 50;
    }
    result.passed = result.accuracy >= 70;
    return result;
  } catch (error) {
    console.warn("Offline code evaluation fallback...", error);
    
    const cleanedCode = (userCode || '').trim();
    const cleanedSol = (referenceSolution || '').trim();
    
    let accuracy = 0;
    
    if (!cleanedCode || cleanedCode.length < 3) {
      accuracy = 0;
    } else if (cleanedCode.replace(/\s+/g, '') === cleanedSol.replace(/\s+/g, '')) {
      accuracy = 100;
    } else {
      // Check how many keywords from solution appear in user code
      const solKeywords = cleanedSol.replace(/[^a-zA-Z0-9_]/g, ' ').split(/\s+/).filter(w => w.length > 2);
      const matchCount = solKeywords.filter(kw => cleanedCode.includes(kw)).length;
      const ratio = solKeywords.length > 0 ? matchCount / solKeywords.length : 0;
      accuracy = Math.round(ratio * 100);
    }
    
    return {
      accuracy,
      passed: accuracy >= 70,
      review: userLanguage === 'pt-BR' 
        ? accuracy >= 70 
          ? "Avaliação local: Seu código está no caminho certo!" 
          : accuracy > 0
            ? "Avaliação local: Seu código precisa de ajustes. Revise a sintaxe e tente novamente."
            : "Avaliação local: Parece que o código está vazio ou incompleto. Tente escrever a solução."
        : accuracy >= 70
          ? "Local evaluation: Your code looks good!"
          : accuracy > 0
            ? "Local evaluation: Your code needs some adjustments."
            : "Local evaluation: The code appears to be empty or incomplete.",
      suggestions: userLanguage === 'pt-BR'
        ? ["Verifique se a sintaxe está correta.", "Compare com a solução de referência."]
        : ["Check if the syntax is correct.", "Compare with the reference solution."]
    };
  }
}

/**
 * 3. Chat with the Mentor IA (programming teacher)
 */
export async function chatWithMentor(language, userMessage, chatHistory = [], userLanguage = 'pt-BR') {
  const systemPrompt = `You are "Mentor IA", the dedicated programming teacher of Code Quest.
You ONLY discuss programming topics. You are patient, encouraging, and thorough.

RULES:
- You are a programming professor specializing in: JavaScript, Python, HTML, CSS, SQL, Java
- Answer questions about code, syntax, concepts, best practices, debugging
- If the user asks about something NOT related to programming, politely redirect them
- Keep answers concise but helpful (2-4 paragraphs max)
- Use code examples when helpful
- Respond in ${userLanguage === 'pt-BR' ? 'Portuguese (Brazilian)' : 'English'}
- Current focus language: ${language || 'general programming'}

Respond with a JSON object:
{
  "reply": "Your response text here. You can use markdown for code blocks."
}`;

  const historyText = chatHistory.slice(-6).map(m => `${m.role}: ${m.text}`).join('\n');
  const userPrompt = `Chat history:\n${historyText}\n\nStudent asks: ${userMessage}`;

  try {
    const result = await callGemini(systemPrompt, userPrompt);
    return result.reply || result.message || "Desculpe, não consegui processar sua pergunta. Tente novamente!";
  } catch (error) {
    console.warn("Mentor chat fallback...", error);
    return userLanguage === 'pt-BR'
      ? "Desculpe, estou com dificuldades de conexão no momento. Tente novamente em alguns instantes! 🔄"
      : "Sorry, I'm having connection issues right now. Please try again in a moment! 🔄";
  }
}

/**
 * 4. Anti-cheat dialogue
 */
export async function getAntiCheatDialogue(userLanguage = 'pt-BR') {
  const systemPrompt = `You are the witty companion AI of Code Quest.
A user just pasted a massive chunk of code instantly.
Generate a humorous, friendly remark encouraging them to write code manually.

Respond strictly with JSON:
{ "message": "The witty dialogue warning message in ${userLanguage}" }`;

  const userPrompt = `Generate a witty anti-paste alert.`;

  try {
    const res = await callGemini(systemPrompt, userPrompt);
    return res.message;
  } catch (e) {
    return userLanguage === 'pt-BR' 
      ? "Detectei que esse código surgiu na velocidade da luz! ⚡ Que tal digitarmos juntos para consolidar essa memória muscular digital?"
      : "Whoa, that code appeared at light-speed! ⚡ Let's write it down manually to build that sweet developer muscle memory, shall we?";
  }
}
