import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { AppView, Certificate, ExamAttempt } from '../types';
import { generateCertificatePdf } from '../utils/pdfCertificate';
import { CertificatePreviewCard } from './CertificatePreviewCard';

interface ResultsViewProps {
  attempt: ExamAttempt;
  certificate?: Certificate | null;
  onNavigate: (view: AppView) => void;
}

const OPTION_LETTERS: ['A', 'B', 'C', 'D'] = ['A', 'B', 'C', 'D'];

export const ResultsView: React.FC<ResultsViewProps> = ({
  attempt,
  certificate,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'all' | 'wrong' | 'unanswered' | 'correct'>('all');
  const [displayPct, setDisplayPct] = useState(0);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let frame = 0;
    const target = attempt.percentage;
    const totalFrames = 24;
    const interval = window.setInterval(() => {
      frame += 1;
      setDisplayPct(Math.round((target * frame) / totalFrames));
      if (frame >= totalFrames) {
        setDisplayPct(target);
        window.clearInterval(interval);
      }
    }, 18);
    return () => window.clearInterval(interval);
  }, [attempt.percentage]);

  const mins = String(Math.floor(attempt.timeSpentSeconds / 60)).padStart(2, '0');
  const secs = String(attempt.timeSpentSeconds % 60).padStart(2, '0');

  const circumference = 2 * Math.PI * 58;
  const strokeDashoffset = circumference - (displayPct / 100) * circumference;

  const filteredAnswers = attempt.answers.filter((a) => {
    if (filter === 'correct') return a.selectedIndex === a.correctIndex;
    if (filter === 'wrong') return a.selectedIndex !== null && a.selectedIndex !== a.correctIndex;
    if (filter === 'unanswered') return a.selectedIndex === null;
    return true;
  });

  const handleDownloadPdf = async (cert: Certificate) => {
    setDownloading(true);
    try {
      await generateCertificatePdf(cert);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 animate-score-pop">
      {/* Main Score Hero Card */}
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-7 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-4 flex flex-col items-center justify-center">
          <div className="relative w-40 h-40 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
              <circle
                cx="70"
                cy="70"
                r="58"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="12"
                fill="none"
              />
              <circle
                cx="70"
                cy="70"
                r="58"
                stroke={attempt.percentage >= 55 ? '#38BDF8' : '#F87171'}
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 300ms ease-out' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-4xl font-extrabold font-mono-num">
                {displayPct}%
              </span>
              <span className="text-xs text-blue-200 font-medium">
                {attempt.scorePoints} / 75 ball
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-5">
          <div>
            <div className="text-xs font-medium text-blue-300">
              {attempt.subjectName} · {attempt.mode === 'certificate' ? 'Milliy sertifikat sinovi' : 'Oddiy imtihon'} ·{' '}
              {attempt.userName}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1">
              {attempt.percentage >= 85
                ? 'A’lo natija! Bilimingiz yuqori darajada'
                : attempt.percentage >= 55
                ? 'Yaxshi natija! O‘sishda davom eting'
                : 'Tayyorgarlikni davom ettirish tavsiya etiladi'}
            </h1>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white/10 border border-white/10 rounded-xl p-4">
              <div className="text-xs text-emerald-300 flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>To‘g‘ri</span>
              </div>
              <div className="mt-1 font-display text-2xl font-bold font-mono-num">
                {attempt.correctCount}
              </div>
            </div>

            <div className="bg-white/10 border border-white/10 rounded-xl p-4">
              <div className="text-xs text-red-300 flex items-center gap-1.5 font-medium">
                <XCircle className="w-3.5 h-3.5" />
                <span>Noto‘g‘ri</span>
              </div>
              <div className="mt-1 font-display text-2xl font-bold font-mono-num">
                {attempt.wrongCount}
              </div>
            </div>

            <div className="bg-white/10 border border-white/10 rounded-xl p-4">
              <div className="text-xs text-slate-300 flex items-center gap-1.5 font-medium">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Javobsiz</span>
              </div>
              <div className="mt-1 font-display text-2xl font-bold font-mono-num">
                {attempt.unansweredCount}
              </div>
            </div>

            <div className="bg-white/10 border border-white/10 rounded-xl p-4">
              <div className="text-xs text-blue-200 flex items-center gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5" />
                <span>Sarflangan vaqt</span>
              </div>
              <div className="mt-1 font-display text-2xl font-bold font-mono-num">
                {mins}:{secs}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() =>
                onNavigate({
                  type: 'exam',
                  subjectId: attempt.subjectId,
                  mode: attempt.mode,
                  examTitle: attempt.examTitle,
                })
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Yangi test variantini yechish</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ type: 'leaderboard' })}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-sm font-semibold cursor-pointer"
            >
              <span>Reyting jadvali</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Live Certificate Preview if Earned */}
      {attempt.mode === 'certificate' && (
        certificate ? (
          <CertificatePreviewCard
            certificate={certificate}
            onDownload={handleDownloadPdf}
            downloading={downloading}
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Namunaviy sertifikat uchun kamida 55% natija talab etiladi
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Siz {attempt.percentage}% natija qayd etdingiz. Xatolarni ko‘rib chiqib, qayta urinib ko‘ring!
            </p>
          </div>
        )
      )}

      {/* Detailed Answer Review */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
              Javoblar va xatolar tahlili
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Har bir savol bo‘yicha tanlangan javob va to‘g‘ri variantni tekshiring
            </p>
          </div>

          <div className="inline-flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
            {[
              { key: 'all', label: `Barchasi (${attempt.answers.length})` },
              { key: 'wrong', label: `Xatolar (${attempt.wrongCount})` },
              { key: 'unanswered', label: `Javobsiz (${attempt.unansweredCount})` },
              { key: 'correct', label: `To‘g‘ri (${attempt.correctCount})` },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setFilter(t.key as typeof filter)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  filter === t.key
                    ? 'bg-white text-[#0B1F3A] shadow-xs'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {attempt.answers.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">
            Ushbu tarixiy urinish uchun batafsil savollar ro‘yxati saqlanmagan.
          </div>
        ) : filteredAnswers.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">
            Tanlangan toifa bo‘yicha savollar mavjud emas.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredAnswers.map((item, idx) => {
              const isCorrect = item.selectedIndex === item.correctIndex;
              const isUnanswered = item.selectedIndex === null;
              return (
                <div key={item.questionId} className="py-5 first:pt-2 last:pb-2 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-semibold text-sm sm:text-base text-[#0B1F3A]">
                      <span className="font-mono-num text-blue-700 mr-2">{idx + 1}.</span>
                      {item.questionText}
                    </h3>
                    <span
                      className={`text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1 ${
                        isCorrect
                          ? 'text-emerald-700'
                          : isUnanswered
                          ? 'text-amber-700'
                          : 'text-red-700'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> To‘g‘ri
                        </>
                      ) : isUnanswered ? (
                        <>
                          <HelpCircle className="w-3.5 h-3.5" /> Javobsiz
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> Noto‘g‘ri
                        </>
                      )}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {item.options.map((opt, optIdx) => {
                      const isTargetCorrect = optIdx === item.correctIndex;
                      const isUserPicked = optIdx === item.selectedIndex;
                      let style = 'bg-slate-50 border-slate-200 text-slate-700';
                      if (isTargetCorrect) {
                        style = 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold';
                      } else if (isUserPicked && !isTargetCorrect) {
                        style = 'bg-red-50 border-red-300 text-red-900 font-medium';
                      }
                      return (
                        <div
                          key={optIdx}
                          className={`px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm flex items-center gap-2.5 ${style}`}
                        >
                          <span className="font-mono-num font-bold">{OPTION_LETTERS[optIdx]}.</span>
                          <span className="flex-1">{opt}</span>
                          {isTargetCorrect && <span className="text-[11px] font-bold">To‘g‘ri javob</span>}
                          {isUserPicked && !isTargetCorrect && (
                            <span className="text-[11px] font-bold">Sizning javobingiz</span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {item.explanation && (
                    <div className="text-xs text-slate-600 bg-blue-50/60 border border-blue-100 rounded-lg px-3.5 py-2.5">
                      <strong className="text-[#0B1F3A]">Izoh:</strong> {item.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
