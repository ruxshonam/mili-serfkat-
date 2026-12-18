import React, { useState } from 'react';
import { Download, Eye, FileText, Info, Mic, Play, ShieldAlert } from 'lucide-react';
import { AppView, Certificate, Subject, User } from '../types';
import { generateCertificatePdf } from '../utils/pdfCertificate';
import { CertificatePreviewCard } from './CertificatePreviewCard';
import { SubjectIcon3D } from './SubjectIcon3D';

interface CertificateCenterViewProps {
  subjects: Subject[];
  certificates: Certificate[];
  user: User | null;
  onNavigate: (view: AppView) => void;
  onOpenAuth: () => void;
}

export const CertificateCenterView: React.FC<CertificateCenterViewProps> = ({
  subjects,
  certificates,
  user,
  onNavigate,
  onOpenAuth,
}) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(subjects[0]?.id || 'matematika');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [previewCert, setPreviewCert] = useState<Certificate | null>(null);

  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId) || subjects[0];
  const userCerts = user
    ? certificates.filter((c) => c.userId === user.id && !c.revoked)
    : [];

  const activePreview = previewCert || userCerts[0] || null;

  const handleDownload = async (cert: Certificate) => {
    setDownloadingId(cert.id);
    try {
      await generateCertificatePdf(cert);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      {/* Hero Banner */}
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-7 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-4">
          <div className="text-xs font-medium text-blue-300">
            MILLIY TEST PRO · Namunaviy baholash tizimi
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            MILLIY SERTIFIKAT bo‘limi
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
            Tanlangan fan bo‘yicha 30 ta savoldan iborat 5 daqiqalik sertifikat sinovini, shuningdek Ona tili va Adabiyot Esse hamda Ingliz tili Speaking sinovlarini topshiring. Natijangizga ko‘ra A, B yoki C darajalar beriladi va shaxsiy PDF sertifikat shakllantiriladi.
          </p>

          <div className="flex items-start gap-2.5 bg-white/10 border border-white/15 rounded-xl p-3.5 text-xs text-blue-100 max-w-2xl">
            <ShieldAlert className="w-4 h-4 text-blue-300 shrink-0 mt-0.5" />
            <span>
              <strong>Muhim eslatma:</strong> Ushbu bo‘limda beriladigan sertifikat haqiqiy davlat sertifikati emas, faqat tayyorgarlik platformasining namunaviy sertifikatidir.
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 flex justify-center">
          <div className="w-52 h-52 rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-[#0F294A]">
            <img
              src="/src/assets/images/cert_emblem_3d_1797596206753.jpg"
              alt="Milliy sertifikat 3D medali"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Start Certificate Exam + Grading Rubric Split */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
              Sertifikat sinovini boshlash
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Sinov topshirmoqchi bo‘lgan faningizni tanlang:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {subjects.map((subj) => {
              const active = subj.id === selectedSubjectId;
              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => setSelectedSubjectId(subj.id)}
                  className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                    active
                      ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-600/20'
                      : 'bg-white border-slate-200 hover:border-blue-300'
                  }`}
                >
                  <SubjectIcon3D subjectId={subj.id} size={40} />
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm text-[#0B1F3A] truncate">
                      {subj.name}
                    </div>
                    <div className="text-xs text-slate-500 font-mono-num">
                      {subj.supportsEssay
                        ? 'Test + Esse'
                        : subj.supportsSpeaking
                        ? 'Test + Speaking'
                        : '30 savol · 5 daq'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
            <div className="text-sm text-slate-600">
              Tanlangan fan: <strong className="text-[#0B1F3A]">{selectedSubject?.name}</strong>
            </div>

            {user ? (
              <div className="flex flex-wrap items-center gap-2.5">
                {(selectedSubject?.id === 'ona-tili' || selectedSubject?.id === 'adabiyot') && (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({
                        type: 'essay',
                        subjectId: selectedSubject.id === 'adabiyot' ? 'adabiyot' : 'ona-tili',
                      })
                    }
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-blue-600 text-blue-700 hover:bg-blue-50 text-xs font-semibold cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Esse topshirish</span>
                  </button>
                )}

                {selectedSubject?.id === 'ingliz-tili' && (
                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'speaking' })}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                    <span>Speaking sinovi</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    selectedSubject &&
                    onNavigate({
                      type: 'exam',
                      subjectId: selectedSubject.id,
                      mode: 'certificate',
                      examTitle: `${selectedSubject.name} — Milliy sertifikat sinovi`,
                    })
                  }
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>Sertifikat testini boshlash</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B1F3A] hover:bg-blue-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Ism-familiya bilan kirib boshlash</span>
              </button>
            )}
          </div>
        </div>

        {/* Grading Rubric Card */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
              Namunaviy baholash shkalasi
            </h2>
            <Info className="w-5 h-5 text-blue-700" />
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Natijalar 75 ballik tizim va foiz ko‘rsatkichi asosida quyidagi darajalarga ajratiladi:
          </p>

          <div className="divide-y divide-slate-100 text-sm">
            <div className="py-3.5 flex items-center justify-between">
              <div>
                <div className="font-display font-bold text-[#0B1F3A]">A+ / A daraja (A’lo)</div>
                <div className="text-xs text-slate-500">Yuqori akademik tayyorgarlik</div>
              </div>
              <div className="text-right font-mono-num">
                <div className="font-bold text-blue-700">85% – 100%</div>
                <div className="text-xs text-slate-500">63.8 – 75.0 ball</div>
              </div>
            </div>

            <div className="py-3.5 flex items-center justify-between">
              <div>
                <div className="font-display font-bold text-[#0B1F3A]">B+ / B daraja (Yaxshi)</div>
                <div className="text-xs text-slate-500">Mustahkam tayyorgarlik darajasi</div>
              </div>
              <div className="text-right font-mono-num">
                <div className="font-bold text-sky-700">70% – 84%</div>
                <div className="text-xs text-slate-500">52.5 – 63.7 ball</div>
              </div>
            </div>

            <div className="py-3.5 flex items-center justify-between">
              <div>
                <div className="font-display font-bold text-[#0B1F3A]">C+ / C daraja (Qoniqarli)</div>
                <div className="text-xs text-slate-500">Boshlang‘ich sertifikat chegarasi</div>
              </div>
              <div className="text-right font-mono-num">
                <div className="font-bold text-emerald-700">55% – 69%</div>
                <div className="text-xs text-slate-500">41.3 – 52.4 ball</div>
              </div>
            </div>

            <div className="py-3.5 flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-600">55% dan past natija</div>
                <div className="text-xs text-slate-500">Sertifikat berilmaydi</div>
              </div>
              <div className="text-right font-mono-num text-xs text-slate-500">
                Qayta urinish
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Visual Certificate Preview */}
      {activePreview && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
            Sertifikat ko‘rinishi (Jonli namuna)
          </h2>
          <CertificatePreviewCard
            certificate={activePreview}
            onDownload={handleDownload}
            downloading={downloadingId === activePreview.id}
          />
        </div>
      )}

      {/* Earned Certificates Gallery */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
              Sizning namunaviy sertifikatlaringiz
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Har bir muvaffaqiyatli sinovdan so‘ng PDF hujjatni yuklab olishingiz mumkin
            </p>
          </div>
          {user && (
            <span className="font-mono-num text-sm font-bold text-blue-700">
              Jami: {userCerts.length} ta
            </span>
          )}
        </div>

        {!user ? (
          <div className="p-8 text-center border border-dashed border-slate-300 rounded-xl space-y-3">
            <p className="text-sm text-slate-600">
              Sertifikatlaringizni ko‘rish va yuklab olish uchun ism-familiyangiz bilan tizimga kiring.
            </p>
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              Ro‘yxatdan o‘tish / Kirish
            </button>
          </div>
        ) : userCerts.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-slate-300 rounded-xl text-sm text-slate-600">
            Sizda hozircha namunaviy sertifikatlar yo‘q. Yuqoridan fan tanlab sertifikat sinovini topshiring!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {userCerts.map((cert) => (
              <div
                key={cert.id}
                className="border border-slate-200 rounded-xl p-5 bg-slate-50/70 flex flex-col justify-between space-y-4 card-3d"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#0B1F3A] text-white flex items-center justify-center font-display font-extrabold text-sm">
                      {cert.grade}
                    </div>
                    <span className="font-mono-num text-xs text-slate-500">
                      {cert.serialNumber}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                      {cert.subjectName}
                    </h3>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {cert.studentName}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 text-xs">
                    <div>
                      <span className="text-slate-500">Ball:</span>{' '}
                      <strong className="font-mono-num text-[#0B1F3A]">{cert.scorePoints}/75</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Natija:</span>{' '}
                      <strong className="font-mono-num text-blue-700">{cert.percentage}%</strong>
                    </div>
                    <div className="col-span-2 text-slate-500">
                      Sana: {new Date(cert.issuedAt).toLocaleDateString('uz-UZ')}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewCert(cert)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Ko‘rish</span>
                  </button>
                  <button
                    type="button"
                    disabled={downloadingId === cert.id}
                    onClick={() => handleDownload(cert)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{downloadingId === cert.id ? 'Yuklanmoqda...' : 'PDF'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
