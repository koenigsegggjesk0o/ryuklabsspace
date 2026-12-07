'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import DOMPurify from 'dompurify';
import { useJiji } from '@/contexts/JijiContext';
import { useWindowManager } from '@/contexts/WindowManager';
import { playSystemSound } from '@/hooks/useSound';
import './TerminalApp.css';

interface TerminalLine {
  type: 'input' | 'output' | 'system' | 'ascii';
  content: string;
}

const WELCOME_LINES: TerminalLine[] = [
  { type: 'system', content: 'Last login: ' + new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' on ttys002' },
  { type: 'system', content: '' },
];

// import summerAscii from './summer_ascii.json'; // Removed for lazy loading in runSummerExe

// ─── Boot sequence lines (displayed after ASCII art) ─────
const SUMMER_BOOT_LINES = [
  '> [SYSTEM]: VIBE CHECK PASSED.',
  '> [STATUS]: NEKO_THE_CAT.SYS UNLOCKED 🔓',
  '> [LOG]: "The void is awake. Don\'t touch the paws unless you\'re ready, bruh."',
];

const YUAN_BOOT_LINES = [
  '> [SYSTEM]: CUTE OVERLOAD DETECTED.',
  '> [STATUS]: YUAN.SYS INITIALIZED 🎀',
  '> [LOG]: "Hello Kitty mode engaged."',
];

