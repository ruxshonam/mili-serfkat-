import React, { useState } from 'react';
import {
  Activity,
  Award,
  CheckCircle2,
  Clock,
  DoorOpen,
  Monitor,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { ActiveExamSession, ExamAttempt, User } from '../types';
import { makeAvatarDataUri } from '../services/db';

interface LiveMonitoringViewProps {
  users: User[];
  activeSessions: ActiveExamSession[];
  attempts: ExamAttempt[];
  onQuickRegisterStudent: (payload: {
    firstName: string;
    lastName: string;
    republic: string;
    city: string;
    district: string;
    village: string;
  }) => void;
  embedded?: boolean;
  onOpenFullPanel?: () => void;
}

export const LiveMonitoringView: React.FC<LiveMonitoringViewProps> = ({
  users,
  activeSessions,
  attempts,
  onQuickRegisterStudent,
  embedded = false,
  onOpenFullPanel,
}) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [republic, setRepublic] = useState('O‘zbekiston Respublikasi');
  const [city, setCity] = useState('Toshkent shahri');
  const [district, setDistrict] = useState('');
  const [village, setVillage] = useState('');
  const [hallFilter, setHallFilter] = useState<'all' | 'certificate' | 'practice'>('all');

  const studentUsers = users.filter((u) => u.role === 'student');

  const filteredSessions = activeSessions.filter((s) =>
    hallFilter === 'all' ? true : s.mode === hallFilter
  );
  const enteringPractice = filteredSessions.filter(
    (s) => s.stage === 'entering' && s.mode === 'practice'
  );
  const enteringCertificate = filteredSessions.filter(
    (s) => s.stage === 'entering' && s.mode === 'certificate'
  );
  const seatedSessions = filteredSessions.filter((s) => s.stage === 'seated');

  const deskSlots = [1, 2, 3, 4, 5, 6].map((deskNo) => {
    const occupant =
      seatedSessions.find((s) => s.deskNumber === deskNo) ||
      seatedSessions[deskNo - 1] ||
      null;
    // Avoid duplicating the same student across desks if fallback index hits
    const exactOccupant = seatedSessions.find((s) => s.deskNumber === deskNo) || null;
    return { deskNo, occupant: exactOccupant || (deskNo <= seatedSessions.length && !seatedSessions.some((s) => s.deskNumber === deskNo) ? occupant : null) };
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !district.trim() || !village.trim()) return;
    onQuickRegisterStudent({ firstName, lastName, republic, city, district, village });
    setFirstName('');
    setLastName('');
    setDistrict('');
    setVillage('');
  };

  const formatTimeAgo = (iso: string) => {
    const diffMins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
    if (diffMins === 0) return 'Hozirgina';
    if (diffMins < 60) return `${diffMins} daq oldin`;
    const hrs = Math.floor(diffMins / 60);
    if (hrs < 24) return `${hrs} soat oldin`;
    return new Date(iso).toLocaleDateString('uz-UZ');
  };

  const content = (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-blue-700">
            3D Jonli imtihon zali · {studentUsers.length} ta ro‘yxatda · {activeSessions.length} ta zalda
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-1">
            3D Jonli imtihon va Milliy sertifikat paneli
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'certificate', 'practice'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setHallFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border ${
                hallFilter === f
                  ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-blue-400'
              }`}
            >
              {f === 'all'
                ? 'Barcha zallar'
                : f === 'certificate'
                ? 'Milliy sertifikat zali'
                : 'Oddiy imtihon zali'}
            </button>
          ))}

          {embedded && onOpenFullPanel && (
            <button
              type="button"
              onClick={onOpenFullPanel}
              className="ml-2 text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              To‘liq 3D panel →
            </button>
          )}
        </div>
      </div>

      {/* Quick Inline 4-part Location Student Registration Bar when in full panel */}
      {!embedded && (
        <form
          onSubmit={handleAdd}
          className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
        >
          <div className="text-sm font-display font-bold text-[#0B1F3A]">
            Yangi o‘quvchini ro‘yxatdan o‘tkazish (Ism-familiya + 4 ta hudud)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Ism</label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Jasurbek"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Familiya</label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Mahmudov"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">1. Respublika</label>
              <select
                value={republic}
                onChange={(e) => setRepublic(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>O‘zbekiston Respublikasi</option>
                <option>Qoraqalpog‘iston Respublikasi</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">2. Shahar</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>Toshkent shahri</option>
                <option>Samarqand shahri</option>
                <option>Farg‘ona shahri</option>
                <option>Andijon shahri</option>
                <option>Namangan shahri</option>
                <option>Buxoro shahri</option>
                <option>Urganch shahri</option>
                <option>Qarshi shahri</option>
                <option>Nukus shahri</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">3. Tuman</label>
              <input
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="Yunusobod tumani"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">4. Qishloq</label>
              <input
                type="text"
                required
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder="Bog‘ishamol"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Ro‘yxatdan o‘tkazish</span>
          </button>
        </form>
      )}

      {/* 3D EXAM HALL STAGE: ENTERING GATES + SEATED 3D DESKS */}
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-xl space-y-6 perspective-stage overflow-hidden">
        {/* Two 3D Entrance Portals */}
        <div className="grid md:grid-cols-2 gap-5">
          {/* Gate 1: Oddiy Imtihon Kirish Yo'lagi */}
          <div className="bg-[#0F294A] border border-blue-400/25 rounded-2xl p-5 space-y-3 tilt-3d">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-blue-600/30 border border-blue-400/40 flex items-center justify-center">
                  <DoorOpen className="w-5 h-5 text-blue-300" />
                </div>
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-white">
                    Oddiy imtihon zaliga kirish
                  </h3>
                  <p className="text-[11px] text-blue-200">Kirib kelayotgan o‘quvchilar yo‘lagi</p>
                </div>
              </div>
              <span className="font-mono-num text-xs font-bold text-blue-300">
                {enteringPractice.length} nafar
              </span>
            </div>

            {enteringPractice.length === 0 ? (
              <div className="text-xs text-slate-400 py-2">
                Kirish yo‘lagi bo‘sh — o‘quvchilar partalarga joylashgan.
              </div>
            ) : (
              <div className="space-y-2">
                {enteringPractice.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-3 bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5 animate-walk-3d"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={s.avatarUrl || makeAvatarDataUri(s.studentName)}
                        alt={s.studentName}
                        className="w-8 h-8 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{s.studentName}</div>
                        <div className="text-[11px] text-blue-200 truncate">
                          {s.subjectName} · {s.deskNumber}-partaga kirmoqda →
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono-num text-sky-300 shrink-0">Kirishda</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Gate 2: Milliy Sertifikat Kirish Yo'lagi */}
          <div className="bg-[#0F294A] border border-sky-400/30 rounded-2xl p-5 space-y-3 tilt-3d">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-sky-500/25 border border-sky-400/40 flex items-center justify-center">
                  <Award className="w-5 h-5 text-sky-300" />
                </div>
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-white">
                    Milliy sertifikat imtihoniga kirish
                  </h3>
                  <p className="text-[11px] text-sky-200">Rasmiy nazorat eshigidan o‘tayotganlar</p>
                </div>
              </div>
              <span className="font-mono-num text-xs font-bold text-sky-300">
                {enteringCertificate.length} nafar
              </span>
            </div>

            {enteringCertificate.length === 0 ? (
              <div className="text-xs text-slate-400 py-2">
                Hozirda sertifikat zaliga kirib kelayotganlar barcha partalarga joylashgan.
              </div>
            ) : (
              <div className="space-y-2">
                {enteringCertificate.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-3 bg-white/10 border border-sky-300/25 rounded-xl px-3.5 py-2.5 animate-walk-3d"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={s.avatarUrl || makeAvatarDataUri(s.studentName)}
                        alt={s.studentName}
                        className="w-8 h-8 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{s.studentName}</div>
                        <div className="text-[11px] text-sky-200 truncate">
                          {s.subjectName} · {s.deskNumber}-partaga kirmoqda →
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono-num text-emerald-300 shrink-0">Kirishda</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 3D Isometric Desk Grid (Partalarda o'tirib test ishlayotganlar) */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base sm:text-lg font-bold text-white">
              3D Imtihon zali — Partalarda test ishlayotgan o‘quvchilar
            </h3>
            <span className="font-mono-num text-xs text-blue-300">
              Band partalar: {seatedSessions.length} / 6
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 hall-3d-floor pb-2">
            {deskSlots.map(({ deskNo, occupant }) => {
              const pct = occupant
                ? Math.round((occupant.answeredCount / Math.max(1, occupant.totalQuestions)) * 100)
                : 0;
              return (
                <div
                  key={deskNo}
                  className={`desk-3d rounded-2xl p-4 border transition-all ${
                    occupant
                      ? 'bg-white text-slate-900 border-blue-300'
                      : 'bg-white/5 text-slate-400 border-white/15'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200/60">
                    <span
                      className={`font-mono-num text-xs font-bold ${
                        occupant ? 'text-blue-700' : 'text-slate-400'
                      }`}
                    >
                      PARTA #{deskNo}
                    </span>
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                      <Monitor className={`w-3.5 h-3.5 ${occupant ? 'text-blue-600' : 'text-slate-500'}`} />
                      <span>
                        {occupant
                          ? occupant.mode === 'certificate'
                            ? 'Milliy sertifikat'
                            : 'Oddiy imtihon'
                          : 'Bo‘sh o‘rin'}
                      </span>
                    </div>
                  </div>

                  {occupant ? (
                    <div className="pt-3 space-y-2.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={occupant.avatarUrl || makeAvatarDataUri(occupant.studentName)}
                          alt={occupant.studentName}
                          className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-display font-bold text-sm text-[#0B1F3A] truncate">
                            {occupant.studentName}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {occupant.subjectName} · {occupant.region}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-mono-num">
                          <span className="text-slate-600">Test ishlanmoqda</span>
                          <span className="font-bold text-blue-700">
                            {occupant.answeredCount} / {occupant.totalQuestions} savol
                          </span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full transition-all duration-300"
                            style={{ width: `${Math.max(8, pct)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="py-5 text-center text-xs text-slate-400">
                      Keyingi o‘quvchi kirishi kutilmoqda
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* LOWER SPLIT: REGISTERED STUDENTS WITH 4-PART LOCATION + SOLVED TESTS FEED */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Column 1: Registered Students with 4-part location */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                  Ro‘yxatdan o‘tayotgan o‘quvchilar
                </h3>
                <p className="text-xs text-slate-500">Respublika · Shahar · Tuman · Qishloq</p>
              </div>
            </div>
            <span className="font-mono-num text-xs font-bold text-blue-700">
              {studentUsers.length} nafar
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {(embedded ? studentUsers.slice(0, 5) : studentUsers).map((u) => {
              const userTestCount = attempts.filter((a) => a.userId === u.id).length;
              return (
                <div key={u.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={u.avatarUrl || makeAvatarDataUri(`${u.firstName[0]}${u.lastName[0]}`)}
                      alt={u.firstName}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#0B1F3A] truncate">
                        {u.firstName} {u.lastName}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {u.republic} · {u.city} · {u.district} · {u.village}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-semibold text-emerald-700 font-mono-num">
                      {userTestCount} ta test
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono-num">
                      {formatTimeAgo(u.createdAt)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Column 2: Testlar ishlab chiqilishi va yakunlangan natijalar */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#0B1F3A] text-white flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                  Testlar ishlab chiqilishi va yakunlangan natijalar
                </h3>
                <p className="text-xs text-slate-500">So‘nggi topshirilgan haqiqiy imtihonlar</p>
              </div>
            </div>
            <span className="font-mono-num text-xs font-bold text-[#0B1F3A]">
              {attempts.length} ta jami
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {(embedded ? attempts.slice(0, 5) : attempts.slice(0, 10)).map((att) => (
              <div key={att.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[#0B1F3A] truncate">
                      {att.userName}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {att.subjectName} · {att.examTitle}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono-num text-xs font-bold text-blue-700">
                    {att.scorePoints} ball ({att.percentage}%)
                  </div>
                  <div className="text-[11px] text-slate-500 flex items-center justify-end gap-1 font-mono-num">
                    <Clock className="w-3 h-3" />
                    <span>{formatTimeAgo(att.createdAt)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {content}
    </div>
  );
};
