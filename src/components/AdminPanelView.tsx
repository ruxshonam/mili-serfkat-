import React, { useMemo, useState } from 'react';
import {
  Award,
  BookPlus,
  ClipboardList,
  Download,
  Edit2,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  ActiveExamSession,
  AppView,
  Certificate,
  CustomExam,
  ExamAttempt,
  OptionIndex,
  Question,
  Subject,
  SubjectCategory,
  User,
} from '../types';
import { generateCertificatePdf } from '../utils/pdfCertificate';
import { LiveMonitoringView } from './LiveMonitoringView';

interface AdminPanelViewProps {
  user: User | null;
  users: User[];
  activeSessions: ActiveExamSession[];
  subjects: Subject[];
  questions: Question[];
  customExams: CustomExam[];
  attempts: ExamAttempt[];
  certificates: Certificate[];
  onSwitchToAdminDemo: () => void;
  onQuickRegisterStudent: (payload: {
    firstName: string;
    lastName: string;
    republic: string;
    city: string;
    district: string;
    village: string;
  }) => void;
  onAddSubject: (payload: {
    name: string;
    category: SubjectCategory;
    shortDesc: string;
    topics: string[];
  }) => void;
  onDeleteSubject: (id: string) => void;
  onAddQuestion: (payload: {
    subjectId: string;
    text: string;
    options: [string, string, string, string];
    correctIndex: OptionIndex;
    explanation?: string;
  }) => void;
  onUpdateQuestion: (id: string, updates: Partial<Omit<Question, 'id' | 'createdAt'>>) => void;
  onDeleteQuestion: (id: string) => void;
  onAddCustomExam: (payload: Omit<CustomExam, 'id' | 'createdAt'>) => void;
  onToggleCustomExam: (id: string) => void;
  onDeleteCustomExam: (id: string) => void;
  onToggleCertificateRevoke: (id: string) => void;
  onNavigate: (view: AppView) => void;
}

