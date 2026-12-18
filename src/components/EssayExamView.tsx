import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Send,
  Sparkles,
} from 'lucide-react';
import { calculateCertificateGrade, calculateScorePoints } from '../services/db';
import { ExamAttempt, User } from '../types';

interface EssayExamViewProps {
  subjectId: 'ona-tili' | 'adabiyot';
  user: User | null;
  onFinish: (payload: Omit<ExamAttempt, 'id' | 'createdAt'>) => void;
  onBack: () => void;
}

interface EssayPrompt {
  id: string;
  title: string;
  description: string;
  keywords: string[];
}

const ESSAY_PROMPTS: Record<'ona-tili' | 'adabiyot', EssayPrompt[]> = {
  'ona-tili': [
    {
      id: 'ot-1',
      title: 'Til — millat ko‘zgusi va ma’naviy boyligidir',
      description:
        'O‘zbek tilining jamiyatdagi o‘rni, yoshlar nutq madaniyati va adabiy til me’yorlarini asrash haqida dalillar bilan esse yozing.',
      keywords: ['til', 'madaniyat', 'nutq', 'millat', 'adabiy', 'imlo', 'qoida', 'so‘z', 'fikrimcha', 'xulosa'],
    },
    {
      id: 'ot-2',
      title: 'Zamonaviy axborot davrida savodxonlikning ahamiyati',
      description:
        'Ijtimoiy tarmoqlarda to‘g‘ri yozish madaniyati, imlo va tinish belgilaridan o‘rinli foydalanishning ahamiyati haqida fikringizni bayon eting.',
      keywords: ['savodxonlik', 'imlo', 'yozish', 'tarmoq', 'axborot', 'tinish', 'til', 'masalan', 'xulosa'],
    },
    {
      id: 'ot-3',
      title: 'Kitobxonlik va so‘z boyligi o‘rtasidagi bog‘liqlik',
      description:
        'Badiiy va ilmiy asarlar mutolaasining inson tafakkuri hamda nutq ravonligiga ta’siri haqida esse yozing.',
      keywords: ['kitob', 'mutolaa', 'nutq', 'tafakkur', 'so‘z', 'boylik', 'bilim', 'shuningdek', 'xulosa'],
    },
  ],
  adabiyot: [
    {
      id: 'ad-1',
      title: 'Alisher Navoiy ijodida komil inson g‘oyasi',
      description:
        'Alisher Navoiy asarlaridagi insonparvarlik, halollik, ilm va ezgulik g‘oyalarini "Xamsa" dostonlari misolida tahlil qiling.',
      keywords: ['navoiy', 'xamsa', 'inson', 'ezgulik', 'ilm', 'doston', 'asar', 'farhod', 'masalan', 'xulosa'],
    },
    {
      id: 'ad-2',
      title: '"O‘tkan kunlar" romanida tarixiy haqiqat va ma’rifat',
      description:
        'Abdulla Qodiriyning "O‘tkan kunlar" romanidagi Otabek va Yusufbek hoji obrazlari orqali Vatan va millat taqdiri masalasini yoriting.',
      keywords: ['qodiriy', 'otabek', 'kumush', 'roman', 'vatan', 'tarix', 'obraz', 'asar', 'fikrimcha', 'xulosa'],
    },
    {
      id: 'ad-3',
      title: 'XX asr o‘zbek she’riyatida Vatan va istiqlol mavzusi',
      description:
        'Cho‘lpon, Abdulla Oripov va Erkin Vohidov she’rlaridagi erk, milliy uyg‘onish va vatanparvarlik ruhini misollar bilan izohlang.',
      keywords: ['she’r', 'shoir', 'vatan', 'oripov', 'vohidov', 'cho‘lpon', 'istiqlol', 'obraz', 'xulosa'],
    },
  ],
};