const COMMANDS: Record<string, () => TerminalLine[]> = {
  help: () => [
    { type: 'output', content: '' },
    { type: 'output', content: '  Available commands:' },
    { type: 'output', content: '' },
    { type: 'output', content: '  whoami       \x1b[36m—\x1b[0m Who am I?' },
    { type: 'output', content: '  ls           \x1b[36m—\x1b[0m List projects' },
    { type: 'output', content: '  cat intro    \x1b[36m—\x1b[0m Read my introduction' },
    { type: 'output', content: '  skills       \x1b[36m—\x1b[0m View my skills' },
    { type: 'output', content: '  contact      \x1b[36m—\x1b[0m Get in touch' },
    { type: 'output', content: '  neofetch     \x1b[36m—\x1b[0m System info' },
    { type: 'output', content: '  remote       \x1b[36m—\x1b[0m Remote HP untuk presentasi PKL' },
    { type: 'output', content: '  pkl          \x1b[36m—\x1b[0m Buka presentasi PKL' },
    { type: 'output', content: '  clear        \x1b[36m—\x1b[0m Clear terminal' },
    { type: 'output', content: '  help         \x1b[36m—\x1b[0m Show this help' },
    { type: 'output', content: '  ask <query>  \x1b[36m—\x1b[0m Ask the AI mainframe' },
    { type: 'output', content: '' },
    { type: 'output', content: '  \x1b[32m▸ Secret Programs:\x1b[0m' },
    { type: 'output', content: '  matrix.exe   \x1b[36m—\x1b[0m Enter the Matrix \x1b[32m(Ctrl+C to exit)\x1b[0m' },
    { type: 'output', content: '' },
    { type: 'output', content: '' },
  ],
  whoami: () => [
    { type: 'output', content: 'creative_developer' },
  ],
  ls: () => [
    { type: 'output', content: '' },
    { type: 'output', content: '  \x1b[36mdrwxr-xr-x\x1b[0m    e-commerce-platform/' },
    { type: 'output', content: '  \x1b[36mdrwxr-xr-x\x1b[0m    ai-analytics-dashboard/' },
    { type: 'output', content: '  \x1b[36mdrwxr-xr-x\x1b[0m    creative-agency/' },
    { type: 'output', content: '  \x1b[36mdrwxr-xr-x\x1b[0m    fitness-tracker/' },
    { type: 'output', content: '  \x1b[36mdrwxr-xr-x\x1b[0m    design-system/' },
    { type: 'output', content: '  -rw-r--r--    readme.md' },
    { type: 'output', content: '' },
  ],
  'cat intro': () => [
    { type: 'output', content: '' },
    { type: 'output', content: "  Hello! I'm a 17 yo passionate developer from \x1b[31mIndonesia\x1b[0m who specializes in building" },
    { type: 'output', content: '  sophisticated, high-performance user interfaces that bridge' },
    { type: 'output', content: '  the gap between complex engineering and elegant design.' },
    { type: 'output', content: '' },
    { type: 'output', content: '  I believe that the best software feels like a natural' },
    { type: 'output', content: "  extension of the user's intent." },
    { type: 'output', content: '' },
  ],
  'cat intro.txt': () => COMMANDS['cat intro'](),
  skills: () => [
    { type: 'output', content: '' },
    { type: 'output', content: '  ┌─────────────────────┬───────────┐' },
    { type: 'output', content: '  │ Skill               │ Level     │' },
    { type: 'output', content: '  ├─────────────────────┼───────────┤' },
    { type: 'output', content: '  │ React / Next.js     │ ████████░ │' },
    { type: 'output', content: '  │ TypeScript          │ ████████░ │' },
    { type: 'output', content: '  │ CSS / Animations    │ ████████░ │' },
    { type: 'output', content: '  │ Node.js             │ ███████░░ │' },
    { type: 'output', content: '  │ Python              │ ██████░░░ │' },
    { type: 'output', content: '  │ Figma / Design      │ ████████░ │' },
    { type: 'output', content: '  └─────────────────────┴───────────┘' },
    { type: 'output', content: '' },
  ],
  contact: () => [
    { type: 'output', content: '' },
    { type: 'output', content: '  📧  auliamalikc@gmail.com' },
    { type: 'output', content: '  🐙  github.com/koenigsegggjesk0o' },
    { type: 'output', content: '  💼  linkedin.com/in/aulia-malik-503b22392' },
    { type: 'output', content: '  🐦  instagram.com/koenigseggjesk0o' },
    { type: 'output', content: '' },
  ],
  'im l': () => [
    { type: 'output', content: '' },
    { type: 'output', content: '  777' },
    { type: 'output', content: '  777' },
    { type: 'output', content: '  777' },
    { type: 'output', content: '  777' },
    { type: 'output', content: '  7777777777777' },
    { type: 'output', content: '  7777777777777' },
    { type: 'output', content: '' },
    { type: 'output', content: '  "The world is not just a place where you can be happy..." — L' },
    { type: 'output', content: '' },
  ],
  neofetch: () => [
    { type: 'ascii', content: '' },
    { type: 'output', content: '                    ██████████████          user@portfolio' },
    { type: 'output', content: '                ████              ████      ──────────────' },
    { type: 'output', content: '              ██                      ██    OS: Portfolio OS 1.0' },
    { type: 'output', content: '            ██                          ██  Host: macOS Sequoia' },
    { type: 'output', content: '          ██              ████████        ██  Kernel: Next.js 15' },
    { type: 'output', content: '          ██          ████████████████    ██  Shell: TypeScript' },
    { type: 'output', content: '          ██          ████████████████    ██  DE: Framer Motion' },
    { type: 'output', content: '          ██              ████████        ██  Theme: Glassmorphism' },
    { type: 'output', content: '            ██                          ██  Terminal: Portfolio Terminal' },
    { type: 'output', content: '              ██                      ██    CPU: Creative Brain' },
    { type: 'output', content: '                ████              ████      Memory: ∞ Ideas' },
    { type: 'output', content: '                    ██████████████' },
    { type: 'output', content: '' },
  ],
};

