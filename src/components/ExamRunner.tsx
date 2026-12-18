import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Loader2,
} from 'lucide-react';
import { generateDynamicQuestions } from '../data/extraQuestions';
import {
  calculateCertificateGrade,
  calculateScorePoints,
  dbService,
} from '../services/db';
import {
  ExamAnswerRecord,
  ExamAttempt,
  OptionIndex,
  Question,
  Subject,
  User,
} from '../types';

interface ExamRunnerProps {
  subject: Subject;
  allQuestions: Question[];
  mode: 'practice' | 'certificate';
  examTitle?: string;
  durationSeconds?: number;
  questionCount?: number;
  user: User | null;
  onFinish: (payload: Omit<ExamAttempt, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
  onSessionUpdate?: () => void;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function shuffleQuestionOptions(q: Question): Question {
  const indexed = q.options.map((text, idx) => ({
    text,
    isCorrect: idx === q.correctIndex,
  }));
  const shuffled = shuffleArray(indexed);
  const newCorrectIdx = shuffled.findIndex((item) => item.isCorrect) as OptionIndex;
  return {
    ...q,
    options: shuffled.map((item) => item.text) as [string, string, string, string],
    correctIndex: newCorrectIdx,
  };
}

const OPTION_LETTERS: ['A', 'B', 'C', 'D'] = ['A', 'B', 'C', 'D'];

export const ExamRunner: React.FC<ExamRunnerProps> = ({
  subject,
  allQuestions,
  mode,
  examTitle,
  durationSeconds = 300,
  questionCount = 30,
  user,
  onFinish,
  onCancel,
  onSessionUpdate,
}) => {
  // Build a fresh, non-repeating, option-shuffled question set on every single run
  const examQuestions = useMemo(() => {
    const staticSubjectQs = allQuestions.filter((q) => q.subjectId === subject.id);
    const dynamicQs = generateDynamicQuestions(subject.id, 6);
    const seenIds = new Set(dbService.getSeenQuestionIds(subject.id));

    const unseenStatic = shuffleArray(staticSubjectQs.filter((q) => !seenIds.has(q.id)));
    const seenStatic = shuffleArray(staticSubjectQs.filter((q) => seenIds.has(q.id)));
    const shuffledDynamic = shuffleArray(dynamicQs);

    const combinedPool = [...shuffledDynamic, ...unseenStatic, ...seenStatic];
    const selected = combinedPool.slice(0, Math.min(questionCount, combinedPool.length));

    return shuffleArray(selected).map(shuffleQuestionOptions);
  }, [allQuestions, subject.id, questionCount]);

  const sessionIdRef = useRef(`session-${user?.id || 'guest'}-${Date.now()}`);
  const startedAtRef = useRef(new Date().toISOString());
  const deskNumberRef = useRef(dbService.getNextDeskNumber());

  const [hallStage, setHallStage] = useState<'entering' | 'seated'>('entering');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, OptionIndex>>({});
  const [timeLeft, setTimeLeft] = useState(durationSeconds);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // "Siz to'xtab turing..." grading pause state
  const [isChecking, setIsChecking] = useState(false);
  const [checkingStep, setCheckingStep] = useState(1);
  const submittedRef = useRef(false);

  // Transition from walking through the 3D gate ('entering') to sitting at desk ('seated') after 2.5s
  useEffect(() => {
    const t = window.setTimeout(() => {
      setHallStage('seated');
    }, 2500);
    return () => window.clearTimeout(t);
  }, []);

  // Sync live active exam session to DB so 3D monitoring panel shows this student entering & seated
  useEffect(() => {
    if (examQuestions.length === 0) return;
    const answeredCount = Object.keys(answers).length;
    dbService.upsertActiveExamSession({
      id: sessionIdRef.current,
      userId: user?.id || 'guest',
      studentName: user ? `${user.firstName} ${user.lastName}` : 'Mehmon o‘quvchi',
      avatarUrl: user?.avatarUrl || '',
      region: user?.region || 'O‘zbekiston',
      subjectId: subject.id,
      subjectName: subject.name,
      mode,
      stage: answeredCount > 0 ? 'seated' : hallStage,
      deskNumber: deskNumberRef.current,
      answeredCount,
      totalQuestions: examQuestions.length,
      startedAt: startedAtRef.current,
      updatedAt: new Date().toISOString(),
    });
    onSessionUpdate?.();
  }, [answers, examQuestions.length, hallStage, mode, onSessionUpdate, subject.id, subject.name, user]);

  // Clean up active session if component unmounts prematurely
  useEffect(() => {
    const sid = sessionIdRef.current;
    return () => {
      dbService.removeActiveExamSession(sid);
      onSessionUpdate?.();
    };
  }, [onSessionUpdate]);

  const computeAndSubmit = useCallback(() => {
    dbService.removeActiveExamSession(sessionIdRef.current);
    dbService.markQuestionsSeen(
      subject.id,
      examQuestions.map((q) => q.id)
    );

    const spent = Math.max(1, durationSeconds - timeLeft);
    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;

    const records: ExamAnswerRecord[] = examQuestions.map((q) => {
      const selected = answers[q.id] ?? null;
      if (selected === null) {
        unansweredCount += 1;
      } else if (selected === q.correctIndex) {
        correctCount += 1;
      } else {
        wrongCount += 1;
      }
      return {
        questionId: q.id,
        questionText: q.text,
        options: q.options,
        correctIndex: q.correctIndex,
        selectedIndex: selected,
        explanation: q.explanation,
      };
    });

    const total = examQuestions.length || 1;
    const percentage = Math.round((correctCount / total) * 100);
    const scorePoints = calculateScorePoints(correctCount, total);
    const grade = calculateCertificateGrade(percentage);

    onFinish({
      userId: user?.id || 'guest',
      userName: user ? `${user.firstName} ${user.lastName}` : 'Mehmon o‘quvchi',
      userAvatar: user?.avatarUrl || '',
      subjectId: subject.id,
      subjectName: subject.name,
      examTitle:
        examTitle ||
        `${subject.name} — ${mode === 'certificate' ? 'Milliy sertifikat sinovi' : 'Oddiy imtihon'}`,
      mode,
      totalQuestions: examQuestions.length,
      correctCount,
      wrongCount,
      unansweredCount,
      percentage,
      scorePoints,
      grade,
      timeSpentSeconds: spent,
      durationLimitSeconds: durationSeconds,
      answers: records,
    });
  }, [answers, durationSeconds, examQuestions, examTitle, mode, onFinish, subject, timeLeft, user]);

  // Trigger the "Siz to'xtab turing..." checking sequence before showing ResultsView
  const beginCheckingAndFinish = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setShowConfirmModal(false);
    setIsChecking(true);
    setCheckingStep(1);

    window.setTimeout(() => setCheckingStep(2), 650);
    window.setTimeout(() => setCheckingStep(3), 1300);
    window.setTimeout(() => {
      computeAndSubmit();
    }, 1900);
  }, [computeAndSubmit]);

