import React, { useMemo, useState } from 'react';
import {
  Award,
  Camera,
  CheckCircle2,
  Download,
  Edit3,
  LogOut,
  MapPin,
  Save,
  TrendingUp,
} from 'lucide-react';
import { AppView, Certificate, ExamAttempt, Subject, User } from '../types';
import { makeAvatarDataUri } from '../services/db';
import { generateCertificatePdf } from '../utils/pdfCertificate';

interface ProfileViewProps {
  user: User | null;
  subjects: Subject[];
  attempts: ExamAttempt[];
  certificates: Certificate[];
  onUpdateProfile: (updates: {
    firstName: string;
    lastName: string;
    republic: string;
    city: string;
    district: string;
    village: string;
    avatarUrl: string;
  }) => void;
  onLogout: () => void;
  onNavigate: (view: AppView) => void;
  onOpenAuth: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  subjects,
  attempts,
  certificates,
  onUpdateProfile,
  onLogout,
  onNavigate,
  onOpenAuth,
}) => {
  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [republic, setRepublic] = useState(user?.republic || 'O‘zbekiston Respublikasi');
  const [city, setCity] = useState(user?.city || 'Toshkent shahri');
  const [district, setDistrict] = useState(user?.district || '');
  const [village, setVillage] = useState(user?.village || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [savedMsg, setSavedMsg] = useState('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const userAttempts = useMemo(
    () => (user ? attempts.filter((a) => a.userId === user.id) : []),
    [attempts, user]
  );

  const userCerts = useMemo(
    () => (user ? certificates.filter((c) => c.userId === user.id && !c.revoked) : []),
    [certificates, user]
  );

  const bestScore = userAttempts.length
    ? Math.max(...userAttempts.map((a) => a.percentage))
    : 0;
  const avgScore = userAttempts.length
    ? Math.round(userAttempts.reduce((acc, a) => acc + a.percentage, 0) / userAttempts.length)
    : 0;

  const subjectProgress = useMemo(() => {
    const map = new Map<string, { name: string; best: number; count: number }>();
    for (const a of userAttempts) {
      const curr = map.get(a.subjectId);
      if (!curr) {
        map.set(a.subjectId, { name: a.subjectName, best: a.percentage, count: 1 });
      } else {
        curr.best = Math.max(curr.best, a.percentage);
        curr.count += 1;
      }
    }
    return Array.from(map.values()).sort((a, b) => b.best - a.best);
  }, [userAttempts]);

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-5">
        <h1 className="font-display text-3xl font-extrabold text-[#0B1F3A]">
          Shaxsiy kabinet
        </h1>
        <p className="text-sm text-slate-600">
          Imtihonlar tarixingiz, eng yuqori natijalaringiz va namunaviy sertifikatlaringizni ko‘rish uchun tizimga kiring.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
        >
          Kirish / Ro‘yxatdan o‘tish
        </button>
      </div>
    );
  }

  const startEdit = () => {
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setRepublic(user.republic || 'O‘zbekiston Respublikasi');
    setCity(user.city || 'Toshkent shahri');
    setDistrict(user.district || '');
    setVillage(user.village || '');
    setAvatarUrl(user.avatarUrl);
    setSavedMsg('');
    setEditing(true);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 160;
        canvas.height = 160;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, 160, 160);
          setAvatarUrl(canvas.toDataURL('image/jpeg', 0.85));
        }
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) return;
    onUpdateProfile({
      firstName,
      lastName,
      republic,
      city,
      district,
      village,
      avatarUrl: avatarUrl || makeAvatarDataUri(`${firstName[0]}${lastName[0]}`),
    });
    setEditing(false);
    setSavedMsg('Profil ma’lumotlari saqlandi.');
  };

  const handleDownloadCert = async (cert: Certificate) => {
    setDownloadingId(cert.id);
    try {
      await generateCertificatePdf(cert);
    } finally {
      setDownloadingId(null);
    }
  };

  const colorPresets = ['#1D4ED8', '#0B1F3A', '#0284C7', '#1E40AF'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Top Profile Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <img
              src={editing ? avatarUrl : user.avatarUrl}
              alt={`${user.firstName} ${user.lastName}`}
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shadow-xs shrink-0"
            />
            <div>
              <div className="text-xs font-medium text-blue-700">
                {user.role === 'admin' ? 'Platforma administratori' : 'O‘quvchi kabineti'}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-0.5">
                {user.firstName} {user.lastName}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                <span>
                  {user.republic} · {user.city} · {user.district} · {user.village}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!editing && (
              <button
                type="button"
                onClick={startEdit}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
                <span>Profilni tahrirlash</span>
              </button>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 text-sm font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Chiqish</span>
            </button>
          </div>
        </div>

        {savedMsg && (
          <div className="mt-4 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
            {savedMsg}
          </div>
        )}

        {editing && (
          <form onSubmit={handleSave} className="mt-6 pt-6 border-t border-slate-200 space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Ism</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Familiya</label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">1. Respublika</label>
                <input
                  type="text"
                  required
                  value={republic}
                  onChange={(e) => setRepublic(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">2. Shahar</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">3. Tuman</label>
                <input
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">4. Qishloq / MFY</label>
                <input
                  type="text"
                  required
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                <Camera className="w-4 h-4 text-blue-700" />
                <span>Profil rasmini yuklash</span>
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Yoki rangli avatar:</span>
                {colorPresets.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() =>
                      setAvatarUrl(
                        makeAvatarDataUri(`${firstName[0] || 'M'}${lastName[0] || 'T'}`, hex)
                      )
                    }
                    className="w-7 h-7 rounded-lg border border-slate-300 cursor-pointer"
                    style={{ backgroundColor: hex }}
                    aria-label="Avatar rangini tanlash"
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Saqlash</span>
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Bekor qilish
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Personal Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500 font-medium">Eng yuqori natija</div>
          <div className="mt-2 font-display text-3xl font-bold text-blue-700 font-mono-num">
            {bestScore}%
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500 font-medium">O‘rtacha natija</div>
          <div className="mt-2 font-display text-3xl font-bold text-[#0B1F3A] font-mono-num">
            {avgScore}%
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500 font-medium">Topshirilgan imtihonlar</div>
          <div className="mt-2 font-display text-3xl font-bold text-[#0B1F3A] font-mono-num">
            {userAttempts.length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500 font-medium">Olingan sertifikatlar</div>
          <div className="mt-2 font-display text-3xl font-bold text-blue-700 font-mono-num">
            {userCerts.length}
          </div>
        </div>
      </div>

      {/* Progress Tracking + Certificates Split */}
      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Fanlar kesimidagi natijalar
            </h2>
            <TrendingUp className="w-5 h-5 text-blue-700" />
          </div>

          {subjectProgress.length === 0 ? (
            <div className="text-sm text-slate-500 py-4">
              Natijalarni kuzatish uchun kamida bitta fan bo‘yicha imtihon topshiring.
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => onNavigate({ type: 'subjects' })}
                  className="text-blue-700 font-semibold underline cursor-pointer"
                >
                  Fanlarga o‘tish
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {subjectProgress.map((sp) => (
                <div key={sp.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0B1F3A]">{sp.name}</span>
                    <span className="font-mono-num text-slate-600">
                      Eng yuqori: <strong className="text-blue-700">{sp.best}%</strong> · {sp.count} ta test
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-700 rounded-full transition-all duration-300"
                      style={{ width: `${sp.best}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="pt-2 text-xs text-slate-500">
                Jami {subjects.length} ta fan mavjud
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Olingan namunaviy sertifikatlar
            </h2>
            <Award className="w-5 h-5 text-blue-700" />
          </div>

          {userCerts.length === 0 ? (
            <div className="p-6 border border-dashed border-slate-300 rounded-xl text-center space-y-3">
              <p className="text-sm text-slate-600">
                Hali namunaviy sertifikat olmadingiz. Milliy sertifikat bo‘limidan sinov topshiring.
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ type: 'certificates' })}
                className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                Sertifikat bo‘limiga o‘tish
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {userCerts.map((cert) => (
                <div
                  key={cert.id}
                  className="py-3.5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-display font-bold text-[#0B1F3A] text-sm">
                      {cert.subjectName} · {cert.grade} daraja
                    </div>
                    <div className="text-xs text-slate-500 font-mono-num">
                      {cert.serialNumber} · {cert.scorePoints}/75 ball ({cert.percentage}%) ·{' '}
                      {new Date(cert.issuedAt).toLocaleDateString('uz-UZ')}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={downloadingId === cert.id}
                    onClick={() => handleDownloadCert(cert)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B1F3A] hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{downloadingId === cert.id ? 'Yuklanmoqda...' : 'PDF'}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Exam History Table */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
          Topshirilgan imtihonlar tarixi
        </h2>

        {userAttempts.length === 0 ? (
          <div className="py-6 text-sm text-slate-500">
            Hali birorta imtihon topshirilmagan.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 pr-4 font-semibold">Fan / Imtihon</th>
                  <th className="py-3 px-4 font-semibold">Sana</th>
                  <th className="py-3 px-4 font-semibold">To‘g‘ri</th>
                  <th className="py-3 px-4 font-semibold">Natija</th>
                  <th className="py-3 px-4 font-semibold">Vaqt</th>
                  <th className="py-3 pl-4 font-semibold text-right">Harakat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {userAttempts.map((att) => {
                  const m = String(Math.floor(att.timeSpentSeconds / 60)).padStart(2, '0');
                  const s = String(att.timeSpentSeconds % 60).padStart(2, '0');
                  return (
                    <tr key={att.id} className="hover:bg-slate-50/80">
                      <td className="py-3.5 pr-4">
                        <div className="font-semibold text-[#0B1F3A]">{att.subjectName}</div>
                        <div className="text-xs text-slate-500">{att.examTitle}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 font-mono-num">
                        {new Date(att.createdAt).toLocaleDateString('uz-UZ')}
                      </td>
                      <td className="py-3.5 px-4 font-mono-num text-slate-700">
                        {att.correctCount}/{att.totalQuestions}
                      </td>
                      <td className="py-3.5 px-4 font-mono-num font-bold text-blue-700">
                        {att.percentage}% ({att.scorePoints} ball)
                      </td>
                      <td className="py-3.5 px-4 font-mono-num text-xs text-slate-600">
                        {m}:{s}
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() => onNavigate({ type: 'results', attemptId: att.id })}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Tahlil</span>
                        </button>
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