export default function TerminalApp() {
  const [lines, setLines] = useState<TerminalLine[]>(WELCOME_LINES);
  const [input, setInput] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isBooting, setIsBooting] = useState(false); // Lock input during summer.exe
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { unlockJiji } = useJiji();
  const { activeWindowId, openWindow } = useWindowManager();
  const isWindowFocused = activeWindowId === 'terminal';

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  // Focus input when window becomes active
  useEffect(() => {
    if (isWindowFocused) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isWindowFocused]);

  // Focus input on click
  const handleContainerClick = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  // ─── summer.exe Boot Sequence ──────────────────────────
  const runSummerExe = useCallback(async () => {
    setIsBooting(true);

    // Lazy load the heavy ASCII art from the same directory
    const summerAsciiModule = await import('./summer_ascii.json');
    const summerAscii = summerAsciiModule.default;

    const asciiLines: TerminalLine[] = summerAscii.map(line => ({
      type: 'ascii' as const,
      content: line,
    }));

    const asciiBatchSize = 10; // Process 10 lines at a time
    const asciiDelay = 120; // Slightly slower but smoother
    const bootLineDelay = 600;

    let currentDelay = 0;

    // Batch ASCII updates
    for (let i = 0; i < asciiLines.length; i += asciiBatchSize) {
      const batch = asciiLines.slice(i, i + asciiBatchSize);
      setTimeout(() => {
        // Play terminal printing tick
        playSystemSound('jiji-print');
        setLines(prev => [...prev, ...batch]);
      }, currentDelay);
      currentDelay += asciiDelay;
    }

    currentDelay += 400;

    // Phase 2: Boot status lines
    SUMMER_BOOT_LINES.forEach((text, i) => {
      setTimeout(() => {
        // Play retro diagnostic beep
        playSystemSound('jiji-beep');
        
        setLines(prev => [...prev, {
          type: 'system' as const,
          content: text,
        }]);

        if (i === SUMMER_BOOT_LINES.length - 1) {
          setTimeout(() => {
            // Play grand victory / unlock fanfare chord swell!
            playSystemSound('jiji-unlock');
            unlockJiji();
            setIsBooting(false);
            setLines(prev => [...prev, { type: 'output', content: '' }]);
          }, 400);
        }
      }, currentDelay + i * bootLineDelay);
    });
  }, [unlockJiji]);

  // ─── yuan Boot Sequence ──────────────────────────
  const runYuanExe = useCallback(async () => {
    setIsBooting(true);

    const yuanAsciiModule = await import('./yuan_ascii.json');
    const yuanAscii = yuanAsciiModule.default;

    const asciiLines: TerminalLine[] = yuanAscii.map(line => ({
      type: 'ascii' as const,
      content: line,
    }));

    const asciiBatchSize = 10;
    const asciiDelay = 120;
    const bootLineDelay = 600;

    let currentDelay = 0;

    for (let i = 0; i < asciiLines.length; i += asciiBatchSize) {
      const batch = asciiLines.slice(i, i + asciiBatchSize);
      setTimeout(() => {
        playSystemSound('jiji-print');
        setLines(prev => [...prev, ...batch]);
      }, currentDelay);
      currentDelay += asciiDelay;
    }

    currentDelay += 400;

    YUAN_BOOT_LINES.forEach((text, i) => {
      setTimeout(() => {
        playSystemSound('jiji-beep');
        
        setLines(prev => [...prev, {
          type: 'system' as const,
          content: text,
        }]);

        if (i === YUAN_BOOT_LINES.length - 1) {
          setTimeout(() => {
            playSystemSound('jiji-unlock');
            unlockJiji();
            setIsBooting(false);
            setLines(prev => [...prev, { type: 'output', content: '' }]);
          }, 400);
        }
      }, currentDelay + i * bootLineDelay);
    });
  }, []);

  // Listen for desktop icon double click
  useEffect(() => {
    const handleRunSummerExe = () => {
      if (!isBooting) {
        setLines(prev => [...prev, { type: 'input', content: 'summer.exe' }]);
        runSummerExe();
      }
    };
    window.addEventListener('run-summer-exe', handleRunSummerExe);
    return () => window.removeEventListener('run-summer-exe', handleRunSummerExe);
  }, [isBooting, runSummerExe]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (isBooting) return; // Lock input during boot sequence

    const cmd = input.trim().toLowerCase();

    // Add input line
    const inputLine: TerminalLine = {
      type: 'input',
      content: input,
    };

    if (cmd === 'clear') {
      setLines([]);
      setInput('');
      return;
    }

    if (cmd === '') {
      setLines(prev => [...prev, inputLine]);
      setInput('');
      return;
    }

    // ─── summer.exe handler ──────────────────────────────
    if (cmd === 'summer.exe' || cmd === 'summer') {
      setLines(prev => [...prev, inputLine]);
      setInput('');
      setCommandHistory(prev => [cmd, ...prev]);
      setHistoryIndex(-1);
      runSummerExe();
      return;
    }

    // ─── yuan handler ──────────────────────────────
    if (cmd === 'yuan' || cmd === 'yuan.exe') {
      setLines(prev => [...prev, inputLine]);
      setInput('');
      setCommandHistory(prev => [cmd, ...prev]);
      setHistoryIndex(-1);
      runYuanExe();
      return;
    }

    // ─── matrix.exe handler ─────────────────────────────
    if (cmd === 'matrix.exe' || cmd === 'matrix') {
      setLines(prev => [...prev, inputLine,
        { type: 'system', content: '> [MATRIX]: Initializing neural link...' },
        { type: 'system', content: '> [MATRIX]: Decrypting signal stream...' },
        { type: 'output', content: '  \x1b[32mPress Ctrl+C or ESC to disconnect.\x1b[0m' },
        { type: 'output', content: '' },
      ]);
      setInput('');
      setCommandHistory(prev => [cmd, ...prev]);
      setHistoryIndex(-1);
      // Dispatch event after a small delay for dramatic effect
      setTimeout(() => {
        window.dispatchEvent(new Event('start-matrix'));
      }, 800);
      return;
    }

    // ─── ask AI handler ──────────────────────────────────
    if (cmd.startsWith('ask ')) {
      const query = cmd.substring(4).trim();
      setLines(prev => [...prev, inputLine]);
      setInput('');
      setCommandHistory(prev => [cmd, ...prev]);
      setHistoryIndex(-1);
      
      const askAi = async () => {
        setIsBooting(true);
        setLines(prev => [...prev, { type: 'output', content: '  \x1b[36mQuerying mainframe...\x1b[0m' }]);
        
        try {
          const response = await fetch('/api/ai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              prompt: `You are an AI hacker inside a retro terminal. Answer briefly in English (max 3 sentences). User asked: ${query}`,
            }),
          });
          
          if (!response.ok) throw new Error('AI request failed');
          const data = await response.json();
          const text = data.text || '';
          const newLines = text.split('\n').map((l: string) => ({ type: 'output' as const, content: `  ${l}` }));
          
          setLines(prev => [...prev.slice(0, -1), ...newLines, { type: 'output', content: '' }]);
        } catch (err) {
          setLines(prev => [...prev.slice(0, -1), { type: 'output', content: '  \x1b[31mSystem Error: Neural link disconnected.\x1b[0m' }, { type: 'output', content: '' }]);
        } finally {
          setIsBooting(false);
          setTimeout(() => {
            if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
          }, 100);
        }
      };
      
      askAi();
      return;
    }

    if (cmd === 'remote') {
      setLines(prev => [...prev, inputLine, { type: 'output', content: '  Membuka remote PKL...' }, { type: 'output', content: '' }]);
      setInput('');
      setCommandHistory(prev => [cmd, ...prev]);
      setHistoryIndex(-1);
      openWindow('remote');
      return;
    }

    if (cmd === 'pkl') {
      setLines(prev => [...prev, inputLine, { type: 'output', content: '  Membuka presentasi PKL...' }, { type: 'output', content: '' }]);
      setInput('');
      setCommandHistory(prev => [cmd, ...prev]);
      setHistoryIndex(-1);
      openWindow('pkl');
      return;
    }

    const handler = COMMANDS[cmd];
    if (handler) {
      setLines(prev => [...prev, inputLine, ...handler()]);
    } else {
      setLines(prev => [
        ...prev,
        inputLine,
        { type: 'output', content: `  zsh: command not found: ${input.trim()}` },
        { type: 'output', content: '  Type "help" for available commands.' },
        { type: 'output', content: '' },
      ]);
    }

    setCommandHistory(prev => [cmd, ...prev]);
    setHistoryIndex(-1);
    setInput('');
  }, [input, isBooting, runSummerExe, runYuanExe, openWindow]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (isBooting) return;
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const newIdx = Math.min(historyIndex + 1, commandHistory.length - 1);
      setHistoryIndex(newIdx);
      if (commandHistory[newIdx]) setInput(commandHistory[newIdx]);
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const newIdx = Math.max(historyIndex - 1, -1);
      setHistoryIndex(newIdx);
      setInput(newIdx === -1 ? '' : commandHistory[newIdx] || '');
    }
  }, [historyIndex, commandHistory, isBooting]);

  const groupedLines = React.useMemo(() => groupTerminalLines(lines), [lines]);

  return (
    <div className="terminal" onClick={handleContainerClick}>
      {/* Tab Bar */}
      <div className="terminal-tab-bar">
        <div className="terminal-tab active">
          <span className="terminal-tab-icon">🐚</span>
          <span>zsh</span>
        </div>
      </div>

      {/* Terminal Content */}
      <div className="terminal-body" ref={scrollRef}>
        {groupedLines.map((group, i) => (
          <TerminalLineGroup key={i} group={group} />
        ))}

        {/* Current Input Line */}
        <form className="terminal-input-line" onSubmit={handleSubmit}>
          <span className="prompt">
            <span className="prompt-user">user@portfolio</span>
            <span className="prompt-sep"> ~ % </span>
          </span>
          <input
            ref={inputRef}
            type="text"
            className="terminal-input"
            style={{ 
              flex: '0 1 auto', 
              width: input.length === 0 ? '0px' : `${input.length}ch`,
              minWidth: '2px'
            }}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            spellCheck={false}
            autoComplete="off"
            disabled={isBooting}
          />
          {!isBooting && <span className="terminal-cursor" />}
          {isBooting && (
            <motion.span
              className="terminal-cursor"
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            />
          )}
        </form>
      </div>
    </div>
  );
}

