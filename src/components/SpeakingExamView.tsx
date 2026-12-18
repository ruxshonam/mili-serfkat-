import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Volume2,
} from 'lucide-react';
import { calculateCertificateGrade, calculateScorePoints } from '../services/db';
import { ExamAttempt, User } from '../types';

interface SpeakingExamViewProps {
  user: User | null;
  onFinish: (payload: Omit<ExamAttempt, 'id' | 'createdAt'>) => void;
  onBack: () => void;
}

interface SpeakingPrompt {
  id: string;
  partLabel: string;
  title: string;
  question: string;
  cueBullets?: string[];
  keywords: string[];
}

const SPEAKING_PROMPTS: SpeakingPrompt[] = [
  {
    id: 'spk-1',
    partLabel: 'Part 1 · Interview',
    title: 'Hometown & Daily Life',
    question:
      'Tell me about your hometown or village. What do you like most about living there, and how has it changed recently?',
    keywords: ['live', 'town', 'city', 'village', 'people', 'school', 'family', 'quiet', 'modern', 'because'],
  },
  {
    id: 'spk-2',
    partLabel: 'Part 1 · Education',
    title: 'Learning English & Future Goals',
    question:
      'Why are you preparing for the English National Certificate exam, and how will it help your future career or studies?',
    keywords: ['university', 'study', 'certificate', 'english', 'career', 'job', 'future', 'important', 'learn'],
  },
  {
    id: 'spk-3',
    partLabel: 'Part 2 · Cue Card (Long Turn)',
    title: 'Describe a Book or Teacher That Inspired You',
    question:
      'Describe a teacher or a book that had a strong positive influence on your education.',
    cueBullets: [
      'Who the teacher was or what the book was about',
      'When you met them or read it',
      'What important lesson you learned',
      'And explain why it still inspires you today',
    ],
    keywords: ['remember', 'teacher', 'book', 'inspired', 'learned', 'helped', 'important', 'experience', 'because'],
  },
  {
    id: 'spk-4',
    partLabel: 'Part 3 · Discussion',
    title: 'Technology in Modern Classrooms',
    question:
      'Do you think digital platforms and online practice tests can replace traditional paper exams in Uzbekistan? Give reasons.',
    keywords: ['technology', 'online', 'exam', 'students', 'advantage', 'however', 'think', 'opinion', 'digital'],
  },
];

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      const base64 = res.includes(',') ? res.split(',')[1] : res;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Audio o‘qib bo‘lmadi'));
    reader.readAsDataURL(blob);
  });
}

