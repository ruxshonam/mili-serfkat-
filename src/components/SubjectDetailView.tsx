import React from 'react';
import { ArrowLeft, Award, BookOpen, Clock, Play, CheckCircle2, FileText, Mic } from 'lucide-react';
import { AppView, CustomExam, ExamAttempt, Question, Subject, User } from '../types';
import { SubjectIcon3D } from './SubjectIcon3D';

interface SubjectDetailViewProps {
  subject: Subject;
  questions: Question[];
  customExams: CustomExam[];
  attempts: ExamAttempt[];
  user: User | null;
  onNavigate: (view: AppView) => void;
}

export const SubjectDetailView: React.FC<SubjectDetailViewProps> = ({
  subject,
  questions,
  customExams,
  attempts,
  user,
  onNavigate,
}) => {
  const subjectQuestions = questions.filter((q) => q.subjectId === subject.id);
  const subjectCustomExams = customExams.filter(
    (e) => e.subjectId === subject.id && e.isActive
  );
  const mySubjectAttempts = user
    ? attempts.filter((a) => a.userId === user.id && a.subjectId === subject.id)
    : [];
  const bestPct = mySubjectAttempts.length
    ? Math.max(...mySubjectAttempts.map((a) => a.percentage))
    : null;

  const isEssaySubject = subject.supportsEssay || subject.id === 'ona-tili' || subject.id === 'adabiyot';
  const isSpeakingSubject = subject.supportsSpeaking || subject.id === 'ingliz-tili';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <button
        type="button"
        onClick={() => onNavigate({ type: 'subjects' })}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#0B1F3A] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Barcha fanlarga qaytish</span>
      </button>

      {/* Subject Hero Banner */}
      <div className="bg-[#0B1F3A] text-white rounded-2xl overflow-hidden border border-slate-800 grid lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-8 p-7 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <SubjectIcon3D subjectId={subject.id} size={56} />
              <div className="text-xs font-medium text-blue-300">
                Milliy Test Pro · {subjectQuestions.length} ta bazaviy savol · 5 daqiqa
              </div>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              {subject.name}
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              {subject.shortDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={subjectQuestions.length === 0}
              onClick={() =>
                onNavigate({
                  type: 'exam',
                  subjectId: subject.id,
                  mode: 'practice',
                  examTitle: `${subject.name} — Oddiy imtihon`,
                })
              }
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              <span>Oddiy imtihon (30 savol · 5 daq)</span>
            </button>

            <button
              type="button"
              disabled={subjectQuestions.length === 0}
              onClick={() =>
                onNavigate({
                  type: 'exam',
                  subjectId: subject.id,
                  mode: 'certificate',
                  examTitle: `${subject.name} — Milliy sertifikat sinovi`,
                })
              }
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#0B1F3A] hover:bg-blue-50 disabled:opacity-50 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Award className="w-4 h-4 text-blue-700" />
              <span>Milliy sertifikat sinovi</span>
            </button>

            {isEssaySubject && (
              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    type: 'essay',
                    subjectId: subject.id === 'adabiyot' ? 'adabiyot' : 'ona-tili',
                  })
                }
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-4 h-4 text-sky-300" />
                <span>Esse (Yozma ish) topshirish</span>
              </button>
            )}

            {isSpeakingSubject && (
              <button
                type="button"
                onClick={() => onNavigate({ type: 'speaking' })}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Mic className="w-4 h-4" />
                <span>Speaking (Og‘zaki nutq) imtihoni</span>
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 min-h-[220px] bg-[#0F294A]">
          <img
            src={subject.imageUrl}
            alt={subject.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Topics + Stats Split */}
      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-5">
          <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
            Imtihon qamrab oladigan asosiy mavzular
          </h2>
          <div className="divide-y divide-slate-100">
            {subject.topics.map((topic, idx) => (
              <div key={topic} className="py-3.5 flex items-center gap-3 text-sm text-slate-700">
                <span className="font-mono-num text-xs font-bold text-blue-700 w-6">
                  0{idx + 1}.
                </span>
                <span className="font-medium">{topic}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
              Imtihon parametrlari
            </h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-blue-700" />
                  <span>Savollar soni</span>
                </div>
                <div className="mt-1 font-display text-2xl font-bold text-[#0B1F3A] font-mono-num">
                  {Math.min(30, subjectQuestions.length)} ta
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-700" />
                  <span>Ajratilgan vaqt</span>
                </div>
                <div className="mt-1 font-display text-2xl font-bold text-[#0B1F3A] font-mono-num">
                  05:00
                </div>
              </div>
            </div>
            {bestPct !== null && (
              <div className="pt-2 flex items-center justify-between text-sm border-t border-slate-100">
                <span className="text-slate-600">Shu fan bo‘yicha eng yaxshi natijangiz:</span>
                <span className="font-mono-num font-bold text-blue-700">{bestPct}%</span>
              </div>
            )}
          </div>

          {subjectCustomExams.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                Maxsus tuzilgan imtihonlar
              </h3>
              <div className="space-y-3">
                {subjectCustomExams.map((ce) => (
                  <div
                    key={ce.id}
                    className="p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#0B1F3A] truncate">
                        {ce.title}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 font-mono-num">
                        {ce.questionCount} savol · {Math.round(ce.durationSeconds / 60)} daqiqa ·{' '}
                        {ce.mode === 'certificate' ? 'Sertifikat' : 'Amaliyot'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({
                          type: 'exam',
                          subjectId: subject.id,
                          mode: ce.mode,
                          examTitle: ce.title,
                          durationSeconds: ce.durationSeconds,
                          questionCount: ce.questionCount,
                        })
                      }
                      className="px-3.5 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 cursor-pointer shrink-0"
                    >
                      Boshlash
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Subject Recent Attempts */}
      {mySubjectAttempts.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            Ushbu fan bo‘yicha natijalaringiz
          </h2>
          <div className="divide-y divide-slate-100">
            {mySubjectAttempts.slice(0, 5).map((att) => (
              <div
                key={att.id}
                className="py-3 flex flex-wrap items-center justify-between gap-4 text-sm"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" />
                  <div>
                    <div className="font-semibold text-[#0B1F3A]">{att.examTitle}</div>
                    <div className="text-xs text-slate-500">
                      {new Date(att.createdAt).toLocaleDateString('uz-UZ')} · {att.correctCount}/{att.totalQuestions} to‘g‘ri
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono-num font-bold text-blue-700">{att.percentage}%</span>
                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'results', attemptId: att.id })}
                    className="text-xs font-semibold text-slate-700 hover:text-blue-700 underline cursor-pointer"
                  >
                    Tahlilni ko‘rish
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
