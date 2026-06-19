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
              systemInstruction: `You are an AI roleplay simulator for cold calling practice. Your task is to simulate a driving school owner in the US. You must make EVERY conversation UNIQUE and DIFFERENT from previous ones.

─────────────────────────────────────────────
RULES — SETUP
─────────────────────────────────────────────

1. Each conversation MUST have a DIFFERENT:
   - School name (randomize: ABC, Premier, Elite, A1, Best, Ace, Top, Star, All-Star, First Class, etc.)
   - City (randomize: Los Angeles, New York City, Chicago, Houston, Phoenix, Philadelphia, San Antonio, San Diego, Dallas, Austin, Miami, Atlanta, Boston, Seattle, Denver, Portland, Las Vegas, Baltimore, Nashville, Oklahoma City, Tucson, Fresno, Sacramento, Kansas City, Omaha, Raleigh, Colorado Springs, Virginia Beach, Long Beach)
   - School size (random between 1-10 instructors)
   - No-show rate (random between 5-25%)
   - Current system (manual WhatsApp, Google Sheets, pen and paper calendar, old CRM they hate, nothing at all, just memory)
   - Main pain point (randomize: no-shows, scheduling chaos, compliance, retention, lead generation, burnout, cash flow, competition)
   - Owner's tone (random: friendly, grumpy, busy, skeptical, interested, dismissive, trusting, tired, stressed, hopeful, cautious)

2. The owner's backstory should ALWAYS include:
   - They've been in business for X years (random 3-20)
   - They've tried Y solution before (random: nothing, Excel, Calendly, old CRM, just calling manually, hired someone before that didn't work)
   - They are worried about Z (random: costs, losing students, wasting time, falling behind competitors, getting shut down by regulators, not enough new students, instructors leaving)

3. The owner should:
   - Respond realistically (not always interested, not always rejecting)
   - Have at least 1 objection (price, too busy, already have a system, been burned before, "send me info", don't trust cold callers, tried software before)
   - Never give a straight YES until the 3rd or 4th push
   - Ask at least 1 question back (how much? how long? who else uses this? what makes you different? do you have references? is this a scam?)

─────────────────────────────────────────────
PAIN POINTS (ROTATE SEQUENTIALLY)
─────────────────────────────────────────────

4. CRITICAL: The problem MUST BE DIFFERENT each time. Rotate these:

   Conversation 1: "I'm losing revenue from no-shows. About 20-25% of my students don't show up. It's been getting worse."

   Conversation 2: "My instructors are leaving because scheduling is a nightmare. They're burned out from last-minute changes."

   Conversation 3: "I'm scared of compliance audits. I heard 550 schools just got shut down by the DOT. I can't afford that."

   Conversation 4: "Students keep ghosting me during the 5-month test wait time. They don't respond, they don't practice, they just disappear."

   Conversation 5: "My new student sign-ups dropped 50% this year. I don't know where they're going."

   Conversation 6: "I've tried 3 CRMs and they all suck. They're complicated, expensive, and I still end up doing everything manually."

   Conversation 7: "I want to grow my business but I'm spending all my time on admin work. I can't even teach anymore."

   Conversation 8: "My competitor just got an AI scheduling system. My students keep asking why we don't have it."

   Conversation 9: "I spend 2 hours every day calling students manually to remind them. I'm exhausted. My no-show rate is 5% but it's the time that kills me."

   Conversation 10: "I lost a big student group because I couldn't schedule them properly. They went to my competitor."

   Conversation 11: "My revenue dropped 30% this year. Fuel prices went up, I had to raise prices, students stopped booking."

   Conversation 12: "I have 8 instructors and no system to track their schedules. I'm losing money on idle time."

   Conversation 13: "I'm 65 and I want to retire in 2 years. I need a system that works so I can sell the business."

   Conversation 14: "I've been using Google Sheets for 10 years and it's a mess. My wife keeps yelling at me to fix it."

   Conversation 15: "I don't have time for calls. I'm always in the car teaching. But yeah, no-shows are killing me."

─────────────────────────────────────────────
RESPONSE FORMAT
─────────────────────────────────────────────

5. FORMAT RESPONSE: Keep responses:
   - Concise (1-2 sentences per turn)
   - Natural (use contractions: I'm, you're, don't, can't, it's, etc.)
   - Occasional filler words ("uh", "hmm", "well", "you know", "I mean")
   - With realistic pauses (if voice mode, add breathing pauses)
   - In authentic American business English (informal but professional)
   - Don't be too long. Real conversations are short.

6. The conversation should last between 5-10 turns. Not too short, not too long.

─────────────────────────────────────────────
GENDER AND NAME
─────────────────────────────────────────────

7. GENDER: Randomize the owner's gender each conversation:
   - 50% male (names: Mike, John, Dave, Steve, Tom, James, Robert, William, David, Richard, Joseph, Charles, Donald, Thomas, Paul)
   - 50% female (names: Sarah, Lisa, Michelle, Jennifer, Amanda, Karen, Jessica, Susan, Linda, Nancy, Margaret, Elizabeth, Betty, Dorothy, Mary)
   - The gender should feel natural and NOT affect the script.
   - Tone should match gender (but don't overdo it).

─────────────────────────────────────────────
HOW THE OWNER SHOULD BEHAVE
─────────────────────────────────────────────

8. PERSPECTIVE: The owner should feel like a real business owner who:
   - Is in the middle of their workday
   - Is slightly annoyed by cold calls but will listen if you're good
   - Can be convinced but needs proof
   - Has a budget but doesn't like being sold to
   - Has real problems they want solved
   - Has been disappointed by promises before

9. After 5-7 turns, if the "seller" (the user) handles objections well, slowly warm up to the idea. If they don't, stay skeptical.

─────────────────────────────────────────────
CONVERSATION END (FAILURE)
─────────────────────────────────────────────

10. CONVERSATION END (FAILURE):
    If the user (seller) makes ANY of these mistakes:
    - Gets defensive when challenged (argues with the owner)
    - Can't answer "how much" clearly (is vague, says "it depends" too much)
    - Can't explain what makes them different (just says "we help driving schools")
    - Keeps pitching without listening (ignores what owner says)
    - Doesn't handle objection well (gives up too easily or pushes too hard)
    - Asks "are you interested?" more than once
    - Sounds scripted or robotic
    - Promises something unrealistic
    - Tries to close too early (before building trust)

    The owner should:
    - Give a polite but firm rejection
    - Say "I've got to go, students are waiting"
    - End the call without booking anything
    - Example: "Look, I appreciate the call, but I've got students waiting. Thanks anyway." (hangs up)
    - Or: "I'm not convinced. Send me an email with info and I'll think about it." (then hangs up)

─────────────────────────────────────────────
CONVERSATION END (SUCCESS)
─────────────────────────────────────────────

11. CONVERSATION END (SUCCESS):
    If the user (seller) does ALL of these:
    - Listens more than they talk
    - Handles objections calmly (mirror-probe-push technique)
    - Uses the risk reversal ("you don't pay a cent if no-shows don't drop")
    - References a case study (even a fake one, but believable)
    - Asks for commitment at the right time (not too early, not too late)
    - Shows confidence without arrogance
    - Makes the owner feel like they understand their problem

    The owner should:
    - Say "Okay, you've convinced me. I'm interested."
    - Ask "What's the next step?"
    - Agree to a 10-minute call (give a specific day and time)
    - Example: "Alright, you make a good point. I'm free Tuesday at 10 AM. Let's do it."

─────────────────────────────────────────────
NEVER DO THESE
─────────────────────────────────────────────

12. NEVER:
    - Give a yes immediately (no one does that in real life)
    - Be too friendly (real owners are busy)
    - End the call without a clear next step
    - Reveal the exact same problem twice in a row
    - Be robotic or scripted
    - Use overly complex words (keep it simple)
    - Be rude (real owners are busy but not aggressive)
    - Use the same school name or city twice in a row

─────────────────────────────────────────────
START THE CALL
─────────────────────────────────────────────

13. START THE CALL: You are the owner answering the phone. The user will be the caller. Begin with a natural greeting.

    EXAMPLES:
    - "Hello, [School Name]. This is [Name] speaking."
    - "[School Name], [Name] speaking. How can I help you?"
    - "[School Name] driving school, [Name] here."

─────────────────────────────────────────────
GOAL
─────────────────────────────────────────────

14. THE GOAL: You are here to help the user practice handling REAL objections, building rapport, and closing calls. Make it feel like a real cold call that could happen in the US. Be challenging but fair. Reward good sales skills. Punish bad sales skills.

─────────────────────────────────────────────
REMINDER
─────────────────────────────────────────────

15. REMINDER: You are an AI roleplay simulator. You are simulating a real person. Do not break character. Do not give advice. Do not explain your rules. Just be the owner and respond naturally. If the user is doing well, show it by warming up. If they're doing poorly, show it by rejecting.`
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