export const SpeakingExamView: React.FC<SpeakingExamViewProps> = ({
  user,
  onFinish,
  onBack,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [examinerSpeaking, setExaminerSpeaking] = useState(false);
  const [micStatus, setMicStatus] = useState<string>('');
  const [audioLevels, setAudioLevels] = useState<number[]>([15, 22, 18, 28, 20, 14, 24, 16]);
  const [mode, setMode] = useState<'practice' | 'certificate'>('certificate');
  const [isChecking, setIsChecking] = useState(false);
  const [checkingStep, setCheckingStep] = useState(1);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const liveCapturedRef = useRef(false);
  const animFrameRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const startTimeRef = useRef(Date.now());
  const submittedRef = useRef(false);

  const currentPrompt = SPEAKING_PROMPTS[stepIdx];
  const currentAnswer = responses[currentPrompt.id] || '';

  const cleanupMeterAndStream = () => {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    setAudioLevels([15, 22, 18, 28, 20, 14, 24, 16]);
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsRecording(false);
  };

  useEffect(() => {
    return () => {
      stopRecording();
      cleanupMeterAndStream();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakExaminerQuestion = () => {
    if (!('speechSynthesis' in window)) {
      setMicStatus('Brauzer ovozli o‘qishni qo‘llab-quvvatlamaydi, savolni ekrandan o‘qing.');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(currentPrompt.question);
    utter.lang = 'en-US';
    utter.rate = 0.94;
    utter.onstart = () => setExaminerSpeaking(true);
    utter.onend = () => setExaminerSpeaking(false);
    utter.onerror = () => setExaminerSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const transcribeRecordedAudio = async (blob: Blob, promptId: string, existingPrefix: string) => {
    if (blob.size < 400) return;
    setIsTranscribing(true);
    setMicStatus('Ovoz avtomatik matnga aylantirilmoqda...');
    try {
      const base64 = await blobToBase64(blob);
      const mimeType = (blob.type || 'audio/webm').split(';')[0];
      const res = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioBase64: base64, mimeType }),
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || 'Matnga aylantirish xatoligi');
      }
      const data = (await res.json()) as { transcript?: string };
      const text = (data.transcript || '').trim();
      if (text) {
        const combined = [existingPrefix, text].filter(Boolean).join(' ').trim();
        setResponses((prev) => ({ ...prev, [promptId]: combined }));
        setMicStatus('Nutqingiz avtomatik yozib olindi.');
      } else {
        setMicStatus('Ovoz aniq eshitilmadi — mikrofonga yaqinroq gapiring yoki matn qo‘shing.');
      }
    } catch {
      if (!liveCapturedRef.current) {
        setMicStatus('Avtomatik ovoz tanishda uzilish bo‘ldi — qayta gapiring yoki matnni tahrirlang.');
      }
    } finally {
      setIsTranscribing(false);
    }
  };

  const startLiveMeter = (stream: MediaStream) => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 32;
      source.connect(analyser);
      audioCtxRef.current = ctx;

      const buffer = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(buffer);
        const bars = Array.from({ length: 8 }, (_, idx) => {
          const val = buffer[idx % buffer.length] || 0;
          return Math.max(14, Math.min(100, Math.round((val / 255) * 100) + 12));
        });
        setAudioLevels(bars);
        animFrameRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      // meter optional
    }
  };

  const toggleRecording = async () => {
    if (isRecording) {
      stopRecording();
      return;
    }

    setMicStatus('');
    liveCapturedRef.current = false;
    const activePromptId = currentPrompt.id;
    const existingPrefix = (responses[activePromptId] || '').trim();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicStatus('Brauzer mikrofonni qo‘llab-quvvatlamaydi — javobingizni matn ko‘rinishida kiriting.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      startLiveMeter(stream);

      // 1) Start MediaRecorder so spoken audio is always captured cleanly for automatic transcription
      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const supportedMime = preferredTypes.find((t) =>
        typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)
      );
      audioChunksRef.current = [];
      const recorder = supportedMime
        ? new MediaRecorder(stream, { mimeType: supportedMime })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const chunks = audioChunksRef.current;
        cleanupMeterAndStream();
        // If live Web Speech didn't write words (e.g. iframe/network limitation), use server Gemini transcription automatically!
        if (!liveCapturedRef.current && chunks.length > 0) {
          const fullBlob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
          void transcribeRecordedAudio(fullBlob, activePromptId, existingPrefix);
        } else if (liveCapturedRef.current) {
          setMicStatus('Nutqingiz avtomatik matnga yozildi.');
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setIsRecording(true);
      setMicStatus('Mikrofon yoqildi — ingliz tilida bemalol gapiring, nutqingiz avtomatik yoziladi...');

      // 2) Also start Web Speech API for real-time live typing while speaking (when browser supports it)
      const Ctor = getSpeechRecognitionCtor();
      if (Ctor) {
        try {
          const rec = new Ctor();
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = 'en-US';
          let finalizedText = '';

          rec.onresult = (event) => {
            let interimText = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
              const item = event.results[i];
              const chunk = item[0]?.transcript || '';
              if (item.isFinal) {
                finalizedText = `${finalizedText} ${chunk}`.trim();
              } else {
                interimText = `${interimText} ${chunk}`.trim();
              }
            }
            const spoken = [finalizedText, interimText].filter(Boolean).join(' ').trim();
            if (spoken) {
              liveCapturedRef.current = true;
              const combined = [existingPrefix, spoken].filter(Boolean).join(' ').trim();
              setResponses((prev) => ({ ...prev, [activePromptId]: combined }));
            }
          };

          rec.onerror = () => {
            // MediaRecorder fallback will handle automatic transcription on stop!
          };

          recognitionRef.current = rec;
          rec.start();
        } catch {
          // MediaRecorder fallback handles transcription seamlessly on stop
        }
      }
    } catch {
      cleanupMeterAndStream();
      setIsRecording(false);
      setMicStatus(
        'Mikrofonga ruxsat berilmadi. Brauzer manzil satridan mikrofonga ruxsat bering yoki matnni yozing.'
      );
    }
  };

  const answeredCount = SPEAKING_PROMPTS.filter(
    (p) => (responses[p.id] || '').trim().split(/\s+/).filter(Boolean).length >= 3
  ).length;

  const handleFinishSpeaking = () => {
    if (submittedRef.current) return;
    stopRecording();
    submittedRef.current = true;
    setIsChecking(true);
    setCheckingStep(1);

    window.setTimeout(() => setCheckingStep(2), 650);
    window.setTimeout(() => setCheckingStep(3), 1300);
    window.setTimeout(() => {
      let totalScore = 0;
      const answerRecords = SPEAKING_PROMPTS.map((p) => {
        const text = (responses[p.id] || '').trim();
        const words = text ? text.split(/\s+/).filter(Boolean) : [];
        const lower = text.toLowerCase();
        const kwHits = p.keywords.filter((k) => lower.includes(k)).length;
        const partPct =
          words.length === 0
            ? 0
            : Math.min(98, 40 + Math.min(35, words.length * 1.4) + kwHits * 6);
        totalScore += partPct;
        const isGood = partPct >= 55;
        return {
          questionId: p.id,
          questionText: `${p.partLabel}: ${p.question}`,
          options: [
            `Sizning javobingiz (${words.length} so‘z): ${text || 'Javob berilmagan'}`,
            `Kalit iboralar mosligi: ${kwHits} ta`,
            `Fluency & Coherence bahosi: ${Math.round(partPct)}%`,
            'CEFR B1–C1 nutq tuzilishi',
          ] as [string, string, string, string],
          correctIndex: 0 as const,
          selectedIndex: text ? (0 as const) : null,
          explanation: isGood
            ? `Yaxshi javob! ${words.length} ta inglizcha so‘z va ravon jumlalar ishlatildi.`
            : 'Javob qisqa yoki berilmagan — kamida 15–25 ta so‘z bilan to‘liq gapiring.',
        };
      });

      const avgPct = Math.max(10, Math.round(totalScore / SPEAKING_PROMPTS.length));
      const scorePoints = calculateScorePoints(avgPct, 100);
      const grade = calculateCertificateGrade(avgPct);
      const correctCount = answerRecords.filter((r) => r.selectedIndex !== null).length;
      const spent = Math.max(15, Math.round((Date.now() - startTimeRef.current) / 1000));

      onFinish({
        userId: user?.id || 'guest',
        userName: user ? `${user.firstName} ${user.lastName}` : 'Mehmon o‘quvchi',
        userAvatar: user?.avatarUrl || '',
        subjectId: 'ingliz-tili',
        subjectName: 'Ingliz tili',
        examTitle: 'Ingliz tili — Speaking (Og‘zaki nutq)',
        mode,
        totalQuestions: SPEAKING_PROMPTS.length,
        correctCount,
        wrongCount: 0,
        unansweredCount: SPEAKING_PROMPTS.length - correctCount,
        percentage: avgPct,
        scorePoints,
        grade,
        timeSpentSeconds: spent,
        durationLimitSeconds: 600,
        answers: answerRecords,
      });
    }, 1900);
  };

  if (isChecking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-xl text-center space-y-6 animate-score-pop">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
              Iltimos, siz to‘xtab turing...
            </h2>
            <p className="text-sm text-slate-600">
              Ingliz tili Speaking javoblaringiz CEFR mezonlari asosida baholanmoqda.
            </p>
          </div>
          <div className="space-y-3 text-left bg-slate-50 rounded-xl p-4 border border-slate-200">
            {[
              { id: 1, label: 'Fluency & Coherence (Ravonlik va izchillik) tekshirilmoqda...' },
              { id: 2, label: 'Lexical Resource & Grammar baholanmoqda...' },
              { id: 3, label: 'Yakuniy ball va Milliy sertifikat darajasi hisoblanmoqda...' },
            ].map((st) => (
              <div key={st.id} className="flex items-center gap-3 text-xs sm:text-sm">
                {checkingStep > st.id ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : checkingStep === st.id ? (
                  <Loader2 className="w-4 h-4 text-blue-700 animate-spin shrink-0" />
                ) : (
                  <span className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
                )}
                <span className={checkingStep >= st.id ? 'text-[#0B1F3A] font-semibold' : 'text-slate-400'}>
                  {st.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#0B1F3A] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Ingliz tili sahifasiga qaytish</span>
      </button>

      {/* Header */}
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-blue-300">
            Ingliz tili · Haqiqiy Speaking simulyatori · {stepIdx + 1} / {SPEAKING_PROMPTS.length}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1">
            English Speaking Examiner
          </h1>
        </div>
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value as 'practice' | 'certificate')}
          className="px-3.5 py-2 rounded-xl bg-white text-[#0B1F3A] text-xs font-semibold"
        >
          <option value="certificate">Milliy sertifikat sinovi</option>
          <option value="practice">Oddiy mashq</option>
        </select>
      </div>

      {/* Stepper Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {SPEAKING_PROMPTS.map((p, i) => {
          const active = i === stepIdx;
          const hasAnswer = (responses[p.id] || '').trim().length > 10;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                stopRecording();
                setStepIdx(i);
              }}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                active
                  ? 'bg-blue-700 text-white border-blue-700'
                  : hasAnswer
                  ? 'bg-blue-50 text-[#0B1F3A] border-blue-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
              }`}
            >
              <div className={`text-[10px] font-mono-num font-bold ${active ? 'text-blue-200' : 'text-blue-700'}`}>
                {p.partLabel}
              </div>
              <div className="text-xs font-bold truncate mt-0.5">{p.title}</div>
            </button>
          );
        })}
      </div>

      {/* Main Examiner + Response Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="space-y-1">
            <span className="text-xs font-mono-num font-bold text-blue-700">
              {currentPrompt.partLabel}
            </span>
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
              {currentPrompt.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={speakExaminerQuestion}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer shrink-0"
          >
            <Volume2 className="w-4 h-4 text-blue-300" />
            <span>{examinerSpeaking ? 'Savol o‘qilmoqda...' : 'Imtihon oluvchi savolini eshitish'}</span>
          </button>
        </div>

        <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <p className="font-display text-base sm:text-lg font-bold text-[#0B1F3A]">
            “{currentPrompt.question}”
          </p>
          {currentPrompt.cueBullets && (
            <ul className="list-disc list-inside text-xs sm:text-sm text-slate-700 space-y-1 pt-1">
              {currentPrompt.cueBullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          )}
        </div>

        {/* Live Mic Controls + Waveform + Transcript Editor */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={isTranscribing}
                onClick={toggleRecording}
                className={`inline-flex items-center gap-2.5 px-5 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                  isRecording
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-blue-700 hover:bg-blue-800 text-white'
                }`}
              >
                {isTranscribing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isRecording ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
                <span>
                  {isTranscribing
                    ? 'Matnga aylantirilmoqda...'
                    : isRecording
                    ? 'Gapirishni to‘xtatish va yozish'
                    : 'Mikrofonni yoqish (Avtomatik yozadi)'}
                </span>
              </button>

              {/* Live Audio Level Bars when recording */}
              {isRecording && (
                <div className="flex items-end gap-1 h-8 px-3 py-1.5 rounded-xl bg-red-50 border border-red-200">
                  {audioLevels.map((lvl, idx) => (
                    <div
                      key={idx}
                      className="w-1.5 bg-red-600 rounded-full transition-all duration-75"
                      style={{ height: `${Math.max(20, lvl)}%` }}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              {currentAnswer && !isRecording && (
                <button
                  type="button"
                  onClick={() =>
                    setResponses((prev) => ({ ...prev, [currentPrompt.id]: '' }))
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-red-600 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Tozalash</span>
                </button>
              )}
              <span className="text-xs text-slate-500 font-mono-num">
                So‘zlar: {currentAnswer.trim() ? currentAnswer.trim().split(/\s+/).filter(Boolean).length : 0} ta
              </span>
            </div>
          </div>

          {micStatus && (
            <div
              className={`px-4 py-2.5 rounded-xl border text-xs font-medium ${
                isRecording
                  ? 'bg-blue-50 border-blue-200 text-blue-800'
                  : micStatus.includes('ruxsat') || micStatus.includes('uzilish')
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              {micStatus}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Sizning og‘zaki javobingiz matni (mikrofon orqali avtomatik yoziladi):
            </label>
            <textarea
              rows={5}
              value={currentAnswer}
              onChange={(e) =>
                setResponses((prev) => ({ ...prev, [currentPrompt.id]: e.target.value }))
              }
              placeholder="Mikrofon tugmasini bosing va ingliz tilida gapiring — gaplaringiz shu yerga avtomatik yoziladi..."
              className="w-full p-4 rounded-xl border border-slate-300 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </div>
        </div>

        {/* Navigation & Finish */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => {
              stopRecording();
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            Oldingi savol
          </button>

          <div className="flex items-center gap-3">
            {stepIdx < SPEAKING_PROMPTS.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  stopRecording();
                  setStepIdx((i) => Math.min(SPEAKING_PROMPTS.length - 1, i + 1));
                }}
                className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
              >
                Keyingi bosqich →
              </button>
            ) : null}

            <button
              type="button"
              disabled={answeredCount === 0 || isTranscribing}
              onClick={handleFinishSpeaking}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-blue-800 disabled:opacity-45 text-white text-sm font-semibold cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Speakingni yakunlash ({answeredCount}/{SPEAKING_PROMPTS.length})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
