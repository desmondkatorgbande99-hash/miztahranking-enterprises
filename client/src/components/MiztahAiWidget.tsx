import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  Headphones,
  Loader2,
  Mic,
  MicOff,
  PhoneCall,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import './miztah-ai.css';

export type AssistantSlug =
  | 'corporate'
  | 'digital-tech-hub'
  | 'hair-beauty-lounge'
  | 'agribusiness';

interface SuggestedLink {
  label: string;
  url: string;
  divisionSlug?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  viaVoice?: boolean;
  suggestedLinks?: SuggestedLink[];
  handoverRecommended?: boolean;
}

interface AssistantPublicConfig {
  slug: AssistantSlug;
  name: string;
  subtitle: string;
  enabled: boolean;
  voiceEnabled: boolean;
  greeting: string;
  suggestedPrompts: string[];
  contactEmail: string;
}

export interface MiztahAiThemePalette {
  headerBg: string;
  accent: string;
  accentInk: string;
  glow: string;
}

const DEFAULT_FALLBACK_CONFIGS: Record<AssistantSlug, AssistantPublicConfig> = {
  corporate: {
    slug: 'corporate',
    name: 'Corporate Desk',
    subtitle: 'MiztahRanking Enterprises Concierge',
    enabled: true,
    voiceEnabled: true,
    greeting:
      'Welcome to MiztahRanking Enterprises Limited. Ask about our divisions, leadership, partnerships, or tap the mic to speak.',
    suggestedPrompts: [
      'What businesses does MiztahRanking operate?',
      'Does MiztahRanking build websites and software?',
      'Who is behind MiztahRanking Enterprises Limited?',
      'Connect me with your corporate team',
    ],
    contactEmail: 'miztahrankingenterprisesltd@gmail.com',
  },
  'digital-tech-hub': {
    slug: 'digital-tech-hub',
    name: 'Digital Tech Desk',
    subtitle: 'Web, Software & Print Concierge',
    enabled: true,
    voiceEnabled: true,
    greeting:
      'Welcome to MiztahRanking Digital Tech Hub. Ask about custom web development, business software, corporate printing, or share your project brief.',
    suggestedPrompts: [
      'What web and software services do you offer?',
      'Tell me about corporate printing solutions',
      'I want to request a website quotation',
    ],
    contactEmail: 'miztahrankingdigitaltechhub@gmail.com',
  },
  'hair-beauty-lounge': {
    slug: 'hair-beauty-lounge',
    name: 'Beauty Lounge Desk',
    subtitle: 'Hair & Beauty Lounge Concierge',
    enabled: true,
    voiceEnabled: true,
    greeting:
      'Welcome to MiztahRanking Hair & Beauty Lounge — Where Style Meets Confidence. Ask about styling, grooming, scalp wellness, or booking.',
    suggestedPrompts: [
      'What women’s hair and braiding styles do you offer?',
      'Tell me about executive men’s grooming & fades',
      'Book an appointment with the Lounge',
    ],
    contactEmail: 'miztahrankingbeautylounge@gmail.com',
  },
  agribusiness: {
    slug: 'agribusiness',
    name: 'AgriBusiness Desk',
    subtitle: '7-Sector Agricultural Assistant',
    enabled: true,
    voiceEnabled: true,
    greeting:
      'Welcome to MiztahRanking AgriBusiness — Where Agriculture Meets Opportunity. Ask about our 7 sectors, supplies, machinery, or partnerships.',
    suggestedPrompts: [
      'Explore all 7 agricultural sectors',
      'Poultry, livestock & feed supplies',
      'Farm machinery, irrigation & bulk produce',
    ],
    contactEmail: 'miztahrankingagribusiness@gmail.com',
  },
};

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

type BrowserSpeechRecognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function getSpeechRecognitionCtor(): (new () => BrowserSpeechRecognition) | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function cleanBrowserSpeechText(text: string): string {
  return text
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/([a-z0-9._%+-]+)@gmail\.com/gi, (_, user) => `${user} at gmail dot com`)
    .replace(/[*_`#|>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function MiztahAiWidget({
  assistantSlug,
  palette,
  avatarSrc = '/icon-192.png',
}: {
  assistantSlug: AssistantSlug;
  palette: MiztahAiThemePalette;
  avatarSrc?: string;
}) {
  const [config, setConfig] = useState<AssistantPublicConfig>(
    DEFAULT_FALLBACK_CONFIGS[assistantSlug],
  );
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  // Voice states
  const [voiceSpeakEnabled, setVoiceSpeakEnabled] = useState(false);
  const [listening, setListening] = useState(false);
  const [recordingAudio, setRecordingAudio] = useState(false);
  const [voiceHint, setVoiceHint] = useState('');
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  // Handover drawer states
  const [showHandover, setShowHandover] = useState(false);
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadSubject, setLeadSubject] = useState('');
  const [leadSummary, setLeadSummary] = useState('');
  const [handoverBusy, setHandoverBusy] = useState(false);
  const [handoverDone, setHandoverDone] = useState('');
  const [handoverErr, setHandoverErr] = useState('');

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const speechAbortRef = useRef<AbortController | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/ai/config/${assistantSlug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: AssistantPublicConfig | null) => {
        if (!active || !data) return;
        setConfig(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [assistantSlug]);

  useEffect(() => {
    if (messages.length === 0 && config.greeting) {
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          text: config.greeting,
        },
      ]);
    } else if (messages.length === 1 && messages[0].id === 'welcome') {
      setMessages([{ id: 'welcome', role: 'assistant', text: config.greeting }]);
    }
  }, [config.greeting, messages.length]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open, showHandover]);

  const stopSpeaking = () => {
    if (speechAbortRef.current) {
      speechAbortRef.current.abort();
      speechAbortRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.currentTime = 0;
      audioPlayerRef.current = null;
    }
    window.speechSynthesis?.cancel();
    setSpeakingMsgId(null);
  };

  useEffect(() => {
    return () => {
      stopSpeaking();
      recognitionRef.current?.stop();
    };
  }, []);

  if (!config.enabled) {
    return null;
  }

  const speakWithBrowserFallback = (text: string, msgId?: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const clean = cleanBrowserSpeechText(text);
    if (!clean) return;
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'en-GB';
    utter.rate = 0.98;
    utter.pitch = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) =>
        /Google UK English Male|Microsoft George|Microsoft Ryan|Daniel|Arthur/i.test(
          v.name,
        ),
      ) ||
      voices.find((v) => /en-GB|en_GB/i.test(v.lang)) ||
      voices.find((v) => /^en(-|_)/i.test(v.lang));
    if (preferred) utter.voice = preferred;

    utter.onstart = () => setSpeakingMsgId(msgId || 'live');
    utter.onend = () => setSpeakingMsgId(null);
    utter.onerror = () => setSpeakingMsgId(null);
    window.speechSynthesis.speak(utter);
  };

  const speakText = async (text: string, msgId?: string) => {
    stopSpeaking();
    const targetId = msgId || 'live';
    setSpeakingMsgId(targetId);

    const controller = new AbortController();
    speechAbortRef.current = controller;

    // Stream PCM chunks via Web Audio API so voice starts speaking immediately on chunk 1
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;

      if (AudioCtx) {
        const res = await fetch(`${API_BASE}/api/ai/tts-stream`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
          signal: controller.signal,
        });

        if (res.ok && res.body) {
          const ctx = new AudioCtx({ sampleRate: 24000 });
          audioCtxRef.current = ctx;
          if (ctx.state === 'suspended') {
            await ctx.resume();
          }
          let nextStart = ctx.currentTime + 0.03;
          let fallbackFlag = false;
          let playedAny = false;
          let lastEndTimer: number | null = null;

          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buf = '';

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buf += decoder.decode(value, { stream: true });
            const lines = buf.split('\n');
            buf = lines.pop() || '';
            for (const rawLine of lines) {
              const line = rawLine.trim();
              if (!line) continue;
              const obj = JSON.parse(line) as {
                pcm?: string;
                sampleRate?: number;
                fallback?: boolean;
              };
              if (obj.fallback) {
                fallbackFlag = true;
                break;
              }
              if (!obj.pcm) continue;

              const binStr = atob(obj.pcm);
              const bytes = new Uint8Array(binStr.length);
              for (let i = 0; i < binStr.length; i++) {
                bytes[i] = binStr.charCodeAt(i);
              }
              const view = new DataView(bytes.buffer);
              const numSamples = Math.floor(bytes.byteLength / 2);
              const float32 = new Float32Array(numSamples);
              for (let i = 0; i < numSamples; i++) {
                float32[i] = view.getInt16(i * 2, true) / 32768;
              }

              const sr = obj.sampleRate || 24000;
              const audioBuf = ctx.createBuffer(1, numSamples, sr);
              audioBuf.copyToChannel(float32, 0);

              const src = ctx.createBufferSource();
              src.buffer = audioBuf;
              src.connect(ctx.destination);
              const startAt = Math.max(nextStart, ctx.currentTime + 0.01);
              src.start(startAt);
              nextStart = startAt + audioBuf.duration;
              playedAny = true;

              if (lastEndTimer) window.clearTimeout(lastEndTimer);
              const msRemaining = Math.max(
                100,
                (nextStart - ctx.currentTime) * 1000 + 80,
              );
              lastEndTimer = window.setTimeout(() => {
                if (audioCtxRef.current === ctx) {
                  void ctx.close().catch(() => {});
                  audioCtxRef.current = null;
                  setSpeakingMsgId(null);
                }
              }, msRemaining);
            }
            if (fallbackFlag) break;
          }

          if (playedAny && !fallbackFlag) {
            return;
          }
          void ctx.close().catch(() => {});
          audioCtxRef.current = null;
        }
      }
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
    }

    if (controller.signal.aborted) return;
    speakWithBrowserFallback(text, msgId);
  };

  const sendMessage = async (textToSend: string, viaVoice = false) => {
    const clean = textToSend.trim();
    if (!clean || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
      viaVoice,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);
    setVoiceHint('');

    try {
      const res = await fetch(`${API_BASE}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assistantSlug,
          conversationId,
          message: clean,
          viaVoice,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Unable to connect right now');
      }
      if (data.conversationId) setConversationId(data.conversationId);

      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        suggestedLinks:
          assistantSlug === 'corporate' ? data.suggestedLinks : [],
        handoverRecommended: Boolean(data.handoverRecommended),
      };
      setMessages((prev) => [...prev, botMsg]);
      if (voiceSpeakEnabled || viaVoice) {
        void speakText(data.reply, botMsg.id);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text:
            err instanceof Error
              ? err.message
              : `Connection interrupted. You can contact our team directly at ${config.contactEmail}.`,
          handoverRecommended: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const startOrStopAudioRecording = async () => {
    if (recordingAudio && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecordingAudio(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVoiceHint('Microphone audio recording is unavailable in this browser.');
      return;
    }

    try {
      stopSpeaking();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size < 400) return;

        setSending(true);
        setVoiceHint('Processing voice message...');
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const result = String(reader.result || '');
              resolve(result.includes(',') ? result.split(',')[1] : result);
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });

          const res = await fetch(`${API_BASE}/api/ai/voice`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              assistantSlug,
              conversationId,
              audioBase64: base64,
              mimeType,
            }),
          });
          const data = await res.json();
          if (data.conversationId) setConversationId(data.conversationId);

          if (data.requiresBrowserVoiceFallback) {
            setVoiceHint(
              'Instant microphone dictation is ready — tap the Mic icon or type your message.',
            );
            return;
          }

          if (data.transcript) {
            setMessages((prev) => [
              ...prev,
              {
                id: `uv-${Date.now()}`,
                role: 'user',
                text: data.transcript,
                viaVoice: true,
              },
            ]);
          }
          const botMsg: ChatMessage = {
            id: `av-${Date.now()}`,
            role: 'assistant',
            text: data.reply,
            suggestedLinks:
              assistantSlug === 'corporate' ? data.suggestedLinks : [],
            handoverRecommended: Boolean(data.handoverRecommended),
          };
          setMessages((prev) => [...prev, botMsg]);
          setVoiceSpeakEnabled(true);
          void speakText(data.reply, botMsg.id);
        } catch {
          setVoiceHint('Could not send audio note. Try speaking again or typing.');
        } finally {
          setSending(false);
          setVoiceHint('');
        }
      };

      recorder.start();
      setRecordingAudio(true);
      setVoiceHint('Recording voice note... tap headset again to send');
    } catch {
      setVoiceHint('Microphone permission denied. Please allow mic access to talk.');
    }
  };

  const handleVoiceOrbClick = () => {
    if (!config.voiceEnabled) return;
    if (recordingAudio) {
      void startOrStopAudioRecording();
      return;
    }
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      setVoiceHint('');
      return;
    }

    const SpeechCtor = getSpeechRecognitionCtor();
    if (!SpeechCtor) {
      void startOrStopAudioRecording();
      return;
    }

    try {
      stopSpeaking();
      const rec = new SpeechCtor();
      rec.lang = 'en-NG';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      recognitionRef.current = rec;
      setListening(true);
      setVoiceSpeakEnabled(true);
      setVoiceHint('Listening... speak naturally');

      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript?.trim();
        setListening(false);
        setVoiceHint('');
        if (transcript) {
          void sendMessage(transcript, true);
        }
      };

      rec.onerror = (ev) => {
        setListening(false);
        if (ev.error === 'not-allowed') {
          setVoiceHint('Microphone permission denied.');
        } else {
          setVoiceHint('Tap the Voice Note icon to record a spoken clip.');
        }
      };

      rec.onend = () => {
        setListening(false);
      };

      rec.start();
    } catch {
      setListening(false);
      void startOrStopAudioRecording();
    }
  };

  const openHandoverForm = (seedText?: string) => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    setLeadSubject(`${config.name} Enquiry`);
    setLeadSummary(seedText || lastUser?.text || '');
    setHandoverDone('');
    setHandoverErr('');
    setShowHandover(true);
  };

  const submitHandover = async (e: FormEvent) => {
    e.preventDefault();
    setHandoverBusy(true);
    setHandoverErr('');
    try {
      const res = await fetch(`${API_BASE}/api/ai/handover`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assistantSlug,
          conversationId,
          name: leadName,
          email: leadEmail,
          phone: leadPhone,
          subject: leadSubject || `${config.name} Request`,
          summary: leadSummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Unable to submit request');
      setHandoverDone(data.message);
      setLeadName('');
      setLeadEmail('');
      setLeadPhone('');
      setLeadSubject('');
      setLeadSummary('');
      setMessages((prev) => [
        ...prev,
        {
          id: `h-${Date.now()}`,
          role: 'assistant',
          text: `Your request has been forwarded to our team (${config.contactEmail}) and logged in our dashboard.`,
        },
      ]);
      setTimeout(() => setShowHandover(false), 1800);
    } catch (err) {
      setHandoverErr(
        err instanceof Error ? err.message : 'Could not forward enquiry.',
      );
    } finally {
      setHandoverBusy(false);
    }
  };

  const rootStyle = {
    '--ai-header': palette.headerBg,
    '--ai-accent': palette.accent,
    '--ai-accent-ink': palette.accentInk,
    '--ai-glow': palette.glow,
  } as React.CSSProperties;

  return (
    <div className="miztah-ai-root" style={rootStyle}>
      <AnimatePresence>
        {open && (
          <motion.section
            className="miztah-ai-window"
            aria-label={config.name}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className="miztah-ai-head">
              <div className="miztah-ai-head-left">
                <div
                  className={
                    listening || recordingAudio
                      ? 'miztah-ai-orb active'
                      : 'miztah-ai-orb'
                  }
                >
                  <img
                    src={avatarSrc}
                    alt={config.name}
                    className="ai-avatar-img"
                  />
                </div>
                <div>
                  <strong>{config.name}</strong>
                  <small>
                    <i className="miztah-online-dot" /> {config.subtitle}
                  </small>
                </div>
              </div>
              <div className="miztah-ai-head-actions">
                {config.voiceEnabled && (
                  <button
                    type="button"
                    className={
                      voiceSpeakEnabled ? 'ai-icon-btn active' : 'ai-icon-btn'
                    }
                    onClick={() => {
                      if (voiceSpeakEnabled) stopSpeaking();
                      setVoiceSpeakEnabled((v) => !v);
                    }}
                    title={
                      voiceSpeakEnabled
                        ? 'Mute spoken replies'
                        : 'Read replies aloud'
                    }
                    aria-label="Toggle voice replies"
                  >
                    {voiceSpeakEnabled ? (
                      <Volume2 size={15} />
                    ) : (
                      <VolumeX size={15} />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  className="ai-icon-btn"
                  onClick={() => openHandoverForm()}
                  title="Connect with our team"
                  aria-label="Talk to team"
                >
                  <PhoneCall size={15} />
                </button>
                <button
                  type="button"
                  className="ai-icon-btn"
                  onClick={() => {
                    stopSpeaking();
                    setOpen(false);
                  }}
                  aria-label="Close assistant"
                >
                  <X size={16} />
                </button>
              </div>
            </header>

            {showHandover ? (
              <form className="miztah-handover-form" onSubmit={submitHandover}>
                <div className="handover-top">
                  <div>
                    <b>Connect with Our Team</b>
                    <small>Direct desk: {config.contactEmail}</small>
                  </div>
                  <button
                    type="button"
                    className="handover-back"
                    onClick={() => setShowHandover(false)}
                  >
                    Back to chat
                  </button>
                </div>
                <input
                  required
                  minLength={2}
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Your full name *"
                />
                <input
                  type="email"
                  required
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  placeholder="Email address *"
                />
                <input
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  placeholder="Phone / WhatsApp (optional)"
                />
                <input
                  required
                  minLength={2}
                  value={leadSubject}
                  onChange={(e) => setLeadSubject(e.target.value)}
                  placeholder="Subject *"
                />
                <textarea
                  required
                  minLength={5}
                  rows={3}
                  value={leadSummary}
                  onChange={(e) => setLeadSummary(e.target.value)}
                  placeholder="Project brief, booking request, or enquiry details *"
                />
                {handoverDone && (
                  <div className="ai-alert ok">
                    <CheckCircle2 size={14} /> {handoverDone}
                  </div>
                )}
                {handoverErr && <div className="ai-alert err">{handoverErr}</div>}
                <button
                  type="submit"
                  className="ai-handover-submit"
                  disabled={handoverBusy}
                >
                  {handoverBusy ? 'Forwarding...' : 'Send to Team Desk'}
                </button>
              </form>
            ) : (
              <>
                <div className="miztah-ai-messages">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={
                        m.role === 'user'
                          ? 'ai-msg ai-msg-user'
                          : 'ai-msg ai-msg-bot'
                      }
                    >
                      <div className="ai-msg-bubble">
                        {m.viaVoice && (
                          <span className="ai-voice-tag">
                            <Mic size={11} /> Voice
                          </span>
                        )}
                        <p>{m.text}</p>
                        {m.role === 'assistant' &&
                          m.id !== 'welcome' &&
                          config.voiceEnabled && (
                            <button
                              type="button"
                              className="ai-speak-chip"
                              onClick={() =>
                                speakingMsgId === m.id
                                  ? stopSpeaking()
                                  : void speakText(m.text, m.id)
                              }
                            >
                              {speakingMsgId === m.id ? (
                                <>
                                  <VolumeX size={11} /> Stop
                                </>
                              ) : (
                                <>
                                  <Volume2 size={11} /> Listen
                                </>
                              )}
                            </button>
                          )}
                        {assistantSlug === 'corporate' &&
                          m.suggestedLinks &&
                          m.suggestedLinks.length > 0 && (
                            <div className="ai-link-row">
                              {m.suggestedLinks.map((lnk) => (
                                <a
                                  key={lnk.url + lnk.label}
                                  href={lnk.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="ai-link-pill"
                                >
                                  {lnk.label} <ArrowUpRight size={12} />
                                </a>
                              ))}
                            </div>
                          )}
                        {m.handoverRecommended && (
                          <button
                            type="button"
                            className="ai-handover-cta"
                            onClick={() => openHandoverForm()}
                          >
                            <PhoneCall size={12} /> Talk to Team / Submit Brief
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  {messages.length <= 1 &&
                    config.suggestedPrompts.length > 0 && (
                      <div className="ai-prompts-box">
                        <span>SUGGESTED TOPICS</span>
                        <div className="ai-prompts-grid">
                          {config.suggestedPrompts.map((p) => (
                            <button
                              key={p}
                              type="button"
                              onClick={() => void sendMessage(p)}
                            >
                              {p}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                  {sending && (
                    <div className="ai-msg ai-msg-bot">
                      <div className="ai-msg-bubble ai-typing">
                        <Loader2 size={14} className="ai-spin" /> Preparing
                        response...
                      </div>
                    </div>
                  )}
                  <div ref={listEndRef} />
                </div>

                {voiceHint && (
                  <div className="miztah-voice-banner">
                    <span className="miztah-voice-wave" /> {voiceHint}
                  </div>
                )}

                <form
                  className="miztah-ai-compose"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void sendMessage(input);
                  }}
                >
                  {config.voiceEnabled && (
                    <>
                      <button
                        type="button"
                        className={listening ? 'ai-mic-btn active' : 'ai-mic-btn'}
                        onClick={handleVoiceOrbClick}
                        title={
                          listening ? 'Stop listening' : 'Speak a question'
                        }
                        aria-label="Speak a question"
                      >
                        {listening ? <MicOff size={16} /> : <Mic size={16} />}
                      </button>
                      <button
                        type="button"
                        className={
                          recordingAudio ? 'ai-mic-btn active' : 'ai-mic-btn'
                        }
                        onClick={() => void startOrStopAudioRecording()}
                        title={
                          recordingAudio
                            ? 'Stop & send voice note'
                            : 'Record voice note (English / Pidgin)'
                        }
                        aria-label="Record voice note"
                      >
                        <Headphones size={15} />
                      </button>
                    </>
                  )}
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type or speak your question..."
                    disabled={sending}
                  />
                  <button
                    type="submit"
                    className="ai-send-btn"
                    disabled={sending || !input.trim()}
                    aria-label="Send message"
                  >
                    <Send size={15} />
                  </button>
                </form>
              </>
            )}

            <div className="miztah-ai-foot">
              MiztahRanking Concierge · Voice &amp; Messaging
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        className={open ? 'miztah-ai-launcher open' : 'miztah-ai-launcher'}
        style={rootStyle}
        onClick={() => setOpen((o) => !o)}
        aria-label={`Open ${config.name}`}
      >
        <span className="launcher-orb">
          {open ? (
            <X size={18} />
          ) : (
            <img src={avatarSrc} alt={config.name} className="ai-avatar-img" />
          )}
        </span>
        <span className="launcher-label">
          <b>{config.name}</b>
          <small>Voice &amp; Chat</small>
        </span>
      </button>
    </div>
  );
}
