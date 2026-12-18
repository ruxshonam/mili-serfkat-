import React from 'react';
import { Award, Download } from 'lucide-react';
import { Certificate } from '../types';

interface CertificatePreviewCardProps {
  certificate: Certificate;
  onDownload: (cert: Certificate) => void;
  downloading?: boolean;
}

export const CertificatePreviewCard: React.FC<CertificatePreviewCardProps> = ({
  certificate,
  onDownload,
  downloading = false,
}) => {
  const issuedDate = new Date(certificate.issuedAt).toLocaleDateString('uz-UZ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="bg-white border-2 border-[#0B1F3A] rounded-2xl p-2 shadow-lg">
      <div className="border border-blue-700/40 rounded-xl p-6 sm:p-8 bg-gradient-to-br from-white via-slate-50 to-blue-50/40 space-y-6">
        {/* Top Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="flex items-center gap-3.5">
            <img
              src="/src/assets/images/cert_emblem_3d_1797596206753.jpg"
              alt="Milliy Test Pro muhri"
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
            />
            <div>
              <div className="text-[11px] font-bold tracking-wider text-blue-700">
                MILLIY TEST PRO · TA’LIM PLATFORMASI
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#0B1F3A]">
                NAMUNAVIY MILLIY SERTIFIKAT
              </h3>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <div className="font-mono-num text-xs font-bold text-slate-500">
              Seriya: {certificate.serialNumber}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">{issuedDate}</div>
          </div>
        </div>

        {/* Recipient */}
        <div className="text-center space-y-1.5 py-2">
          <div className="text-xs font-medium text-slate-500">
            Ushbu namunaviy sertifikat muvaffaqiyatli natija uchun taqdim etiladi:
          </div>
          <div className="font-display text-2xl sm:text-4xl font-extrabold text-[#0B1F3A]">
            {certificate.studentName}
          </div>
        </div>

        {/* 4 Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-center sm:text-left">
            <div className="text-[11px] font-semibold text-slate-500">Fan nomi</div>
            <div className="font-display font-bold text-sm sm:text-base text-[#0B1F3A] mt-0.5">
              {certificate.subjectName}
            </div>
          </div>
          <div className="text-center sm:text-left">
            <div className="text-[11px] font-semibold text-slate-500">To‘plangan ball</div>
            <div className="font-display font-bold text-sm sm:text-base text-blue-700 font-mono-num mt-0.5">
              {certificate.scorePoints} / 75
            </div>
          </div>
          <div className="text-center sm:text-left">
            <div className="text-[11px] font-semibold text-slate-500">Foiz ko‘rsatkichi</div>
            <div className="font-display font-bold text-sm sm:text-base text-sky-700 font-mono-num mt-0.5">
              {certificate.percentage}%
            </div>
          </div>
          <div className="text-center sm:text-left">
            <div className="text-[11px] font-semibold text-slate-500">Sertifikat darajasi</div>
            <div className="font-display font-extrabold text-base sm:text-lg text-emerald-700 mt-0.5 flex items-center justify-center sm:justify-start gap-1">
              <Award className="w-4 h-4 shrink-0" />
              <span>{certificate.grade} daraja</span>
            </div>
          </div>
        </div>

        {/* Disclaimer + Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
            <strong>Eslatma:</strong> Ushbu sertifikat haqiqiy davlat sertifikati emas, faqat{' '}
            <strong>MILLIY TEST PRO</strong> tayyorgarlik platformasining namunaviy sertifikatidir.
          </p>

          <button
            type="button"
            disabled={downloading}
            onClick={() => onDownload(certificate)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{downloading ? 'Tayyorlanmoqda...' : 'PDF yuklab olish'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
