import { jsPDF } from 'jspdf';
import { Certificate } from '../types';

export async function generateCertificatePdf(cert: Certificate): Promise<void> {
  // Wait for custom fonts if available
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 2480;
  const height = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Crisp paper background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Subtle top & bottom royal navy bands
  ctx.fillStyle = '#0B1F3A';
  ctx.fillRect(0, 0, width, 44);
  ctx.fillRect(0, height - 44, width, 44);

  // Outer architectural frame
  ctx.strokeStyle = '#0B1F3A';
  ctx.lineWidth = 10;
  ctx.strokeRect(86, 86, width - 172, height - 172);

  // Inner cobalt hairline frame
  ctx.strokeStyle = '#1D4ED8';
  ctx.lineWidth = 3;
  ctx.strokeRect(116, 116, width - 232, height - 232);

  // Subtle geometric corner accents (royal navy & gold)
  const cornerLen = 70;
  ctx.strokeStyle = '#C89B3C';
  ctx.lineWidth = 6;
  const corners: [number, number, number, number][] = [
    [116, 116, 1, 1],
    [width - 116, 116, -1, 1],
    [116, height - 116, 1, -1],
    [width - 116, height - 116, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * cornerLen);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * cornerLen, cy);
    ctx.stroke();
  }

  // Top Header Emblem Circle
  ctx.save();
  ctx.translate(width / 2, 240);
  ctx.fillStyle = '#0B1F3A';
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#C89B3C';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 34px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MTP', 0, 2);
  ctx.restore();

  // Brand title
  ctx.fillStyle = '#1D4ED8';
  ctx.font = '700 36px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MILLIY TEST PRO — TA’LIM VA BAHOLASH PLATFORMASI', width / 2, 345);

  // Main Certificate Heading
  ctx.fillStyle = '#0B1F3A';
  ctx.font = '800 94px Outfit, sans-serif';
  ctx.fillText('NAMUNAVIY MILLIY SERTIFIKAT', width / 2, 465);

  // Subtitle disclaimer under title
  ctx.fillStyle = '#475569';
  ctx.font = '500 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'Tayyorgarlik platformasining namunaviy baholash hujjati (haqiqiy davlat sertifikati emas)',
    width / 2,
    530
  );

  // Divider line
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(520, 585);
  ctx.lineTo(width - 520, 585);
  ctx.stroke();

  // Awarded To Label
  ctx.fillStyle = '#64748B';
  ctx.font = '500 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Ushbu sertifikat quyidagi o‘quvchiga muvaffaqiyatli natijasi uchun taqdim etiladi:', width / 2, 680);

  // Student Full Name
  ctx.fillStyle = '#0B1F3A';
  ctx.font = '800 84px Outfit, sans-serif';
  ctx.fillText(cert.studentName, width / 2, 795);

  // Subject & Result Box
  const boxW = 1760;
  const boxH = 310;
  const boxX = (width - boxW) / 2;
  const boxY = 890;

  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  // 4 metric columns inside result box
  const cols = [
    { label: 'FAN NOMI', value: cert.subjectName, color: '#0B1F3A' },
    { label: 'TO‘PLANGAN BALL', value: `${cert.scorePoints} / 75`, color: '#1D4ED8' },
    { label: 'FOIZ NATIJASI', value: `${cert.percentage}%`, color: '#0284C7' },
    { label: 'DARAJA', value: `${cert.grade} daraja`, color: '#059669' },
  ];

  const colW = boxW / 4;
  cols.forEach((col, i) => {
    const cx = boxX + colW * i + colW / 2;
    if (i > 0) {
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(boxX + colW * i, boxY + 48);
      ctx.lineTo(boxX + colW * i, boxY + boxH - 48);
      ctx.stroke();
    }
    ctx.fillStyle = '#64748B';
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(col.label, cx, boxY + 100);

    ctx.fillStyle = col.color;
    const fontSize = col.value.length > 16 ? 40 : 54;
    ctx.font = `700 ${fontSize}px Outfit, sans-serif`;
    ctx.fillText(col.value, cx, boxY + 195);
  });

  // Issued date & serial metadata row
  const issuedDate = new Date(cert.issuedAt).toLocaleDateString('uz-UZ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = '#475569';
  ctx.font = '500 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Berilgan sana: ${issuedDate}`, 220, 1340);
  ctx.fillText(`Sertifikat seriyasi: ${cert.serialNumber}`, 220, 1395);

  // Official-looking geometric stamp on bottom right
  ctx.save();
  ctx.translate(width - 370, 1355);
  ctx.strokeStyle = '#1D4ED8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 105, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 88, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#1D4ED8';
  ctx.textAlign = 'center';
  ctx.font = '700 22px Outfit, sans-serif';
  ctx.fillText('MILLIY TEST PRO', 0, -24);
  ctx.font = '800 34px Outfit, sans-serif';
  ctx.fillText(cert.grade, 0, 14);
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('NAMUNAVIY', 0, 48);
  ctx.restore();

  // Mandatory Legal Disclaimer Footer Banner
  ctx.fillStyle = '#EFF6FF';
  ctx.fillRect(180, 1515, width - 360, 96);
  ctx.strokeStyle = '#BFDBFE';
  ctx.lineWidth = 2;
  ctx.strokeRect(180, 1515, width - 360, 96);

  ctx.fillStyle = '#1E3A8A';
  ctx.textAlign = 'center';
  ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'ESLATMA: Ushbu sertifikat haqiqiy davlat sertifikati emas, faqat MILLIY TEST PRO tayyorgarlik platformasining namunaviy sertifikatidir.',
    width / 2,
    1573
  );

  const imgData = canvas.toDataURL('image/jpeg', 0.96);
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });
  pdf.addImage(imgData, 'JPEG', 0, 0, 297, 210);
  pdf.save(`MilliyTestPro_${cert.serialNumber}_${cert.subjectName.replace(/\s+/g, '_')}.pdf`);
}
