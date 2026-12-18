import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  FileText,
  Medal,
  Mic,
  ShieldCheck,
  Trophy,
  UserPlus,
} from 'lucide-react';
import { dbService } from '../services/db';
import { ActiveExamSession, AppView, Certificate, ExamAttempt, Subject, User } from '../types';
import { LiveMonitoringView } from './LiveMonitoringView';
import { SubjectIcon3D } from './SubjectIcon3D';

export interface StudentRegistrationPayload {
  firstName: string;
  lastName: string;
  republic: string;
  city: string;
  district: string;
  village: string;
}

interface HomeViewProps {
  user: User | null;
  users: User[];
  activeSessions: ActiveExamSession[];
  subjects: Subject[];
  attempts: ExamAttempt[];
  certificates: Certificate[];
  totalQuestionCount: number;
  onNavigate: (view: AppView) => void;
  onOpenAuth: () => void;
  onQuickNameRegister: (payload: StudentRegistrationPayload) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  user,
  users,
  activeSessions,
  subjects,
  attempts,
  certificates,
  totalQuestionCount,
  onNavigate,
  onOpenAuth,
  onQuickNameRegister,
}) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [republic, setRepublic] = useState('O‘zbekiston Respublikasi');
  const [city, setCity] = useState('Toshkent shahri');
  const [district, setDistrict] = useState('');
  const [village, setVillage] = useState('');

  const userAttempts = user ? attempts.filter((a) => a.userId === user.id) : [];
  const userCerts = user ? certificates.filter((c) => c.userId === user.id && !c.revoked) : [];
  const bestUserScore = userAttempts.length
    ? Math.max(...userAttempts.map((a) => a.percentage))
    : 0;
  const avgPlatformScore = attempts.length
    ? Math.round(attempts.reduce((acc, a) => acc + a.percentage, 0) / attempts.length)
    : 0;

  const topFive = useMemo(
    () => dbService.getLeaderboard({ period: 'monthly', subjectId: 'all' }).slice(0, 5),
    [attempts]
  );

  const handleFrontRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !district.trim() || !village.trim()) return;
    onQuickNameRegister({
      firstName,
      lastName,
      republic,
      city,
      district,
      village,
    });
    setFirstName('');
    setLastName('');
    setDistrict('');
    setVillage('');
  };

  return (
    <div className="space-y-16 pb-16">
      {/* 1. HERO SECTION + FRONT-PAGE NAME & 4-PART LOCATION REGISTRATION */}
      <section className="bg-[#0B1F3A] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-14 lg:pb-20">
          <div className="grid lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="text-xs font-medium text-blue-300 tracking-wide">
                O‘zbekiston Milliy Imtihon Tayyorgarlik Platformasi · {subjects.length} ta fan · {totalQuestionCount}+ haqiqiy imtihon savollari
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12] text-balance">
                {user
                  ? `Xush kelibsiz, ${user.firstName} ${user.lastName}!`
                  : 'Milliy sertifikat va davlat imtihonlariga tayyorgarlik'}
              </h1>

              <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
                {user
                  ? `${user.republic} · ${user.city} · ${user.district} · ${user.village}. Har bir imtihonda yangi 30 ta savol, Ona tili/Adabiyot Esse hamda Ingliz tili Speaking sinovlari tayyor.`
                  : 'Ism-familiyangiz hamda Respublika, Shahar, Tuman va Qishloq manzilingizni kiritib ro‘yxatdan o‘ting — natijalaringiz reytingga qo‘shiladi.'}
              </p>

              {/* Front-Page Name & 4-part Location Registration Form */}
              {!user ? (
                <form
                  onSubmit={handleFrontRegister}
                  className="bg-white text-slate-900 rounded-2xl p-5 sm:p-6 shadow-2xl border border-white/20 space-y-4 max-w-2xl"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-base sm:text-lg font-bold text-[#0B1F3A]">
                      Ro‘yxatdan o‘tish (Ism, Familiya va 4 ta hudud)
                    </h2>
                    <button
                      type="button"
                      onClick={onOpenAuth}
                      className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Hisobga kirish
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Ismingiz
                      </label>
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Masalan: Azizbek"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Familiyangiz
                      </label>
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Masalan: Karimov"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                      />
                    </div>
                  </div>

                  {/* 4 requested location questions: 1. Respublika 2. Shahar 3. Tuman 4. Qishloq */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        1. Respublika
                      </label>
                      <select
                        value={republic}
                        onChange={(e) => setRepublic(e.target.value)}
                        className="w-full px-2.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                      >
                        <option>O‘zbekiston Respublikasi</option>
                        <option>Qoraqalpog‘iston Respublikasi</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        2. Shahar
                      </label>
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-2.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                      >
                        <option>Toshkent shahri</option>
                        <option>Samarqand shahri</option>
                        <option>Buxoro shahri</option>
                        <option>Farg‘ona shahri</option>
                        <option>Andijon shahri</option>
                        <option>Namangan shahri</option>
                        <option>Qarshi shahri</option>
                        <option>Termiz shahri</option>
                        <option>Urganch shahri</option>
                        <option>Navoiy shahri</option>
                        <option>Jizzax shahri</option>
                        <option>Guliston shahri</option>
                        <option>Nukus shahri</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        3. Tuman
                      </label>
                      <input
                        type="text"
                        required
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        placeholder="Yunusobod tumani"
                        className="w-full px-2.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-700"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        4. Qishloq / MFY
                      </label>
                      <input
                        type="text"
                        required
                        value={village}
                        onChange={(e) => setVillage(e.target.value)}
                        placeholder="Bog‘ishamol qishlog‘i"
                        className="w-full px-2.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-700"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Ro‘yxatdan o‘tish va kirish</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate({ type: 'subjects' })}
                      className="text-xs font-semibold text-slate-600 hover:text-[#0B1F3A] cursor-pointer"
                    >
                      Fanlarni ko‘rish →
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'subjects' })}
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Imtihon topshirish</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'certificates' })}
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Award className="w-4 h-4 text-blue-300" />
                    <span>Milliy sertifikat</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'essay', subjectId: 'ona-tili' })}
                    className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <FileText className="w-4 h-4 text-sky-300" />
                    <span>Esse yozish</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'speaking' })}
                    className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Mic className="w-4 h-4 text-emerald-300" />
                    <span>English Speaking</span>
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 perspective-stage flex">
              <div className="relative w-full rounded-2xl overflow-hidden border border-white/15 bg-[#0F294A] shadow-2xl tilt-3d min-h-[260px]">
                <img
                  src="/src/assets/images/hero_milliy_test_3d_1797596205916.jpg"
                  alt="MILLIY TEST PRO 3D ta’lim platformasi"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. KPI STATS STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          <div className="p-6">
            <div className="text-xs font-medium text-slate-500">Topshirilgan imtihonlar</div>
            <div className="mt-2 font-display text-3xl font-bold text-[#0B1F3A] font-mono-num">
              {attempts.length}
            </div>
            <div className="mt-1 text-xs text-slate-500">Jami platforma bo‘yicha</div>
          </div>
          <div className="p-6">
            <div className="text-xs font-medium text-slate-500">O‘rtacha natija</div>
            <div className="mt-2 font-display text-3xl font-bold text-blue-700 font-mono-num">
              {avgPlatformScore}%
            </div>
            <div className="mt-1 text-xs text-slate-500">30 savolli sinovlar asosida</div>
          </div>
          <div className="p-6">
            <div className="text-xs font-medium text-slate-500">Sizning eng yuqori natijangiz</div>
            <div className="mt-2 font-display text-3xl font-bold text-[#0B1F3A] font-mono-num">
              {user ? `${bestUserScore}%` : '—'}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {user ? `${userAttempts.length} ta urinish` : 'Ism-familiya kiriting'}
            </div>
          </div>
          <div className="p-6">
            <div className="text-xs font-medium text-slate-500">Namunaviy sertifikatlar</div>
            <div className="mt-2 font-display text-3xl font-bold text-blue-700 font-mono-num">
              {user ? userCerts.length : certificates.filter((c) => !c.revoked).length}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {user ? 'Shaxsiy sertifikatlaringiz' : 'Platformada berilgan'}
            </div>
          </div>
        </div>
      </section>

      {/* 3. SPECIAL MODULES: ESSE (ONA TILI & ADABIYOT) + ENGLISH SPEAKING */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-6">
          <button
            type="button"
            onClick={() => onNavigate({ type: 'essay', subjectId: 'ona-tili' })}
            className="text-left bg-white border border-slate-200 rounded-2xl p-6 hover:border-blue-500 hover:shadow-md transition-all card-3d cursor-pointer space-y-3"
          >
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
              Ona tili — Esse yozish
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Milliy sertifikat imtihonidagi yozma ish (Esse) bo‘limi. Mavzu tanlab esse yozing va avtomatik mezonlar bo‘yicha ball oling.
            </p>
            <div className="text-xs font-semibold text-blue-700 flex items-center gap-1 pt-1">
              <span>Esseni boshlash</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ type: 'essay', subjectId: 'adabiyot' })}
            className="text-left bg-white border border-slate-200 rounded-2xl p-6 hover:border-blue-500 hover:shadow-md transition-all card-3d cursor-pointer space-y-3"
          >
            <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
              Adabiyot — Adabiy Esse
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Mumtoz va zamonaviy adabiy asarlar tahlili bo‘yicha esse yozish sinovi. Dalillar va badiiy tahlil baholanadi.
            </p>
            <div className="text-xs font-semibold text-blue-700 flex items-center gap-1 pt-1">
              <span>Adabiy esseni boshlash</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ type: 'speaking' })}
            className="text-left bg-[#0B1F3A] text-white border border-slate-800 rounded-2xl p-6 hover:border-blue-400 hover:shadow-md transition-all card-3d cursor-pointer space-y-3"
          >
            <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Mic className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-white">
              Ingliz tili — Speaking (Og‘zaki)
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Haqiqiy imtihon oluvchi ovozi, 3 bosqichli savol-javob, jonli mikrofon yozuvi va CEFR mezonlari bo‘yicha baholash.
            </p>
            <div className="text-xs font-semibold text-blue-300 flex items-center gap-1 pt-1">
              <span>Speaking sinovini boshlash</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      </section>

      {/* 4. 3D LIVE MONITORING PANEL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <LiveMonitoringView
          users={users}
          activeSessions={activeSessions}
          attempts={attempts}
          onQuickRegisterStudent={onQuickNameRegister}
          embedded
          onOpenFullPanel={() => onNavigate({ type: 'monitoring' })}
        />
      </section>

      {/* 5. LEADERBOARD PREVIEW + MILLIY SERTIFIKAT CARD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-xs">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
                    Oylik TOP 5 reyting
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Eng yuqori ball to‘plagan o‘quvchilar
                  </p>
                </div>
                <Trophy className="w-5 h-5 text-blue-700 shrink-0" />
              </div>

              <div className="divide-y divide-slate-100">
                {topFive.map((row, idx) => (
                  <div key={row.userId} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono-num font-bold text-blue-700 w-5">
                        #{idx + 1}
                      </span>
                      <img
                        src={row.avatarUrl}
                        alt={row.userName}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-semibold text-[#0B1F3A] truncate">{row.userName}</div>
                        <div className="text-[11px] text-slate-500 truncate">{row.latestSubject}</div>
                      </div>
                    </div>
                    <div className="text-right font-mono-num shrink-0">
                      <div className="font-bold text-[#0B1F3A]">{row.bestScorePoints} ball</div>
                      <div className="text-[11px] text-blue-700 font-semibold">{row.bestPercentage}%</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onNavigate({ type: 'leaderboard' })}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-blue-800 transition-colors cursor-pointer"
              >
                <Medal className="w-4 h-4" />
                <span>To‘liq TOP 10 reyting</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ type: 'admin' })}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin panel</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#0B1F3A] text-white rounded-2xl p-7 flex flex-col sm:flex-row items-center gap-7 shadow-sm card-3d">
            <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-xl overflow-hidden shrink-0 border border-white/15 bg-[#0F294A]">
              <img
                src="/src/assets/images/cert_emblem_3d_1797596206753.jpg"
                alt="Milliy sertifikat 3D medali"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 space-y-3">
              <div className="text-xs font-medium text-blue-300">
                A+ / A / B+ / B / C+ / C darajalar · PDF hujjat
              </div>
              <h2 className="font-display text-2xl font-bold text-white">
                MILLIY SERTIFIKAT sinovi
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Ona tili va Adabiyot alohida fanlar sifatida, shuningdek Matematika, Ingliz tili (Test + Speaking) va boshqa barcha fanlardan haqiqiy imtihon formatida sinov topshiring.
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate({ type: 'certificates' })}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>Sertifikat bo‘limiga o‘tish</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <span className="text-xs text-slate-400">
                  * Tayyorgarlik platformasining namunaviy sertifikati
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. ALL SUBJECTS GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
              Barcha imtihon fanlari ({subjects.length} ta)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Ona tili va Adabiyot alohida sahifalarga ajratilgan · Har safar savollar almashadi
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ type: 'subjects' })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Barchasini ko‘rish ({subjects.length})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {subjects.map((subject) => (
            <button
              key={subject.id}
              type="button"
              onClick={() => onNavigate({ type: 'subject-detail', slug: subject.slug })}
              className="group text-left bg-white border border-slate-200 rounded-xl p-5 hover:border-blue-400 hover:shadow-md transition-all card-3d cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <SubjectIcon3D subjectId={subject.id} size={46} />
                  <span className="text-xs font-medium text-slate-500 font-mono-num">
                    {subject.supportsEssay
                      ? 'Test + Esse'
                      : subject.supportsSpeaking
                      ? 'Test + Speaking'
                      : '30 savol · 5 daq'}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-[#0B1F3A] group-hover:text-blue-700 transition-colors">
                  {subject.name}
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {subject.shortDesc}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-700">
                <span>Fan sahifasiga kirish</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 7. HOW EXAM SYSTEM WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-8">
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Imtihon tizimi tartibi
          </h2>
          <div className="mt-6 grid sm:grid-cols-3 gap-8">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-[#0B1F3A]">01. Har testda yangi savollar</h3>
              <p className="text-sm text-slate-600">
                Har safar test yechganingizda savollar bazadan yangilanib, A, B, C, D variantlar aralashtirib beriladi.
              </p>
            </div>
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-[#0B1F3A]">02. 3D zaldagi jonli nazorat</h3>
              <p className="text-sm text-slate-600">
                O‘quvchilar imtihon zaliga kirishi va partada test ishlashi 3D jonli panelda aks etadi.
              </p>
            </div>
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-[#0B1F3A]">03. Tekshiruv va PDF sertifikat</h3>
              <p className="text-sm text-slate-600">
                Imtihon yakunida natijalar tekshirilib, xatolar tahlili va namunaviy PDF sertifikat taqdim etiladi.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
