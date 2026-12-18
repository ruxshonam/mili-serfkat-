import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { AppView, Question, Subject, SubjectCategory } from '../types';
import { SubjectIcon3D } from './SubjectIcon3D';

interface SubjectsViewProps {
  subjects: Subject[];
  questions: Question[];
  onNavigate: (view: AppView) => void;
}

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  subjects,
  questions,
  onNavigate,
}) => {
  const [category, setCategory] = useState<'all' | SubjectCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    return subjects.filter((s) => {
      if (category !== 'all' && s.category !== category) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return s.name.toLowerCase().includes(q) || s.shortDesc.toLowerCase().includes(q);
      }
      return true;
    });
  }, [subjects, category, query]);

  const categoryLabels: { key: 'all' | SubjectCategory; label: string }[] = [
    { key: 'all', label: 'Barcha fanlar' },
    { key: 'exact', label: 'Aniq fanlar' },
    { key: 'humanities', label: 'Gumanitar va tillar' },
    { key: 'natural', label: 'Tabiiy fanlar' },
  ];

  const categoryNameMap: Record<SubjectCategory, string> = {
    exact: 'Aniq fanlar',
    humanities: 'Gumanitar fanlar',
    natural: 'Tabiiy fanlar',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#0B1F3A]">
            Barcha imtihon fanlari
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">
            Fanni tanlang, mavzular bilan tanishing va 30 savolli milliy testni boshlang.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Fanni qidirish..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
          />
        </div>
      </div>

      {/* Category Filter Segmented Bar */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
        {categoryLabels.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setCategory(tab.key)}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === tab.key
                ? 'bg-white text-[#0B1F3A] shadow-xs'
                : 'text-slate-600 hover:text-[#0B1F3A]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-600 text-sm">
          So‘rov bo‘yicha fan topilmadi.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((subject) => {
            const qCount = questions.filter((q) => q.subjectId === subject.id).length;
            return (
              <div
                key={subject.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between card-3d hover:border-blue-400 hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <SubjectIcon3D subjectId={subject.id} size={52} />
                    <div className="text-right text-xs text-slate-500 font-medium">
                      <div>{categoryNameMap[subject.category]}</div>
                      <div className="font-mono-num text-slate-700 font-semibold mt-0.5">
                        {qCount} ta savol
                      </div>
                    </div>
                  </div>

                  <h2 className="mt-4 font-display text-xl font-bold text-[#0B1F3A]">
                    {subject.name}
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {subject.shortDesc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'subject-detail', slug: subject.slug })}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-xs sm:text-sm font-semibold hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Fan sahifasi</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({
                        type: 'exam',
                        subjectId: subject.id,
                        mode: 'practice',
                        examTitle: `${subject.name} — Oddiy imtihon`,
                      })
                    }
                    className="px-4 py-2.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs sm:text-sm font-semibold hover:bg-blue-100 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Testni boshlash
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