type AdminTab = 'monitoring' | 'subjects' | 'questions' | 'exams' | 'results' | 'certificates';

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  user,
  users,
  activeSessions,
  subjects,
  questions,
  customExams,
  attempts,
  certificates,
  onSwitchToAdminDemo,
  onQuickRegisterStudent,
  onAddSubject,
  onDeleteSubject,
  onAddQuestion,
  onUpdateQuestion,
  onDeleteQuestion,
  onAddCustomExam,
  onToggleCustomExam,
  onDeleteCustomExam,
  onToggleCertificateRevoke,
  onNavigate,
}) => {
  const [tab, setTab] = useState<AdminTab>('questions');

  // Subject form
  const [subjName, setSubjName] = useState('');
  const [subjCategory, setSubjCategory] = useState<SubjectCategory>('exact');
  const [subjDesc, setSubjDesc] = useState('');
  const [subjTopics, setSubjTopics] = useState('');

  // Question form & filter
  const [qSubjectId, setQSubjectId] = useState<string>(subjects[0]?.id || 'matematika');
  const [qSearch, setQSearch] = useState('');
  const [editingQId, setEditingQId] = useState<string | null>(null);
  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIdx, setCorrectIdx] = useState<OptionIndex>(0);
  const [qExplanation, setQExplanation] = useState('');

  // Custom Exam form
  const [examTitle, setExamTitle] = useState('');
  const [examSubjectId, setExamSubjectId] = useState<string>(subjects[0]?.id || 'matematika');
  const [examQCount, setExamQCount] = useState(30);
  const [examMinutes, setExamMinutes] = useState(5);
  const [examMode, setExamMode] = useState<'practice' | 'certificate'>('practice');

  // Results search
  const [resSearch, setResSearch] = useState('');

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (q.subjectId !== qSubjectId) return false;
      if (qSearch.trim()) {
        return q.text.toLowerCase().includes(qSearch.trim().toLowerCase());
      }
      return true;
    });
  }, [questions, qSubjectId, qSearch]);

  const filteredAttempts = useMemo(() => {
    if (!resSearch.trim()) return attempts;
    const s = resSearch.trim().toLowerCase();
    return attempts.filter(
      (a) =>
        a.userName.toLowerCase().includes(s) ||
        a.subjectName.toLowerCase().includes(s)
    );
  }, [attempts, resSearch]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto">
          <ShieldCheck className="w-7 h-7" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
          Admin boshqaruv paneli
        </h1>
        <p className="text-sm text-slate-600">
          Yangi fanlar qo‘shish, savollar bazasini tahrirlash, imtihonlar yaratish va sertifikatlarni boshqarish uchun administrator huquqi talab etiladi.
        </p>
        <button
          type="button"
          onClick={onSwitchToAdminDemo}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B1F3A] hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Admin sifatida kirish (Demo)</span>
        </button>
      </div>
    );
  }

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjName.trim() || !subjDesc.trim()) return;
    onAddSubject({
      name: subjName,
      category: subjCategory,
      shortDesc: subjDesc,
      topics: subjTopics
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setSubjName('');
    setSubjDesc('');
    setSubjTopics('');
  };

  const resetQForm = () => {
    setEditingQId(null);
    setQText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectIdx(0);
    setQExplanation('');
  };

  const startEditQuestion = (q: Question) => {
    setEditingQId(q.id);
    setQSubjectId(q.subjectId);
    setQText(q.text);
    setOptA(q.options[0]);
    setOptB(q.options[1]);
    setOptC(q.options[2]);
    setOptD(q.options[3]);
    setCorrectIdx(q.correctIndex);
    setQExplanation(q.explanation || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim() || !optA.trim() || !optB.trim() || !optC.trim() || !optD.trim()) return;
    if (editingQId) {
      onUpdateQuestion(editingQId, {
        subjectId: qSubjectId,
        text: qText.trim(),
        options: [optA.trim(), optB.trim(), optC.trim(), optD.trim()],
        correctIndex: correctIdx,
        explanation: qExplanation.trim(),
      });
    } else {
      onAddQuestion({
        subjectId: qSubjectId,
        text: qText,
        options: [optA, optB, optC, optD],
        correctIndex: correctIdx,
        explanation: qExplanation,
      });
    }
    resetQForm();
  };

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examTitle.trim()) return;
    onAddCustomExam({
      title: examTitle.trim(),
      subjectId: examSubjectId,
      questionCount: Math.max(5, Math.min(30, examQCount)),
      durationSeconds: Math.max(60, examMinutes * 60),
      mode: examMode,
      isActive: true,
    });
    setExamTitle('');
  };

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'monitoring', label: `Jonli kuzatuv (${activeSessions.length})` },
    { id: 'questions', label: `Savollar (${questions.length})` },
    { id: 'subjects', label: `Fanlar (${subjects.length})` },
    { id: 'exams', label: `Imtihonlar (${customExams.length})` },
    { id: 'results', label: `O‘quvchilar natijalari (${attempts.length})` },
    { id: 'certificates', label: `Sertifikatlar (${certificates.length})` },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-blue-700">
            Administrator: {user.firstName} {user.lastName}
          </div>
          <h1 className="font-display text-3xl font-extrabold text-[#0B1F3A] mt-0.5">
            Platforma boshqaruv paneli
          </h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              tab === t.id
                ? 'bg-white text-[#0B1F3A] shadow-xs'
                : 'text-slate-600 hover:text-[#0B1F3A]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 0: LIVE MONITORING */}
      {tab === 'monitoring' && (
        <LiveMonitoringView
          users={users}
          activeSessions={activeSessions}
          attempts={attempts}
          onQuickRegisterStudent={onQuickRegisterStudent}
          embedded
        />
      )}

      {/* TAB 1: QUESTIONS */}
      {tab === 'questions' && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Add/Edit Question Form */}
          <form
            onSubmit={handleSaveQuestion}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                {editingQId ? 'Savolni tahrirlash' : 'Yangi savol qo‘shish'}
              </h2>
              {editingQId && (
                <button
                  type="button"
                  onClick={resetQForm}
                  className="text-xs font-semibold text-slate-500 hover:text-[#0B1F3A] cursor-pointer"
                >
                  Bekor qilish
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fan</label>
              <select
                value={qSubjectId}
                onChange={(e) => setQSubjectId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Savol matni</label>
              <textarea
                required
                rows={3}
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                placeholder="Savolni kiriting..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {[
                { label: 'A variant', val: optA, set: setOptA },
                { label: 'B variant', val: optB, set: setOptB },
                { label: 'C variant', val: optC, set: setOptC },
                { label: 'D variant', val: optD, set: setOptD },
              ].map((item, i) => (
                <div key={item.label} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correctOption"
                    checked={correctIdx === i}
                    onChange={() => setCorrectIdx(i as OptionIndex)}
                    aria-label={`${item.label} to‘g‘ri`}
                    className="w-4 h-4 accent-blue-700 cursor-pointer"
                  />
                  <input
                    type="text"
                    required
                    value={item.val}
                    onChange={(e) => item.set(e.target.value)}
                    placeholder={item.label}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              ))}
              <p className="text-[11px] text-slate-500">
                To‘g‘ri javob yonidagi doirachani belgilang.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Qisqa izoh (ixtiyoriy)
              </label>
              <input
                type="text"
                value={qExplanation}
                onChange={(e) => setQExplanation(e.target.value)}
                placeholder="To‘g‘ri javob yechimi yoki izohi"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{editingQId ? 'O‘zgarishlarni saqlash' : 'Savol qo‘shish'}</span>
            </button>
          </form>

          {/* Question Bank List */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                Savollar bazasi ({filteredQuestions.length} ta)
              </h2>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={qSearch}
                  onChange={(e) => setQSearch(e.target.value)}
                  placeholder="Savolni qidirish..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            </div>

            <div className="divide-y divide-slate-100 max-h-[620px] overflow-y-auto pr-1">
              {filteredQuestions.map((q, idx) => (
                <div key={q.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="text-sm font-semibold text-[#0B1F3A]">
                      <span className="font-mono-num text-blue-700 mr-1.5">{idx + 1}.</span>
                      {q.text}
                    </div>
                    <div className="text-xs text-slate-500">
                      To‘g‘ri javob:{' '}
                      <strong className="text-emerald-700">
                        {['A', 'B', 'C', 'D'][q.correctIndex]}) {q.options[q.correctIndex]}
                      </strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditQuestion(q)}
                      aria-label="Tahrirlash"
                      className="p-2 rounded-lg text-slate-600 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteQuestion(q.id)}
                      aria-label="O‘chirish"
                      className="p-2 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SUBJECTS */}
      {tab === 'subjects' && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleCreateSubject}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-[#0B1F3A] flex items-center gap-2">
              <BookPlus className="w-5 h-5 text-blue-700" />
              <span>Yangi fan qo‘shish</span>
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fan nomi</label>
              <input
                type="text"
                required
                value={subjName}
                onChange={(e) => setSubjName(e.target.value)}
                placeholder="Masalan: Astronomiya"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Toifa</label>
              <select
                value={subjCategory}
                onChange={(e) => setSubjCategory(e.target.value as SubjectCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="exact">Aniq fanlar</option>
                <option value="humanities">Gumanitar va tillar</option>
                <option value="natural">Tabiiy fanlar</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Qisqa tavsif</label>
              <textarea
                required
                rows={3}
                value={subjDesc}
                onChange={(e) => setSubjDesc(e.target.value)}
                placeholder="Fan haqida qisqacha ma’lumot..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mavzular (vergul bilan ajrating)
              </label>
              <input
                type="text"
                value={subjTopics}
                onChange={(e) => setSubjTopics(e.target.value)}
                placeholder="Quyosh sistemasi, Yulduzlar, Galaktika"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
            >
              Fan qo‘shish
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Mavjud fanlar ({subjects.length} ta)
            </h2>
            <div className="divide-y divide-slate-100">
              {subjects.map((s) => {
                const count = questions.filter((q) => q.subjectId === s.id).length;
                return (
                  <div key={s.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <button
                        type="button"
                        onClick={() => onNavigate({ type: 'subject-detail', slug: s.slug })}
                        className="font-semibold text-[#0B1F3A] hover:text-blue-700 cursor-pointer text-left"
                      >
                        {s.name}
                      </button>
                      <div className="text-xs text-slate-500 font-mono-num">
                        {count} ta savol · /{s.slug}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteSubject(s.id)}
                      className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                      aria-label="Fanni o‘chirish"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: EXAMS */}
      {tab === 'exams' && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleCreateExam}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-[#0B1F3A] flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-blue-700" />
              <span>Yangi imtihon yaratish</span>
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Imtihon nomi</label>
              <input
                type="text"
                required
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                placeholder="Masalan: Bahorgi sinov imtihoni"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fan</label>
              <select
                value={examSubjectId}
                onChange={(e) => setExamSubjectId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Savollar soni</label>
                <input
                  type="number"
                  min={5}
                  max={30}
                  value={examQCount}
                  onChange={(e) => setExamQCount(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Vaqt (daqiqa)</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={examMinutes}
                  onChange={(e) => setExamMinutes(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono-num"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Imtihon turi</label>
              <select
                value={examMode}
                onChange={(e) => setExamMode(e.target.value as 'practice' | 'certificate')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="practice">Oddiy imtihon</option>
                <option value="certificate">Milliy sertifikat sinovi</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
            >
              Imtihonni yaratish
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Yaratilgan imtihonlar
            </h2>
            {customExams.length === 0 ? (
              <div className="text-sm text-slate-500">Hali maxsus imtihon yaratilmagan.</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {customExams.map((ce) => {
                  const subj = subjects.find((s) => s.id === ce.subjectId);
                  return (
                    <div key={ce.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <div className="font-semibold text-[#0B1F3A] text-sm">{ce.title}</div>
                        <div className="text-xs text-slate-500 font-mono-num">
                          {subj?.name || ce.subjectId} · {ce.questionCount} savol ·{' '}
                          {Math.round(ce.durationSeconds / 60)} daq ·{' '}
                          {ce.isActive ? 'Faol' : 'Nofaol'}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleCustomExam(ce.id)}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          {ce.isActive ? 'O‘chirish' : 'Yoqish'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCustomExam(ce.id)}
                          className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: STUDENT RESULTS */}
      {tab === 'results' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Barcha o‘quvchilar natijalari
            </h2>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={resSearch}
                onChange={(e) => setResSearch(e.target.value)}
                placeholder="O‘quvchi yoki fan nomi..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 pr-4 font-semibold">O‘quvchi</th>
                  <th className="py-3 px-4 font-semibold">Fan</th>
                  <th className="py-3 px-4 font-semibold">To‘g‘ri</th>
                  <th className="py-3 px-4 font-semibold">Natija</th>
                  <th className="py-3 px-4 font-semibold">Sana</th>
                  <th className="py-3 pl-4 font-semibold text-right">Tahlil</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAttempts.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-semibold text-[#0B1F3A]">{a.userName}</td>
                    <td className="py-3 px-4 text-slate-700">{a.subjectName}</td>
                    <td className="py-3 px-4 font-mono-num">
                      {a.correctCount}/{a.totalQuestions}
                    </td>
                    <td className="py-3 px-4 font-mono-num font-bold text-blue-700">
                      {a.percentage}% ({a.scorePoints} ball)
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 font-mono-num">
                      {new Date(a.createdAt).toLocaleDateString('uz-UZ')}
                    </td>
                    <td className="py-3 pl-4 text-right">
                      <button
                        type="button"
                        onClick={() => onNavigate({ type: 'results', attemptId: a.id })}
                        className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                      >
                        Ko‘rish
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: CERTIFICATES */}
      {tab === 'certificates' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A] flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-700" />
              <span>Berilgan namunaviy sertifikatlar</span>
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 pr-4 font-semibold">Seriya</th>
                  <th className="py-3 px-4 font-semibold">O‘quvchi</th>
                  <th className="py-3 px-4 font-semibold">Fan</th>
                  <th className="py-3 px-4 font-semibold">Daraja / Ball</th>
                  <th className="py-3 px-4 font-semibold">Holat</th>
                  <th className="py-3 pl-4 font-semibold text-right">Boshqarish</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {certificates.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-mono-num text-xs font-bold text-[#0B1F3A]">
                      {c.serialNumber}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#0B1F3A]">{c.studentName}</td>
                    <td className="py-3 px-4 text-slate-700">{c.subjectName}</td>
                    <td className="py-3 px-4 font-mono-num text-blue-700 font-bold">
                      {c.grade} · {c.scorePoints} ball ({c.percentage}%)
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold">
                      {c.revoked ? (
                        <span className="text-red-700">Bekor qilingan</span>
                      ) : (
                        <span className="text-emerald-700">Faol</span>
                      )}
                    </td>
                    <td className="py-3 pl-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => generateCertificatePdf(c)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleCertificateRevoke(c.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{c.revoked ? 'Tiklash' : 'Bekor qilish'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
