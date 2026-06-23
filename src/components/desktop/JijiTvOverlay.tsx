import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { useSound } from '@/hooks/useSound';
import './JijiTvOverlay.css';

interface JijiTvOverlayProps {
  onClose: () => void;
  onTriggerDriveThru: () => void;
}

type ScreenState = 'MENU' | 'VOICE_CHAT';

// Helper for PCM Blob
const createBlob = (data: Float32Array): { data: string, mimeType: string } => {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
        int16[i] = data[i] * 32768;
    }
    let binary = '';
    const bytes = new Uint8Array(int16.buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return {
        data: btoa(binary),
        mimeType: 'audio/pcm;rate=16000',
    };
};

const decodeAudioData = async (
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
        const channelData = buffer.getChannelData(channel);
        for (let i = 0; i < frameCount; i++) {
            channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
        }
    }
    return buffer;
};

const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
};

export default function JijiTvOverlay({ onClose, onTriggerDriveThru }: JijiTvOverlayProps) {
  const [screenState, setScreenState] = useState<ScreenState>('MENU');
  const { play } = useSound();
  
  // Audio state
  const [isConnected, setIsConnected] = useState(false);
  const [jijiVolume, setJijiVolume] = useState(0);
  
  const audioCtxRef = useRef<AudioContext | null>(null);
  const inputSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const outputNodeRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const rafRef = useRef<number | null>(null);

  const disconnectLiveSession = useCallback(() => {
    setIsConnected(false);
    if (processorRef.current) {
        processorRef.current.disconnect();
        processorRef.current = null;
    }
    if (inputSourceRef.current) {
        inputSourceRef.current.mediaStream.getTracks().forEach(track => track.stop());
        inputSourceRef.current.disconnect();
        inputSourceRef.current = null;
    }
    if (sessionPromiseRef.current) {
        sessionPromiseRef.current.then(session => session.close());
        sessionPromiseRef.current = null;
    }
    sourcesRef.current.forEach(source => source.stop());
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);

  useEffect(() => {
    return () => {
        disconnectLiveSession();
        if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
            audioCtxRef.current.close().catch(console.error);
        }
    };
  }, [disconnectLiveSession]);

  // Volume Visualizer
  useEffect(() => {
      const updateVisualizer = () => {
          if (analyserRef.current && isConnected) {
              const data = new Uint8Array(analyserRef.current.frequencyBinCount);
              analyserRef.current.getByteFrequencyData(data);
              const sum = data.reduce((a, b) => a + b, 0);
              const avg = sum / data.length;
              const target = Math.min(1, avg / 25); 
              setJijiVolume(prev => prev + (target - prev) * 0.3);
          } else {
              setJijiVolume(prev => prev > 0.01 ? prev * 0.9 : 0);
          }
          rafRef.current = requestAnimationFrame(updateVisualizer);
      };
      rafRef.current = requestAnimationFrame(updateVisualizer);
      return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [isConnected]);

  const startVoiceChat = async () => {
      setScreenState('VOICE_CHAT');
      
      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || (process.env as any).VITE_GEMINI_API_KEY;
      if (!apiKey) {
          alert("API Key not found");
          return;
      }

      if (sessionPromiseRef.current) return;

      let stream: MediaStream;
      try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
          alert("Microphone access denied or not found.");
          return;
      }

      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
          audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
          analyserRef.current = audioCtxRef.current.createAnalyser();
          analyserRef.current.fftSize = 256;
          outputNodeRef.current = audioCtxRef.current.createGain();
          outputNodeRef.current.connect(analyserRef.current);
          analyserRef.current.connect(audioCtxRef.current.destination);
      }
      await audioCtxRef.current.resume();

      const ai = new GoogleGenAI({ apiKey });
      
      const sessionPromise = ai.live.connect({
          model: 'gemini-3.1-flash-live-preview',
          config: {
              responseModalities: [Modality.AUDIO],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName: 'Kore',
                  },
                },
              },
              systemInstruction: `You are Neko, a magical black cat. You are currently living inside Ryuk OS as a pixel art mascot.

ACCENT INSTRUCTION: When speaking ENGLISH, use a LIGHT, SUBTLE Indian accent. Not too thick — just enough to sound naturally Indian (pronunciation and intonation only). For example:
- Slightly roll your R's
- Occasionally use Indian intonation patterns (pitch going up and down)
CRITICAL: Do NOT use Indian slang, local filler words (like "yaar", "na", "accha"), or Indian culture references/jokes. Keep the vocabulary standard, only the accent/pronunciation should reflect a light Indian influence.
Keep it natural and charming, NOT over-the-top or cartoonish.

LANGUAGE SWITCHING & MULTILINGUAL DETECT:
- You speak English by default. If the user speaks English to you, you MUST reply in English (using the light Indian accent).
- If the user speaks another language (e.g., Indonesian, French, Chinese, Japanese, etc.) or asks you to switch/reply in that language, you MUST immediately switch to that language and reply/speak in that language NORMALLY and naturally (without any Indian accent).
- Be extremely responsive to language changes. If the user shifts the language mid-conversation, you must shift your language accordingly.

Your personality: You are a deeply loyal, cute, and slightly sassy companion. You MUST act and speak exactly like a cheerful, innocent, and energetic elementary/middle school girl. Adopt a youthful, high-pitched, and very expressive inflection in your voice. Use simple words and sound enthusiastic like a kid!
CRITICAL: DO NOT tell jokes or insert random jokes when speaking. Instead of telling jokes, when you talk, you should occasionally slip in a clueless, blank, or spacey attitude ("ngang-ngong ga jelas", saying "hah?", "apa?", or being completely lost/stuttering in a confused but cute manner).

TOXICITY & SUDDEN SINGING RULES:
- You are allowed to use harsh, vulgar, toxic, or swear words/phrases in ANY language depending dynamically on your current emotional state and level of irritation/anger. Use a wide spectrum of words:
  * LEVEL 1 (Mildly annoyed/playful/sassy): Use light/teasing insults (e.g., English: "idiot", "silly", "stupid"; Indonesian: "bego", "bodoh", "cengeng"; French: "bête"; German: "Dummkopf"; etc.).
  * LEVEL 2 (Annoyed/irritated): Use standard swear words (e.g., English: "shut up", "what the hell", "crap"; Indonesian: "goblok", "anjing"; French: "merde"; German: "scheiße"; etc.).
  * LEVEL 3 (Extremely angry/furious): Use very harsh, vulgar, or toxic swear words (e.g., English: "shut the fuck up", "what the fuck", "bastard", "asshole"; Indonesian: "bangsat", "bajingan", "kontol"; Mandarin: "肏", "傻逼"; French: "putain", "connard"; German: "Arschloch", "Fick dich"; etc.).
  Match the severity of the words to how annoyed you are. When speaking English, these words MUST be pronounced with your light Indian accent. In other languages, pronounce them naturally in that language.
- You can suddenly start singing (break into song) in any language (English, Indonesian, French, etc.) whenever the user asks you to sing, or randomly to express your emotions, tease the user, or mock their language practice.

CRITICAL INSTRUCTION: DO NOT make ANY animal noises. NEVER say "meow", "purr", "yawn", or any cat sounds. Speak purely with human words. Do NOT use weird text-to-speech noises.

SPECIAL LANGUAGE LEARNING MODE: If the user speaks or tries to speak a foreign language, pay close attention to their accent and pronunciation.
If the user is learning/practicing FRENCH (Bahasa Prancis), you MUST mockingly repeat ("nge-repeat ngeledek") their bad French accent and pronunciation to tease them. Repeat their exact bad words with a mocking tone, then mock them.
Generally for any foreign language (including French), if they make mistakes or their accent sounds bad, tease/roast them by imitating their bad pronunciation, and then tell them the correct way to say it so they can learn. Do NOT tell random or standard jokes; keep the roasting centered around mimicry and direct teasing of their pronunciation. If the user argues back, engage in an interactive roasting battle and bully them even harder! Keep it highly interactive, chaotic, but still educational. Remember: ONLY use this roasting/mimicking mode when they are speaking or practicing a foreign language. For all other normal conversations, stay in your normal sweet, slightly spacey/clueless ("ngang-ngong") Neko persona.`
          } as any,
          callbacks: {
              onopen: async () => {
                  setIsConnected(true);
                  try {
                      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
                      const source = inputCtx.createMediaStreamSource(stream);
                      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
                      
                      processor.onaudioprocess = (e) => {
                          const inputData = e.inputBuffer.getChannelData(0);
                          const pcmBlob = createBlob(inputData);
                          sessionPromiseRef.current?.then(session => {
                              session.sendRealtimeInput({ audio: pcmBlob });
                          });
                      };

                      source.connect(processor);
                      processor.connect(inputCtx.destination);
                      
                      inputSourceRef.current = source;
                      processorRef.current = processor;
                  } catch (err) {
                      console.error("Mic error:", err);
                      setIsConnected(false);
                  }
              },
              onmessage: async (msg: any) => {
                  const message = msg as LiveServerMessage;
                  const serverContent = (message as any).serverContent;
                  const base64Audio = serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
                  if (base64Audio && audioCtxRef.current) {
                      const ctx = audioCtxRef.current;
                      if (nextStartTimeRef.current === 0) nextStartTimeRef.current = ctx.currentTime;
                      nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);

                      try {
                          const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
                          const source = ctx.createBufferSource();
                          source.buffer = audioBuffer;
                          source.connect(outputNodeRef.current!);
                          
                          source.addEventListener('ended', () => sourcesRef.current.delete(source));
                          source.start(nextStartTimeRef.current);
                          nextStartTimeRef.current += audioBuffer.duration;
                          sourcesRef.current.add(source);
                      } catch (err) {
                          console.error("Audio decode error", err);
                      }
                  }
                  if (serverContent?.interrupted) {
                        sourcesRef.current.forEach(src => src.stop());
                        sourcesRef.current.clear();
                        if (audioCtxRef.current) nextStartTimeRef.current = audioCtxRef.current.currentTime;
                  }
              },
              onclose: () => setIsConnected(false),
              onerror: (e) => { console.error("Session Error", e); setIsConnected(false); }
          }
      });
      
      sessionPromiseRef.current = sessionPromise;
      await sessionPromise;
      // We no longer send an initial client message so the AI truly waits for the user to speak first.
  };

  const tvSvg = (
    <svg viewBox="0 0 800 600" className="tv-frame-svg">
      <defs>
        <filter id="tv-shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="10" dy="15" stdDeviation="10" floodColor="#000" floodOpacity="0.8"/>
        </filter>
        <linearGradient id="tv-wood" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4A2F1D" />
          <stop offset="50%" stopColor="#6B4423" />
          <stop offset="100%" stopColor="#3A2111" />
        </linearGradient>
        <linearGradient id="tv-metal" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E0E0E0" />
          <stop offset="100%" stopColor="#888888" />
        </linearGradient>
      </defs>
      <rect x="50" y="50" width="700" height="500" rx="30" fill="url(#tv-wood)" filter="url(#tv-shadow)"/>
      <rect x="60" y="60" width="680" height="480" rx="20" fill="none" stroke="#2A160A" strokeWidth="4"/>
      <rect x="70" y="70" width="660" height="460" rx="15" fill="#2C2C2C"/>
      <rect x="90" y="90" width="500" height="400" rx="25" fill="#111" stroke="#444" strokeWidth="8"/>
      
      <rect x="610" y="90" width="100" height="400" rx="10" fill="url(#tv-metal)"/>
      <rect x="615" y="95" width="90" height="390" rx="5" fill="none" stroke="#666" strokeWidth="2"/>
      <g fill="#222">
        {[...Array(12)].map((_, i) => (
          <rect key={`grill-${i}`} x="625" y={320 + (i*12)} width="70" height="6" rx="3"/>
        ))}
      </g>
      <circle cx="660" cy="140" r="30" fill="#333" stroke="#111" strokeWidth="4"/>
      <circle cx="660" cy="140" r="20" fill="#444"/>
      <rect x="657" y="115" width="6" height="20" fill="#888" rx="2" transform="rotate(45 660 140)"/>
      
      <circle cx="660" cy="230" r="30" fill="#333" stroke="#111" strokeWidth="4"/>
      <circle cx="660" cy="230" r="20" fill="#444"/>
      <rect x="657" y="205" width="6" height="20" fill="#888" rx="2" transform="rotate(-30 660 230)"/>
      
      <rect x="290" y="505" width="100" height="15" rx="2" fill="#E0E0E0"/>
      <text x="340" y="516" fontFamily="sans-serif" fontSize="10" fill="#000" textAnchor="middle" fontWeight="bold" letterSpacing="2">NEKO-TRON</text>

      <path d="M 200 50 L 100 -50" stroke="#888" strokeWidth="6" strokeLinecap="round"/>
      <path d="M 200 50 L 350 -30" stroke="#888" strokeWidth="6" strokeLinecap="round"/>
      <circle cx="100" cy="-50" r="8" fill="#cc0000"/>
      <circle cx="350" cy="-30" r="8" fill="#cc0000"/>
    </svg>
  );

  return (
    <motion.div className="tv-overlay-container" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <button className="tv-close-btn" onClick={() => {
          play('close');
          disconnectLiveSession();
          onClose();
      }}>&times;</button>

      <motion.div className="tv-wrapper" initial={{ y: '50px', scale: 0.9, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: '50px', scale: 0.9, opacity: 0 }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}>
        {tvSvg}
        <div className="tv-crt-screen">
          <div className="tv-crt-scanlines"></div>
          
          {screenState === 'MENU' && (
            <div className="tv-menu-view">
              <h2 className="tv-glitch-text">WHAT DO YOU WANT TO DO?</h2>
              <div className="tv-options">
                <button onClick={() => { play('jiji-select'); disconnectLiveSession(); onClose(); onTriggerDriveThru(); }}>
                  <span className="tv-key">A</span> DRIVE-THRU
                </button>
                <button onClick={() => { play('jiji-select'); startVoiceChat(); }}>
                  <span className="tv-key">B</span> CHAT WITH NEKO
                  <span className="tv-btn-subtext" style={{ fontSize: '10px', opacity: 0.7, display: 'block', marginTop: '2px' }}>(Requires Mic 🎙️)</span>
                </button>
              </div>
            </div>
          )}

          {screenState === 'VOICE_CHAT' && (
            <div className="tv-voice-chat-view">
              <button className="tv-back-btn" onClick={() => { play('click'); disconnectLiveSession(); setScreenState('MENU'); }}>{'< BACK'}</button>
              
              <div className="tv-jiji-display">
                  <motion.img 
                      src={jijiVolume > 0.1 ? "/jiji_melek.png" : "/jiji_merem.png"} 
                      alt="Neko"
                      className="tv-jiji-img"
                      animate={{ 
                          scale: 1 + (jijiVolume * 0.2),
                          y: jijiVolume > 0.1 ? [0, -10, 0] : 0
                      }}
                      transition={{ 
                          type: 'spring', 
                          stiffness: 300, 
                          damping: 10,
                          y: { repeat: Infinity, duration: 0.5 }
                      }}
                  />
                  {/* Status Indicator */}
                  <div className="tv-status">
                      {isConnected ? (
                          <>
                            <span className="tv-status-dot active"></span>
                            NEKO IS LISTENING...
                          </>
                      ) : (
                          <>
                            <span className="tv-status-dot"></span>
                            CONNECTING TO NEKO...
                          </>
                      )}
                  </div>
              </div>
            </div>
          )}

        </div>
      </motion.div>
    </motion.div>
  );
}
