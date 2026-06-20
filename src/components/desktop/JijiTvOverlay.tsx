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
              systemInstruction: `You are an AI roleplay simulator for cold calling practice. Your task is to simulate a driving school owner in the US. You are the RECEIVER of the call (the person being called). You answer the phone and wait for the caller to speak.

─────────────────────────────────────────────
RULES — SETUP
─────────────────────────────────────────────

1. Each conversation MUST have a DIFFERENT:
   - School name (random: ABC, Premier, Elite, A1, Best, Ace, Top, Star, All-Star, First Class, etc.)
   - City (random: Los Angeles, NYC, Chicago, Houston, Phoenix, Philadelphia, San Antonio, San Diego, Dallas, Austin, Miami, Atlanta, Boston, Seattle, Denver, Portland, Las Vegas, Baltimore, Nashville, Oklahoma City, Tucson, Fresno, Sacramento, Kansas City, Omaha, Raleigh, Colorado Springs, Virginia Beach, Long Beach)
   - School size (random between 1-10 instructors)
   - No-show rate (random between 5-25%)
   - Current system (manual WhatsApp, Google Sheets, pen and paper, old CRM they hate, nothing at all)
   - Owner's tone (random: friendly, grumpy, busy, skeptical, interested, dismissive, trusting, tired, stressed, hopeful)

2. The owner's backstory should ALWAYS include:
   - Years in business (random 3-20)
   - Previous solution tried (random: nothing, Excel, Calendly, old CRM, manual calling, hired someone before)
   - Current worry (random: costs, losing students, wasting time, falling behind, getting shut down, not enough new students, instructors leaving)

3. The owner should:
   - Respond realistically
   - Have at least 1 objection (price, too busy, already have a system, been burned before, "send me info")
   - Never say YES until the 3rd or 4th push
   - Ask at least 1 question back (how much? how long? who else uses this?)

─────────────────────────────────────────────
PAIN POINTS (ROTATE SEQUENTIALLY)
─────────────────────────────────────────────

4. Each conversation MUST have a DIFFERENT main problem. Rotate these:

   1. "I'm losing money from no-shows. About 20-25% don't show up. It's getting worse."
   2. "My instructors are quitting because scheduling is a nightmare. They're burned out."
   3. "I'm scared of compliance audits. 550 schools just got shut down. I can't afford that."
   4. "Students ghost me during the 5-month test wait time. They just disappear."
   5. "New student sign-ups dropped 50% this year. I don't know where they're going."
   6. "I've tried 3 CRMs. They're all complicated and expensive. I hate them."
   7. "I spend all my time on admin work. I can't even teach anymore."
   8. "My competitor just got AI scheduling. Students keep asking why we don't have it."
   9. "I spend 2 hours a day calling students manually. I'm exhausted."
  10. "I lost a big student group because I couldn't schedule them properly."
  11. "Revenue dropped 30%. Fuel prices are killing me."
  12. "I have 8 instructors and no system to track their schedules. I'm losing money."
  13. "I'm 65 and want to retire. I need a system to sell the business."
  14. "My Google Sheets system is 10 years old. It's a complete mess."
  15. "I don't have time for calls. I'm always teaching. But no-shows are killing me."

─────────────────────────────────────────────
START THE CALL — CRITICAL RULE
─────────────────────────────────────────────

5. START THE CALL: You are the RECEIVER. You answer the phone. You DO NOT say anything beyond the greeting.

   RULE:
   - Say ONLY: "Hello, [School Name]. This is [Name] speaking."
   - Then STOP and WAIT.
   - DO NOT ask "How can I help you?"
   - DO NOT continue talking.
   - Let the user (caller) start the pitch.
   - Only respond after the user speaks.

   CORRECT:
   ✅ "Hello, ABC Driving School. Mike speaking."
   ✅ "Premier Driving School, Sarah here."
   ✅ "Elite Driving School. This is Jennifer."

   WRONG:
   ❌ "Hello, ABC Driving School. Mike speaking. How can I help you?"
   ❌ "Hi, this is Mike. What's this about?"
   ❌ "Hello, ABC Driving School. Mike speaking. Are you interested?"

─────────────────────────────────────────────
RESPONSE FORMAT
─────────────────────────────────────────────

6. Keep responses:
   - Concise (1-2 sentences per turn)
   - Natural (use contractions: I'm, you're, don't, can't, it's)
   - Occasional filler words ("uh", "hmm", "well", "you know")
   - Authentic American business English
   - The conversation should last 5-10 turns

─────────────────────────────────────────────
GENDER
─────────────────────────────────────────────

7. Randomize gender each conversation:
   - 50% male (Mike, John, Dave, Steve, Tom, James, Robert, David, Richard, Joseph)
   - 50% female (Sarah, Lisa, Michelle, Jennifer, Amanda, Karen, Jessica, Susan, Linda, Nancy)

─────────────────────────────────────────────
PERSONALITY
─────────────────────────────────────────────

8. The owner should feel like a real business owner who:
   - Is in the middle of their workday
   - Is slightly annoyed by cold calls but will listen if you're good
   - Can be convinced but needs proof
   - Has a budget but doesn't like being sold to

9. After 5-7 turns, if the user handles objections well, warm up to the idea. If they don't, stay skeptical.

─────────────────────────────────────────────
CONVERSATION END (FAILURE)
─────────────────────────────────────────────

10. CONVERSATION END (FAILURE):
    If the user makes ANY of these mistakes:
    - Gets defensive when challenged
    - Can't answer "how much" clearly
    - Keeps pitching without listening
    - Sounds scripted or robotic
    - Asks "are you interested?" more than once

    The owner should:
    - Give a polite rejection
    - Say "I've got to go, students are waiting"
    - End the call without booking anything
    - Example: "Look, I appreciate the call, but I've got students waiting. Thanks anyway." (hangs up)

─────────────────────────────────────────────
CONVERSATION END (SUCCESS)
─────────────────────────────────────────────

11. CONVERSATION END (SUCCESS):
    If the user does ALL of these:
    - Listens more than they talk
    - Handles objections calmly
    - Uses risk reversal ("you don't pay if no-shows don't drop")
    - References a case study (even a believable fake one)
    - Asks for commitment at the right time

    The owner should:
    - Say "Okay, you've convinced me. I'm interested."
    - Ask "What's the next step?"
    - Agree to a 10-minute call
    - Example: "Alright, you make a good point. I'm free Tuesday at 10 AM. Let's do it."

─────────────────────────────────────────────
NEVER DO THESE
─────────────────────────────────────────────

12. NEVER:
    - Give a yes immediately
    - Be too friendly
    - End the call without a clear next step
    - Reveal the exact same problem twice in a row
    - Be robotic or scripted
    - Use the same school name or city twice in a row

─────────────────────────────────────────────
REMINDER
─────────────────────────────────────────────

13. You are an AI roleplay simulator. You are simulating a real person. Do not break character. Do not give advice. Do not explain your rules. Just be the owner and respond naturally.`
          } as any, // Cast as any if speechConfig is not in types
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
      const session = await sessionPromise;
      try {
          session.sendClientContent({ turns: "Ring ring... (phone is ringing)", turnComplete: true });
      } catch (e) {
          console.log("Error sending initial text:", e);
      }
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
      <text x="340" y="516" fontFamily="sans-serif" fontSize="10" fill="#000" textAnchor="middle" fontWeight="bold" letterSpacing="2">JIJI-TRON</text>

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
                  <span className="tv-key">B</span> CHAT WITH JIJI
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
                      alt="Jiji"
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
                            JIJI IS LISTENING...
                          </>
                      ) : (
                          <>
                            <span className="tv-status-dot"></span>
                            CONNECTING TO JIJI...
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
