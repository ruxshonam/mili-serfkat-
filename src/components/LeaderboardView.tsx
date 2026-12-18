import React, { useMemo, useState } from 'react';
import { Medal, Trophy } from 'lucide-react';
import { dbService } from '../services/db';
import { Subject, User } from '../types';

interface LeaderboardViewProps {
  subjects: Subject[];
  currentUser: User | null;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  subjects,
  currentUser,
}) => {
  const [period, setPeriod] = useState<'monthly' | 'all'>('monthly');
  const [subjectId, setSubjectId] = useState<string>('all');

  const topTen = useMemo(
    () => dbService.getLeaderboard({ period, subjectId }),
    [period, subjectId]
  );

  const topThree = topTen.slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header Banner */}
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-7 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-4">
          <div className="text-xs font-medium text-blue-300">
            MILLIY TEST PRO · Respublika o‘quvchilari natijalari
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            TOP 10 O‘quvchilar Reytingi
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
            Eng yuqori ball to‘plagan o‘quvchilar ro‘yxati. Oylik va umumiy reytingni hamda har bir fan bo‘yicha yetakchilarni kuzatib boring.
          </p>
        </div>

        <div className="lg:col-span-4 flex justify-center">
          <div className="w-44 h-44 rounded-2xl overflow-hidden border border-white/15 bg-[#0F294A] shadow-2xl">
            <img
              src="/src/assets/images/trophy_leaderboard_3d_1797596208284.jpg"
              alt="TOP 10 reyting kubogi"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200 self-start">
          <button
            type="button"
            onClick={() => setPeriod('monthly')}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              period === 'monthly'
                ? 'bg-white text-[#0B1F3A] shadow-xs'
                : 'text-slate-600 hover:text-[#0B1F3A]'
            }`}
          >
            Oylik reyting
          </button>
          <button
            type="button"
            onClick={() => setPeriod('all')}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              period === 'all'
                ? 'bg-white text-[#0B1F3A] shadow-xs'
                : 'text-slate-600 hover:text-[#0B1F3A]'
            }`}
          >
            Umumiy reyting
          </button>
        </div>

        <select
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-blue-700"
        >
          <option value="all">Barcha fanlar bo‘yicha</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Top 3 Cards */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {topThree.map((entry, idx) => {
            const rank = idx + 1;
            const isFirst = rank === 1;
            return (
              <div
                key={entry.userId}
                className={`rounded-2xl p-6 border card-3d flex flex-col justify-between space-y-4 ${
                  isFirst
                    ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                    : 'bg-white text-[#0B1F3A] border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-display text-sm font-extrabold flex items-center gap-1.5 ${
                      isFirst ? 'text-blue-300' : 'text-blue-700'
                    }`}
                  >
                    {isFirst ? <Trophy className="w-4 h-4" /> : <Medal className="w-4 h-4" />}
                    <span>{rank}-o‘rin</span>
                  </span>
                  <span
                    className={`font-mono-num text-xs font-semibold ${
                      isFirst ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {entry.examsCount} ta imtihon
                  </span>
                </div>

                <div className="flex items-center gap-3.5">
                  <img
                    src={entry.avatarUrl}
                    alt={entry.userName}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover border border-white/20 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-display font-bold text-lg truncate">
                      {entry.userName}
                    </div>
                    <div className={`text-xs truncate ${isFirst ? 'text-slate-300' : 'text-slate-500'}`}>
                      {entry.region} · {entry.latestSubject}
                    </div>
                  </div>
                </div>

                <div
                  className={`pt-3 border-t flex items-center justify-between text-xs ${
                    isFirst ? 'border-white/15' : 'border-slate-100'
                  }`}
                >
                  <div>
                    <span className={isFirst ? 'text-slate-300' : 'text-slate-500'}>Eng yuqori:</span>{' '}
                    <strong className="font-mono-num text-sm">{entry.bestScorePoints} ball</strong>
                  </div>
                  <div className="font-mono-num font-bold text-sm">
                    {entry.bestPercentage}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full TOP 10 Table */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 overflow-hidden">
        <h2 className="font-display text-lg font-bold text-[#0B1F3A] mb-4">
          TOP 10 jadval ({period === 'monthly' ? 'Joriy oy' : 'Barcha vaqt'})
        </h2>

        {topTen.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">
            Tanlangan filtr bo‘yicha hali natijalar mavjud emas.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 pr-4 font-semibold">O‘rin</th>
                  <th className="py-3 px-4 font-semibold">O‘quvchi</th>
                  <th className="py-3 px-4 font-semibold">Asosiy fan</th>
                  <th className="py-3 px-4 font-semibold">Imtihonlar</th>
                  <th className="py-3 px-4 font-semibold">Eng yuqori ball</th>
                  <th className="py-3 pl-4 font-semibold text-right">Jami ball</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topTen.map((row, idx) => {
                  const isMe = currentUser?.id === row.userId;
                  return (
                    <tr
                      key={row.userId}
                      className={isMe ? 'bg-blue-50/70' : 'hover:bg-slate-50/70'}
                    >
                      <td className="py-3.5 pr-4 font-mono-num font-bold text-[#0B1F3A]">
                        #{idx + 1}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={row.avatarUrl}
                            alt={row.userName}
                            referrerPolicy="no-referrer"
                            className="w-8 h-8 rounded-lg object-cover shrink-0"
                          />
                          <div>
                            <div className="font-semibold text-[#0B1F3A]">
                              {row.userName} {isMe && '(Siz)'}
                            </div>
                            <div className="text-xs text-slate-500">{row.region}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">{row.latestSubject}</td>
                      <td className="py-3.5 px-4 font-mono-num text-slate-700">
                        {row.examsCount} ta
                      </td>
                      <td className="py-3.5 px-4 font-mono-num font-bold text-blue-700">
                        {row.bestScorePoints} ({row.bestPercentage}%)
                      </td>
                      <td className="py-3.5 pl-4 text-right font-mono-num font-bold text-[#0B1F3A]">
                        {row.totalPoints}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
