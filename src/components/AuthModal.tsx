import React, { useState } from 'react';
import { X, LogIn, UserPlus, ShieldCheck, GraduationCap } from 'lucide-react';
import { dbService } from '../services/db';
import { User } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [mode, setMode] = useState<'quick' | 'register' | 'login'>('quick');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [republic, setRepublic] = useState('O‘zbekiston Respublikasi');
  const [city, setCity] = useState('Toshkent shahri');
  const [district, setDistrict] = useState('');
  const [village, setVillage] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'quick') {
      if (!firstName.trim() || !lastName.trim() || !district.trim() || !village.trim()) {
        setError('Ism, familiya va 4 ta hudud maydonini (Respublika, Shahar, Tuman, Qishloq) to‘liq kiriting.');
        return;
      }
      const user = dbService.quickRegisterByName({
        firstName,
        lastName,
        republic,
        city,
        district,
        village,
      });
      onSuccess(user);
      onClose();
      return;
    }

    if (mode === 'login') {
      const res = dbService.login(email, password);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onSuccess(res.user);
      onClose();
      return;
    }

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      password.length < 4 ||
      !district.trim() ||
      !village.trim()
    ) {
      setError('Barcha maydonlarni to‘ldiring (parol kamida 4 ta belgi).');
      return;
    }

    const res = dbService.register({
      firstName,
      lastName,
      email,
      password,
      republic,
      city,
      district,
      village,
    });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onSuccess(res.user);
    onClose();
  };

  const handleQuickDemo = (role: 'student' | 'admin') => {
    const user = dbService.quickLogin(role);
    onSuccess(user);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden my-auto">
        <div className="bg-[#0B1F3A] px-6 py-5 flex items-center justify-between text-white">
          <div>
            <h2 className="font-display text-xl font-bold">
              {mode === 'quick'
                ? 'Tezkor kirish (Ism, Familiya va Manzil)'
                : mode === 'login'
                ? 'Hisobga kirish'
                : 'To‘liq ro‘yxatdan o‘tish'}
            </h2>
            <p className="text-xs text-blue-200 mt-0.5">
              MILLIY TEST PRO shaxsiy kabineti
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Segmented switcher */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setMode('quick');
                setError('');
              }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'quick' ? 'bg-white text-[#0B1F3A] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ism bilan
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'register' ? 'bg-white text-[#0B1F3A] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ro‘yxat
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'login' ? 'bg-white text-[#0B1F3A] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Kirish
            </button>
          </div>

          {error && (
            <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {(mode === 'quick' || mode === 'register') && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ism</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Ismingiz"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Familiya</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Familiyangiz"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>
              </div>
            )}

            {(mode === 'login' || mode === 'register') && (
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Elektron pochta</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="azizbek@milliytest.uz"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Parol</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>
              </div>
            )}

            {(mode === 'quick' || mode === 'register') && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">1. Respublika</label>
                  <select
                    value={republic}
                    onChange={(e) => setRepublic(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    <option>O‘zbekiston Respublikasi</option>
                    <option>Qoraqalpog‘iston Respublikasi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">2. Shahar / Viloyat</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">3. Tuman</label>
                  <input
                    type="text"
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="Masalan: Yunusobod tumani"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">4. Qishloq / MFY</label>
                  <input
                    type="text"
                    required
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder="Masalan: Bog‘ishamol qishlog‘i"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors cursor-pointer"
            >
              {mode === 'login' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              <span>
                {mode === 'quick'
                  ? 'Ro‘yxatdan o‘tib boshlash'
                  : mode === 'login'
                  ? 'Kirish'
                  : 'Hisob yaratish'}
              </span>
            </button>
          </form>

          <div className="pt-4 border-t border-slate-200">
            <p className="text-xs text-slate-500 mb-2.5 font-medium">Tezkor demo kirish:</p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleQuickDemo('student')}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <GraduationCap className="w-4 h-4 text-blue-700" />
                <span>O‘quvchi kirishi</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('admin')}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#0B1F3A]" />
                <span>Admin kirishi</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
