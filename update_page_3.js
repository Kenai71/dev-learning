const fs = require('fs');
const path = 'c:\\Users\\kenai\\Documents\\GitHub\\dev-learning\\src\\app\\page.js';

let content = fs.readFileSync(path, 'utf8');

// 1. Level up criteria 60%
content = content.replace(/evaluation\.accuracy >= 70/g, 'evaluation.accuracy >= 60');

// 2. Remove translations.back text next to ArrowLeft
content = content.replace(/<ArrowLeft className="w-4 h-4" \/>\s*\{translations\.back\}/g, '<ArrowLeft className="w-5 h-5" />');

// 3. Flame image
content = content.replace(/<Flame className="w-4 h-4 fill-current animate-pulse" \/>/g, '<img src="/flame.png" className="w-5 h-5 animate-pulse drop-shadow-[0_0_5px_rgba(245,158,11,0.8)]" alt="flame" />');

// 4. Header buttons: rounded-xl -> rounded-full, and add Globe icon to dashboard actions
const dashboardHeaderFind = `              <ThemeToggle initialTheme={state.theme} onChange={(t) => {`;
const dashboardHeaderReplace = `              <button 
                onClick={() => setShowLangMenu(!showLangMenu)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 transition-all cursor-pointer"
                title="Select Language"
              >
                <Globe className="w-5 h-5" />
              </button>
              <ThemeToggle initialTheme={state.theme} onChange={(t) => {`;
content = content.replace(dashboardHeaderFind, dashboardHeaderReplace);

// Replace rounded-xl with rounded-full on specific buttons
content = content.replace(/className={`p-2 rounded-xl transition-all cursor-pointer/g, 'className={`p-2 rounded-full transition-all cursor-pointer');
content = content.replace(/p-2\.5 rounded-xl border border-slate-200/g, 'p-2.5 rounded-full border border-slate-200');

// 5. Add custom hook for device orientation and parallax
const hookInsertFind = `export default function Home() {`;
const hookInsertReplace = `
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

export default function Home() {`;
if (!content.includes('function useParallax()')) {
  content = content.replace(hookInsertFind, hookInsertReplace);
}

// Ensure useState is available (it should be since it's used elsewhere)
// Add `const { x: px, y: py } = useParallax();` at the beginning of Home
const homeStartFind = `  const [state, setState] = useState(null);`;
const homeStartReplace = `  const { x: px, y: py } = useParallax();\n  const [state, setState] = useState(null);`;
if (!content.includes('useParallax();')) {
  content = content.replace(homeStartFind, homeStartReplace);
}

// Add the parallax styling to the draggable floating icons
content = content.replace(/<motion\.div drag dragConstraints/g, '<motion.div style={{ x: px * (Math.random() * 2 + 1), y: py * (Math.random() * 2 + 1) }} drag dragConstraints');

fs.writeFileSync(path, content, 'utf8');
console.log('page.js updated completely');
