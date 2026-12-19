import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Send, Square, Volume2, VolumeX, X } from 'lucide-react';
import { formatNum, getCanonicalGreedyStack } from '../game/engine';
import type { TeaserLang } from '../game/introVideoExporter';

interface AssistantContext {
  sums: [number, number, number];
  optimalSum: number;
  levelTitle: string;
  screen: 'TITLE' | 'LEVELS' | 'PLAYING' | 'ASSESSMENT' | 'MOCKS' | 'BLUEPRINT' | 'IDE';
}

interface VoiceAssistantWidgetProps {
  context: AssistantContext;
  onStartPlay: () => void;
  onOpenLab: () => void;
  onOpenAssessment: () => void;
  onOpenTeaser: () => void;
}

interface ChatMessage {
  id: number;
  role: 'assistant' | 'user';
  text: string;
  action?: { label: string; handler: 'play' | 'lab' | 'assessment' | 'teaser' };
}

function pickBestVoice(lang: TeaserLang): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  if (lang === 'hi') {
    return (
      voices.find((v) => v.lang.toLowerCase().startsWith('hi-in')) ??
      voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ??
      null
    );
  }
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ??
    voices.find((v) => v.lang.toLowerCase() === 'en-us') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ??
    null
  );
}

function buildReply(
  queryRaw: string,
  lang: TeaserLang,
  ctx: AssistantContext
): { text: string; action?: ChatMessage['action'] } {
  const q = queryRaw.toLowerCase().trim();
  const leader = getCanonicalGreedyStack(ctx.sums);
  const stackNameEn = `Stack ${leader + 1}`;
  const stackNameHi = `स्टैक ${leader + 1}`;

  // Hint / next move
  if (/hint|which stack|next move|pop|move|क्या हटाऊँ|कौन सा|स्टैक|हिंट/.test(q)) {
    if (ctx.screen === 'PLAYING') {
      const equal = ctx.sums[0] === ctx.sums[1] && ctx.sums[1] === ctx.sums[2];
      if (equal) {
        return {
          text:
            lang === 'hi'
              ? `तीनों स्टैक अभी ${formatNum(ctx.sums[0])} पर बराबर हैं! यही आपका संतुलन है।`
              : `All three stacks are already equal at ${formatNum(ctx.sums[0])}!`,
        };
      }
      return {
        text:
          lang === 'hi'
            ? `अभी ${ctx.levelTitle} में योग ${formatNum(ctx.sums[0])}, ${formatNum(ctx.sums[1])}, और ${formatNum(ctx.sums[2])} हैं। ग्रीडी नियम से ${stackNameHi} (${formatNum(ctx.sums[leader])}) के ऊपर वाला बॉक्स हटाएँ।`
            : `In ${ctx.levelTitle}, current sums are ${formatNum(ctx.sums[0])}, ${formatNum(ctx.sums[1])}, and ${formatNum(ctx.sums[2])}. By the greedy rule, pop from ${stackNameEn} (${formatNum(ctx.sums[leader])}) now.`,
      };
    }
    return {
      text:
        lang === 'hi'
          ? 'हमेशा उस स्टैक से ऊपर का बॉक्स हटाएँ जिसका कुल योग सबसे ज़्यादा हो। गेम शुरू करके लाइव हिंट पाएँ।'
          : 'Always remove the top box from the stack with the largest total sum. Open Campaign for live move-by-move hints.',
      action: { label: lang === 'hi' ? 'गेम शुरू करें' : 'Play Campaign', handler: 'play' },
    };
  }

  // Sample 0
  if (/sample 0|sample zero|सैंपल 0|सैंपल जीरो/.test(q)) {
    return {
      text:
        lang === 'hi'
          ? 'सैंपल 0 के शुरुआती योग 8, 9, और 7 हैं। स्टैक 2 से 4, स्टैक 1 से 3, और स्टैक 3 से 1 और 1 हटाने पर तीनों का अधिकतम समान योग 5 आता है।'
          : 'Sample 0 starts with sums 8, 9, and 7. Pop 4 from Stack 2, 3 from Stack 1, and 1 then 1 from Stack 3 so all three lock at maximum equal sum 5.',
      action: { label: lang === 'hi' ? 'लैब में देखें' : 'Trace in Lab', handler: 'lab' },
    };
  }

  // Sample 1
  if (/sample 1|sample one|zero|सैंपल 1|शून्य|ज़ीरो/.test(q)) {
    return {
      text:
        lang === 'hi'
          ? 'सैंपल 1 के योग 13, 9, और 3 हैं। स्टैक 1 से 3 और 10 हटाने पर वह खाली हो जाता है, इसलिए कोई सकारात्मक समान योग नहीं मिलता और उत्तर 0 आता है।'
          : 'Sample 1 starts with sums 13, 9, and 3. After popping 3 and 10 from Stack 1, it empties before sums align, so the exact output is 0.',
      action: { label: lang === 'hi' ? 'लैब में देखें' : 'Trace in Lab', handler: 'lab' },
    };
  }

  // Complexity
  if (/complexity|time|space|big o|टाइम|स्पेस|कॉम्प्लेक्सिटी/.test(q)) {
    return {
      text:
        lang === 'hi'
          ? 'समय जटिलता O(n1 + n2 + n3) है क्योंकि हर बॉक्स ज़्यादा से ज़्यादा एक बार हटता है, और अतिरिक्त स्पेस केवल O(1) है।'
          : 'Time complexity is O(n1 + n2 + n3) because each pointer i, j, k moves forward at most once, and auxiliary space is O(1).',
    };
  }

  // Java code
  if (/java|long|scanner|buffered|code|जावा|कोड/.test(q)) {
    return {
      text:
        lang === 'hi'
          ? 'जावा कोड में BufferedInputStream तेज़ इनपुट के लिए है और long योग ओवरफ्लो से बचने के लिए। Algorithm Lab में हर लाइन लाइव हाइलाइट होती है।'
          : 'Solution.java uses BufferedInputStream for fast input reading and long sums to safely prevent overflow. Open Algorithm Lab to step through every highlighted line.',
      action: { label: lang === 'hi' ? 'Algorithm Lab खोलें' : 'Open Lab', handler: 'lab' },
    };
  }

  // Certificate / Badge / Assessment
  if (/cert|badge|mcq|test|assessment|exam|सर्टिफिकेट|बैज|टेस्ट|परीक्षा/.test(q)) {
    return {
      text:
        lang === 'hi'
          ? '25-MCQ टेस्ट में अपना नाम डालें। 60% या ज़्यादा स्कोर करने पर आपको तारीख-समय और Powered By Kapil के साथ PNG सर्टिफिकेट और बैज मिलता है।'
          : 'Open the 25-MCQ Assessment, enter your full name, and score 60% or higher to earn tiered badges and download your PNG certificate stamped with real date and time.',
      action: { label: lang === 'hi' ? '25-MCQ टेस्ट खोलें' : 'Open Assessment', handler: 'assessment' },
    };
  }

  // Intro video download
  if (/video|intro|teaser|download|वीडियो|इंट्रो|डाउनलोड/.test(q)) {
    return {
      text:
        lang === 'hi'
          ? '1:24 (84-सेकंड) इंट्रो खोलकर आप अंग्रेज़ी, हिन्दी या EN + हिन्दी दोनों में पूरी आवाज़ सुन सकते हैं और ऑडियो साउंडट्रैक के साथ वीडियो डाउनलोड कर सकते हैं।'
          : 'Open the 1:24 (84-second) Intro modal to hear complete English and Hindi narration for every scene and download the video with soundtrack and chimes.',
      action: { label: lang === 'hi' ? '1:24 इंट्रो खोलें' : 'Open 1:24 Intro', handler: 'teaser' },
    };
  }

  // Who made / Kapil branding
  if (/kapil|who made|creator|owner|author|कपिल|किसने बनाया/.test(q)) {
    return {
      text:
        lang === 'hi'
          ? 'यह इक्विलिब्रियम गेम, 25-MCQ मूल्यांकन, और वॉयस असिस्टेंट Powered By Kapil है।'
          : 'Equilibrium — including the game, Algorithm Lab, 25-MCQ Assessment, and bilingual voice assistant — is Powered By Kapil.',
    };
  }

  // Default Greedy explanation
  return {
    text:
      lang === 'hi'
        ? 'ग्रीडी नियम कहता है: जब तक तीनों योग बराबर न हों या कोई स्टैक खाली न हो, सबसे बड़े कुल योग वाले स्टैक से ऊपर वाला बॉक्स हटाएँ। आप हिंट, सैंपल 0, जावा कोड, कॉम्प्लेक्सिटी, या सर्टिफिकेट के बारे में पूछ सकते हैं!'
        : 'The greedy rule says: while sums differ and no stack is empty, pop the top box from the stack with the largest sum. Ask me about a live hint, Sample 0, Sample 1, complexity, Java code, or certificates!',
  };
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const VoiceAssistantWidget: React.FC<VoiceAssistantWidgetProps> = ({
  context,
  onStartPlay,
  onOpenLab,
  onOpenAssessment,
  onOpenTeaser,
}) => {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<TeaserLang>('en');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [input, setInput] = useState('');
  const [micNote, setMicNote] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: 'assistant',
      text: 'Hello! I am your bilingual Equilibrium Voice Assistant (English & हिन्दी). Ask for a hint, Sample 0, complexity, Java code, or certificate details.',
    },
  ]);

  const msgIdRef = useRef(2);
  const recogRef = useRef<SpeechRecognitionInstance | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string, targetLang: TeaserLang) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = targetLang === 'hi' ? 'hi-IN' : 'en-IN';
        utter.rate = targetLang === 'hi' ? 0.96 : 1.02;
        const v = pickBestVoice(targetLang);
        if (v) utter.voice = v;
        utter.onstart = () => setIsSpeaking(true);
        utter.onend = () => setIsSpeaking(false);
        utter.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utter);
      } catch {
        setIsSpeaking(false);
      }
    },
    []
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const warmVoices = () => {
      window.speechSynthesis.getVoices();
    };
    warmVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', warmVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', warmVoices);
      stopSpeech();
      try {
        recogRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, [stopSpeech]);

  const askQuestion = useCallback(
    (rawText: string, activeLang: TeaserLang = lang) => {
      const cleaned = rawText.trim();
      if (!cleaned) return;
      const userId = msgIdRef.current++;
      const reply = buildReply(cleaned, activeLang, context);
      const botId = msgIdRef.current++;
      setMessages((prev) => [
        ...prev,
        { id: userId, role: 'user', text: cleaned },
        { id: botId, role: 'assistant', text: reply.text, action: reply.action },
      ]);
      setInput('');
      setMicNote(null);
      if (autoSpeak) speak(reply.text, activeLang);
    },
    [lang, context, autoSpeak, speak]
  );

  const handleToggleMic = () => {
    if (isListening) {
      try {
        recogRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const Recog = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recog) {
      setMicNote(
        lang === 'hi'
          ? 'इस ब्राउज़र में माइक उपलब्ध नहीं है। नीचे टाइप करके पूछें।'
          : 'Microphone recognition is unavailable in this browser. Type your question below.'
      );
      return;
    }

    try {
      stopSpeech();
      const recog = new Recog();
      recog.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
      recog.interimResults = false;
      recog.maxAlternatives = 1;
      recog.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript;
        if (transcript) askQuestion(transcript, lang);
      };
      recog.onerror = () => {
        setMicNote(
          lang === 'hi'
            ? 'आवाज़ नहीं सुनी जा सकी। दोबारा कोशिश करें या टाइप करें।'
            : 'Could not hear clearly. Please try again or type below.'
        );
        setIsListening(false);
      };
      recog.onend = () => setIsListening(false);
      recogRef.current = recog;
      setMicNote(null);
      setIsListening(true);
      recog.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleLangSwitch = (nextLang: TeaserLang) => {
    setLang(nextLang);
    stopSpeech();
    const greeting =
      nextLang === 'hi'
        ? 'नमस्ते! अब मैं हिन्दी में मदद कर रहा हूँ। हिंट, सैंपल 0, जावा कोड, या सर्टिफिकेट के बारे में पूछें।'
        : 'Switched to English! Ask me for a live hint, Sample 0, complexity, Java code, or certificates.';
    setMessages((prev) => [
      ...prev,
      { id: msgIdRef.current++, role: 'assistant', text: greeting },
    ]);
    if (autoSpeak) speak(greeting, nextLang);
  };

  const handleAction = (handler: NonNullable<ChatMessage['action']>['handler']) => {
    if (handler === 'play') onStartPlay();
    else if (handler === 'lab') onOpenLab();
    else if (handler === 'assessment') onOpenAssessment();
    else if (handler === 'teaser') onOpenTeaser();
    setOpen(false);
  };

  const quickPrompts =
    lang === 'hi'
      ? ['हिंट दो', 'सैंपल 0 समझाओ', 'टाइम कॉम्प्लेक्सिटी', 'सर्टिफिकेट कैसे मिलेगा?']
      : ['Give me a hint', 'Explain Sample 0', 'Time complexity', 'How to earn certificate?'];

  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-40 flex flex-col items-end gap-2">
      {open && (
        <div
          role="dialog"
          aria-label="Bilingual Voice Assistant"
          className="w-[340px] max-w-[calc(100vw-2rem)] h-[460px] max-h-[75dvh] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="shrink-0 px-4 py-3 bg-slate-950 text-white flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-display font-bold text-sm leading-tight">Voice Assistant</p>
              <p className="text-[10px] text-amber-300 font-medium">EN / हिन्दी · Powered By Kapil</p>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="inline-flex rounded-md bg-slate-800 p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => handleLangSwitch('en')}
                  className={`px-2 py-0.5 rounded cursor-pointer ${
                    lang === 'en' ? 'bg-blue-600 text-white' : 'text-slate-300'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => handleLangSwitch('hi')}
                  className={`px-2 py-0.5 rounded cursor-pointer ${
                    lang === 'hi' ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
                  }`}
                >
                  हिं
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAutoSpeak((v) => {
                    if (v) stopSpeech();
                    return !v;
                  });
                }}
                aria-label={autoSpeak ? 'Mute voice replies' : 'Enable voice replies'}
                className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setOpen(false);
                }}
                aria-label="Close voice assistant"
                className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-slate-50 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3 py-2 leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-blue-700 text-white'
                      : 'bg-white border border-slate-200 text-slate-800'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.role === 'assistant' && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => speak(m.text, lang)}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-700 hover:underline cursor-pointer"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>{lang === 'hi' ? 'सुनें' : 'Speak'}</span>
                      </button>
                      {m.action && (
                        <button
                          type="button"
                          onClick={() => handleAction(m.action!.handler)}
                          className="text-[10px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                        >
                          → {m.action.label}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Quick Prompts */}
          <div className="shrink-0 px-3 py-2 border-t border-slate-200 bg-white flex gap-1.5 overflow-x-auto">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => askQuestion(qp)}
                className="shrink-0 px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-800 cursor-pointer whitespace-nowrap"
              >
                {qp}
              </button>
            ))}
          </div>

          {micNote && (
            <p className="shrink-0 px-3 py-1 bg-amber-50 border-t border-amber-200 text-[11px] text-amber-900">
              {micNote}
            </p>
          )}

          {/* Input + Mic Row */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askQuestion(input);
            }}
            className="shrink-0 p-2.5 border-t border-slate-200 bg-white flex items-center gap-2"
          >
            <button
              type="button"
              onClick={handleToggleMic}
              title={isListening ? 'Stop listening' : 'Speak question'}
              aria-label={isListening ? 'Stop microphone' : 'Start microphone'}
              className={`p-2 rounded-lg shrink-0 cursor-pointer transition-colors ${
                isListening
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={lang === 'hi' ? 'यहाँ पूछें...' : 'Ask in English or Hindi...'}
              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />

            {isSpeaking ? (
              <button
                type="button"
                onClick={stopSpeech}
                aria-label="Stop speaking"
                className="p-2 rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer shrink-0"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                aria-label="Send question"
                className="p-2 rounded-lg bg-blue-700 text-white hover:bg-blue-600 cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            )}
          </form>
        </div>
      )}

      {/* Compact Launch Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-950 text-white text-xs font-semibold shadow-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap border border-slate-700"
      >
        <Mic className="w-4 h-4 text-amber-400" />
        <span>{open ? 'Hide Assistant' : 'Voice Assistant (EN / हिं)'}</span>
      </button>
    </div>
  );
};