  useEffect(() => {
    if (examQuestions.length === 0 || isChecking) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [examQuestions.length, isChecking]);

  useEffect(() => {
    if (timeLeft === 0 && examQuestions.length > 0 && !submittedRef.current) {
      beginCheckingAndFinish();
    }
  }, [timeLeft, examQuestions.length, beginCheckingAndFinish]);

  if (examQuestions.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
          Bu fan bo‘yicha savollar hali qo‘shilmagan
        </h2>
        <p className="text-sm text-slate-600">
          Admin panel orqali ushbu fanga test savollarini qo‘shishingiz mumkin.
        </p>
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold cursor-pointer"
        >
          Orqaga qaytish
        </button>
      </div>
    );
  }

  // Checking / "Siz to'xtab turing..." animated pause overlay
  if (isChecking) {
    const steps = [
      { id: 1, label: '30 ta test javoblaringiz bazadan tekshirilmoqda...' },
      { id: 2, label: '75 ballik milliy shkala va daraja hisoblanmoqda...' },
      { id: 3, label: 'Yakuniy natija va xatolar tahlili tayyorlanmoqda...' },
    ];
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
              Javoblaringiz tekshirilmoqda. Hozir qanday natija chiqqani ko‘rsatiladi.
            </p>
          </div>
          <div className="space-y-3 text-left bg-slate-50 rounded-xl p-4 border border-slate-200">
            {steps.map((st) => {
              const done = checkingStep > st.id;
              const active = checkingStep === st.id;
              return (
                <div key={st.id} className="flex items-center gap-3 text-xs sm:text-sm">
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : active ? (
                    <Loader2 className="w-4 h-4 text-blue-700 animate-spin shrink-0" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
                  )}
                  <span
                    className={
                      done
                        ? 'text-emerald-700 font-semibold'
                        : active
                        ? 'text-[#0B1F3A] font-semibold'
                        : 'text-slate-400'
                    }
                  >
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = examQuestions[currentIdx];
  const selectedOption = answers[currentQuestion.id] ?? null;
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = examQuestions.length - answeredCount;

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');
  const isLowTime = timeLeft <= 60;

  const selectOption = (optIdx: OptionIndex) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optIdx,
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top Exam Control Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="text-xs font-medium text-slate-500">
            {mode === 'certificate' ? 'Milliy sertifikat sinovi' : 'Oddiy imtihon'} · {subject.name} · Parta #{deskNumberRef.current} ·{' '}
            {user ? `${user.firstName} ${user.lastName}` : 'Mehmon'}
          </div>
          <h1 className="font-display text-lg sm:text-xl font-bold text-[#0B1F3A]">
            {examTitle || `${subject.name} testi`}
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <div
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border font-mono-num text-base font-bold ${
              isLowTime
                ? 'bg-red-50 border-red-300 text-red-700'
                : 'bg-blue-50 border-blue-200 text-[#0B1F3A]'
            }`}
          >
            <Clock className="w-4 h-4 shrink-0" />
            <span>
              {mins}:{secs}
            </span>
            {isLowTime && <span className="text-xs font-sans font-semibold ml-1">Kam qoldi</span>}
          </div>

          <button
            type="button"
            onClick={() => setShowConfirmModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-blue-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Flag className="w-4 h-4" />
            <span>Yakunlash</span>
          </button>
        </div>
      </div>

      {/* Main 2-Zone Exam Stage */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <span className="font-mono-num text-sm font-bold text-blue-700">
              Savol {currentIdx + 1} / {examQuestions.length}
            </span>
            <span className="text-xs font-medium text-slate-500 font-mono-num">
              Belgilandi: {answeredCount} ta · Qoldi: {unansweredCount} ta
            </span>
          </div>

          <h2 className="font-display text-lg sm:text-xl font-bold text-[#0B1F3A] leading-snug">
            {currentQuestion.text}
          </h2>

          <div className="space-y-3">
            {currentQuestion.options.map((optionText, idx) => {
              const optIdx = idx as OptionIndex;
              const isSelected = selectedOption === optIdx;
              return (
                <button
                  key={`${currentQuestion.id}-${idx}`}
                  type="button"
                  onClick={() => selectOption(optIdx)}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-4 cursor-pointer min-h-[56px] ${
                    isSelected
                      ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-600/20 text-[#0B1F3A]'
                      : 'bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-lg font-display font-bold text-sm flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {OPTION_LETTERS[optIdx]}
                  </span>
                  <span className="text-sm sm:text-base font-medium leading-snug flex-1">
                    {optionText}
                  </span>
                  {isSelected && <Check className="w-5 h-5 text-blue-700 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Oldingi savol</span>
            </button>

            {currentIdx < examQuestions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(examQuestions.length - 1, i + 1))}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
              >
                <span>Keyingi savol</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowConfirmModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
              >
                <Flag className="w-4 h-4" />
                <span>Imtihonni yakunlash</span>
              </button>
            )}
          </div>
        </div>

        {/* Question Map Sidebar */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-xs">
          <div>
            <h3 className="font-display text-base font-bold text-[#0B1F3A]">
              Savollar xaritasi
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Javob berilgan savollar ko‘k rangda belgilanadi
            </p>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-2">
            {examQuestions.map((q, idx) => {
              const isAnswered = answers[q.id] !== undefined;
              const isCurrent = idx === currentIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-10 rounded-lg font-mono-num text-xs font-bold transition-all cursor-pointer flex items-center justify-center border ${
                    isCurrent
                      ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] ring-2 ring-blue-400'
                      : isAnswered
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-400'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-blue-600 inline-block" />
                Javob belgilangan
              </span>
              <span className="font-mono-num font-bold">{answeredCount} ta</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-slate-100 border border-slate-300 inline-block" />
                Javobsiz
              </span>
              <span className="font-mono-num font-bold">{unansweredCount} ta</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              dbService.removeActiveExamSession(sessionIdRef.current);
              onSessionUpdate?.();
              onCancel();
            }}
            className="w-full py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Imtihondan chiqish
          </button>
        </aside>
      </div>

      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Imtihonni yakunlaysizmi?
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Siz <strong className="font-mono-num">{examQuestions.length}</strong> ta savoldan{' '}
                  <strong className="font-mono-num text-blue-700">{answeredCount}</strong> tasiga javob belgiladingiz.
                  {unansweredCount > 0 && ` ${unansweredCount} ta savol javobsiz qolmoqda.`}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Davom etish
              </button>
              <button
                type="button"
                onClick={beginCheckingAndFinish}
                className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
              >
                Ha, yakunlash
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