function evaluateUzbekEssay(text: string, prompt: EssayPrompt) {
  const clean = text.trim();
  const words = clean ? clean.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const paragraphs = clean
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 15);
  const sentences = clean.split(/[.!?]+/).filter((s) => s.trim().length > 5);

  const lower = clean.toLowerCase();
  const matchedKeywords = prompt.keywords.filter((kw) => lower.includes(kw));

  // Score breakdown out of 100
  const lengthScore = Math.min(35, Math.round((wordCount / 140) * 35));
  const structureScore =
    paragraphs.length >= 3 ? 25 : paragraphs.length === 2 ? 18 : wordCount >= 40 ? 10 : 4;
  const vocabScore = Math.min(25, matchedKeywords.length * 5 + (sentences.length >= 5 ? 8 : 3));
  const punctuationScore =
    sentences.length >= 4 && clean.includes(',') ? 15 : sentences.length >= 2 ? 10 : 4;

  const percentage = Math.max(15, Math.min(98, lengthScore + structureScore + vocabScore + punctuationScore));
  return {
    wordCount,
    paragraphCount: paragraphs.length,
    sentenceCount: sentences.length,
    matchedKeywordsCount: matchedKeywords.length,
    percentage,
  };
}

export const EssayExamView: React.FC<EssayExamViewProps> = ({
  subjectId,
  user,
  onFinish,
  onBack,
}) => {
  const prompts = ESSAY_PROMPTS[subjectId];
  const [selectedPromptId, setSelectedPromptId] = useState(prompts[0].id);
  const [mode, setMode] = useState<'practice' | 'certificate'>('certificate');
  const [essayText, setEssayText] = useState('');
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes
  const [isChecking, setIsChecking] = useState(false);
  const [checkingStep, setCheckingStep] = useState(1);
  const submittedRef = useRef(false);

  const selectedPrompt = useMemo(
    () => prompts.find((p) => p.id === selectedPromptId) || prompts[0],
    [prompts, selectedPromptId]
  );

  const wordCount = useMemo(
    () => (essayText.trim() ? essayText.trim().split(/\s+/).filter(Boolean).length : 0),
    [essayText]
  );

  useEffect(() => {
    if (isChecking) return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [isChecking]);

  const handleSubmitEssay = () => {
    if (submittedRef.current || wordCount < 15) return;
    submittedRef.current = true;
    setIsChecking(true);
    setCheckingStep(1);

    window.setTimeout(() => setCheckingStep(2), 650);
    window.setTimeout(() => setCheckingStep(3), 1300);
    window.setTimeout(() => {
      const evaluation = evaluateUzbekEssay(essayText, selectedPrompt);
      const pct = evaluation.percentage;
      const totalCriteria = 10;
      const correctCriteria = Math.round((pct / 100) * totalCriteria);
      const scorePoints = calculateScorePoints(pct, 100);
      const grade = calculateCertificateGrade(pct);
      const subjectName = subjectId === 'ona-tili' ? 'Ona tili' : 'Adabiyot';

      onFinish({
        userId: user?.id || 'guest',
        userName: user ? `${user.firstName} ${user.lastName}` : 'Mehmon o‘quvchi',
        userAvatar: user?.avatarUrl || '',
        subjectId,
        subjectName,
        examTitle: `${subjectName} — Milliy sertifikat Esse (${selectedPrompt.title.slice(0, 32)}...)`,
        mode,
        totalQuestions: totalCriteria,
        correctCount: correctCriteria,
        wrongCount: totalCriteria - correctCriteria,
        unansweredCount: 0,
        percentage: pct,
        scorePoints,
        grade,
        timeSpentSeconds: Math.max(10, 900 - timeLeft),
        durationLimitSeconds: 900,
        answers: [
          {
            questionId: selectedPrompt.id,
            questionText: `Esse mavzusi: ${selectedPrompt.title}`,
            options: [
              `So‘zlar soni: ${evaluation.wordCount} ta`,
              `Xatboshilar (tuzilish): ${evaluation.paragraphCount} ta`,
              `Mavzuga oid kalit tushunchalar: ${evaluation.matchedKeywordsCount} ta`,
              `Gap va tinish belgilari soni: ${evaluation.sentenceCount} ta`,
            ],
            correctIndex: 0,
            selectedIndex: 0,
            explanation: `Sizning essengiz ${evaluation.wordCount} ta so‘zdan iborat bo‘lib, ${pct}% (${scorePoints}/75 ball) bilan baholandi.`,
          },
        ],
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
              Essengiz mazmun, tuzilish, dalillar va imlo mezonlari bo‘yicha tekshirilmoqda.
            </p>
          </div>
          <div className="space-y-3 text-left bg-slate-50 rounded-xl p-4 border border-slate-200">
            {[
              { id: 1, label: 'Kirish, asosiy qism va xulosa tuzilishi tahlil qilinmoqda...' },
              { id: 2, label: 'Mavzuning ochib berilishi va lug‘at boyligi tekshirilmoqda...' },
              { id: 3, label: '75 ballik milliy sertifikat bali hisoblanmoqda...' },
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

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#0B1F3A] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Fan sahifasiga qaytish</span>
      </button>

      {/* Header */}
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-medium text-blue-300">
            Milliy sertifikat yozma ish · {subjectId === 'ona-tili' ? 'Ona tili' : 'Adabiyot'}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
            {subjectId === 'ona-tili' ? 'Ona tili — Esse yozish sinovi' : 'Adabiyot — Adabiy Esse sinovi'}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 border border-white/15 font-mono-num text-base font-bold">
            <Clock className="w-4 h-4 text-blue-300" />
            <span>
              {mins}:{secs}
            </span>
          </div>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as 'practice' | 'certificate')}
            className="px-3 py-2 rounded-xl bg-white text-[#0B1F3A] text-xs font-semibold"
          >
            <option value="certificate">Milliy sertifikat (PDF bilan)</option>
            <option value="practice">Oddiy mashq</option>
          </select>
        </div>
      </div>

      {/* Topic Selector */}
      <div className="grid md:grid-cols-3 gap-4">
        {prompts.map((p, idx) => {
          const active = p.id === selectedPromptId;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedPromptId(p.id)}
              className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                active
                  ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-600/20'
                  : 'bg-white border-slate-200 hover:border-blue-300'
              }`}
            >
              <div className="text-[11px] font-mono-num font-bold text-blue-700">
                Mavzu #{idx + 1}
              </div>
              <div className="mt-1 font-display font-bold text-sm text-[#0B1F3A]">
                {p.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Writing Area + Rubric Guide */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="border-b border-slate-100 pb-4 space-y-1">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              {selectedPrompt.title}
            </h2>
            <p className="text-xs text-slate-600">{selectedPrompt.description}</p>
          </div>

          <textarea
            rows={14}
            value={essayText}
            onChange={(e) => setEssayText(e.target.value)}
            placeholder="Esseni 3 ta qismda yozing:
1) Kirish (mavzu dolzarbligi)...

2) Asosiy qism (dalillar, asar yoki til qoidalaridan misollar)...

3) Xulosa (yakuniy fikringiz)..."
            className="w-full p-4 rounded-xl border border-slate-300 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-700"
          />

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="text-xs text-slate-600 font-mono-num">
              So‘zlar soni: <strong className="text-blue-700">{wordCount}</strong> ta{' '}
              <span className="text-slate-400">(tavsiya: 120–250 so‘z)</span>
            </div>

            <button
              type="button"
              disabled={wordCount < 15}
              onClick={handleSubmitEssay}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-45 text-white text-sm font-semibold cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Esseni tekshirishga topshirish</span>
            </button>
          </div>
          {wordCount > 0 && wordCount < 15 && (
            <p className="text-xs text-amber-700">
              Topshirish uchun kamida 15 ta so‘z yozing (yaxshi natija uchun 100+ so‘z yozish tavsiya etiladi).
            </p>
          )}
        </div>

        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 font-display font-bold text-[#0B1F3A]">
            <Sparkles className="w-5 h-5 text-blue-700" />
            <span>Baholash mezonlari (75 ball)</span>
          </div>
          <div className="divide-y divide-slate-100 text-xs text-slate-600">
            <div className="py-3">
              <div className="font-semibold text-[#0B1F3A]">1. Hajm va mazmun (35%)</div>
              <div>Mavzuning to‘liq ochib berilishi va fikr teranligi</div>
            </div>
            <div className="py-3">
              <div className="font-semibold text-[#0B1F3A]">2. Tuzilish (25%)</div>
              <div>Kamida 3 ta xatboshi: Kirish, Asosiy qism va Xulosa</div>
            </div>
            <div className="py-3">
              <div className="font-semibold text-[#0B1F3A]">3. Atama va dalillar (25%)</div>
              <div>Til/adabiyot terminlari, asarlardan aniq misollar</div>
            </div>
            <div className="py-3">
              <div className="font-semibold text-[#0B1F3A]">4. Imlo va punktuatsiya (15%)</div>
              <div>Tugallangan gaplar, vergul va tinish belgilari</div>
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-100 text-xs text-blue-900 flex items-start gap-2">
            <FileText className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <span>
              Esse natijangiz shaxsiy kabinetingizga, reytingga va Milliy sertifikat bo‘limiga saqlanadi.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
};
