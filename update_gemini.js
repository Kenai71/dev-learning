const fs = require('fs');
const path = 'c:\\Users\\kenai\\Documents\\GitHub\\dev-learning\\src\\services\\gemini.js';

let content = fs.readFileSync(path, 'utf8');

// 1. Update passing accuracy threshold to 60%
content = content.replace(/"passed" should be true only if accuracy >= 70/g, '"passed" should be true only if accuracy >= 60');

// 2. Ensure level-up gateway questions are different
// The prompt already has "Every question must be DIFFERENT from any previous generation. Use the seed..."
// Let's make the prompt even more explicit for gateway
content = content.replace(/Type: \$\{nodeType\}/g, `Type: \${nodeType}\n\${nodeType === 'gateway' ? 'CRITICAL: This is a Level Up Gateway test. Questions MUST be highly challenging and uniquely generated. Do NOT use standard questions.' : ''}`);

fs.writeFileSync(path, content, 'utf8');
console.log('gemini.js updated');