/* Render colored terminal text (simple ANSI-like) */
function renderTerminalText(text: string) {
  // Replace simple color markers
  const parts = text.split(/(\x1b\[\d+m)/);
  let currentClass = '';
  return parts.map((part, i) => {
    if (part === '\x1b[36m') { currentClass = 'term-cyan'; return null; }
    if (part === '\x1b[32m') { currentClass = 'term-green'; return null; }
    if (part === '\x1b[33m') { currentClass = 'term-yellow'; return null; }
    if (part === '\x1b[31m') { currentClass = 'term-red'; return null; }
    if (part === '\x1b[0m') { currentClass = ''; return null; }
    if (part.startsWith('\x1b')) return null;
    
    if (part.includes('instagram.com/koenigseggjesk0o')) {
      const partsArr = part.split('instagram.com/koenigseggjesk0o');
      return (
        <span key={i} className={currentClass}>
          {partsArr[0]}
          <a href="https://www.instagram.com/koenigseggjesk0o/" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>
            instagram.com/koenigseggjesk0o
          </a>
          {partsArr[1]}
        </span>
      );
    }

    return <span key={i} className={currentClass}>{part}</span>;
  });
}

/**
 * Group contiguous lines of the same type together to minimize DOM nodes.
 * Especially useful for ASCII art which is very line-heavy.
 */
function groupTerminalLines(lines: TerminalLine[]): TerminalLine[] {
  if (lines.length === 0) return [];
  
  const groups: TerminalLine[] = [];
  let currentGroup: TerminalLine | null = null;
  
  for (const line of lines) {
    if (line.type === 'ascii') {
      if (currentGroup && currentGroup.type === 'ascii') {
        currentGroup.content += '\n' + line.content;
      } else {
        currentGroup = { ...line };
        groups.push(currentGroup);
      }
    } else {
      currentGroup = { ...line };
      groups.push(currentGroup);
    }
  }
  
  return groups;
}

/**
 * Memoized component for a group of terminal lines.
 * This prevents heavy re-renders of the ASCII art blocks.
 */
const TerminalLineGroup = React.memo(({ group }: { group: TerminalLine }) => {
  return (
    <div className={`terminal-group ${group.type}`}>
      {group.type === 'input' ? (
        <div className="terminal-line input">
          <span className="prompt">
            <span className="prompt-user">user@portfolio</span>
            <span className="prompt-sep"> ~ % </span>
          </span>
          <span className="prompt-cmd">{group.content}</span>
        </div>
      ) : group.type === 'ascii' ? (
        <pre className="ascii-text" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(group.content) }} />
      ) : (
        <div className={`terminal-line ${group.type}`}>
          <span className={group.type === 'system' ? 'system-text' : 'output-text'}>
            {renderTerminalText(group.content)}
          </span>
        </div>
      )}
    </div>
  );
});

TerminalLineGroup.displayName = 'TerminalLineGroup';
