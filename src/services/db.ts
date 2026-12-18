import { INITIAL_QUESTIONS } from '../data/questionBank';
import { INITIAL_SUBJECTS } from '../data/subjectsData';
import {
  ActiveExamSession,
  Certificate,
  CertificateGrade,
  CustomExam,
  ExamAttempt,
  OptionIndex,
  Question,
  Subject,
  SubjectCategory,
  User,
} from '../types';

const STORAGE_KEYS = {
  INITIALIZED: 'mtp_db_v3_initialized',
  USERS: 'mtp_users_v3',
  CURRENT_USER_ID: 'mtp_current_user_id_v3',
  SUBJECTS: 'mtp_subjects_v3',
  QUESTIONS: 'mtp_questions_v3',
  CUSTOM_EXAMS: 'mtp_custom_exams_v3',
  ATTEMPTS: 'mtp_attempts_v3',
  CERTIFICATES: 'mtp_certificates_v3',
  ACTIVE_SESSIONS: 'mtp_active_sessions_v3',
  SEEN_QUESTIONS: 'mtp_seen_questions_v3',
};

export function makeAvatarDataUri(initials: string, bg = '#1D4ED8'): string {
  const clean = (initials || 'MT').slice(0, 2).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="28" fill="${bg}"/><text x="64" y="76" text-anchor="middle" font-family="Outfit, sans-serif" font-size="48" font-weight="700" fill="#ffffff">${clean}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function calculateCertificateGrade(percentage: number): CertificateGrade {
  if (percentage >= 93) return 'A+';
  if (percentage >= 85) return 'A';
  if (percentage >= 77) return 'B+';
  if (percentage >= 70) return 'B';
  if (percentage >= 62) return 'C+';
  if (percentage >= 55) return 'C';
  return null;
}

export function calculateScorePoints(correctCount: number, totalQuestions: number): number {
  if (totalQuestions <= 0) return 0;
  return Number(((correctCount / totalQuestions) * 75).toFixed(1));
}

export function composeRegionLabel(parts: {
  republic?: string;
  city?: string;
  district?: string;
  village?: string;
  region?: string;
}): string {
  const clean = [parts.city, parts.district, parts.village]
    .map((s) => s?.trim())
    .filter(Boolean);
  if (clean.length > 0) return clean.join(', ');
  if (parts.republic?.trim()) return parts.republic.trim();
  return parts.region?.trim() || 'Toshkent shahri';
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('LocalStorage write failed:', err);
  }
}

function seedDatabase(): void {
  const alreadyInit = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
  if (alreadyInit) return;

  const now = new Date();
  const currentMonthIso = (daysAgo: number) => {
    const d = new Date(now);
    d.setDate(Math.max(1, d.getDate() - daysAgo));
    return d.toISOString();
  };
  const minutesAgoIso = (mins: number) => {
    const d = new Date(now.getTime() - mins * 60 * 1000);
    return d.toISOString();
  };
  const prevMonthIso = (daysAgo: number) => {
    const d = new Date(now);
    d.setMonth(d.getMonth() - 1);
    d.setDate(Math.max(1, 28 - daysAgo));
    return d.toISOString();
  };

  const seedUsers: User[] = [
    {
      id: 'user-admin-1',
      firstName: 'Dilshod',
      lastName: 'Tursunov',
      email: 'admin@milliytest.uz',
      password: 'admin123',
      role: 'admin',
      avatarUrl: makeAvatarDataUri('DT', '#0B1F3A'),
      republic: 'O‘zbekiston Respublikasi',
      city: 'Toshkent shahri',
      district: 'Chilonzor tumani',
      village: 'Bunyodkor MFY',
      region: 'Toshkent shahri, Chilonzor tumani',
      createdAt: prevMonthIso(20),
    },
    {
      id: 'user-student-1',
      firstName: 'Azizbek',
      lastName: 'Karimov',
      email: 'azizbek@milliytest.uz',
      password: '123456',
      role: 'student',
      avatarUrl: makeAvatarDataUri('AK', '#1D4ED8'),
      republic: 'O‘zbekiston Respublikasi',
      city: 'Toshkent shahri',
      district: 'Yunusobod tumani',
      village: 'Minor MFY',
      region: 'Toshkent shahri, Yunusobod tumani',
      createdAt: minutesAgoIso(45),
    },
    {
      id: 'user-top-1',
      firstName: 'Madina',
      lastName: 'Rustamova',
      email: 'madina@milliytest.uz',
      password: '123456',
      role: 'student',
      avatarUrl: makeAvatarDataUri('MR', '#0284C7'),
      republic: 'O‘zbekiston Respublikasi',
      city: 'Samarqand shahri',
      district: 'Pastdarg‘om tumani',
      village: 'Juma qishlog‘i',
      region: 'Samarqand shahri, Pastdarg‘om tumani',
      createdAt: minutesAgoIso(25),
    },
    {
      id: 'user-top-2',
      firstName: 'Sardorbek',
      lastName: 'Alimov',
      email: 'sardor@milliytest.uz',
      password: '123456',
      role: 'student',
      avatarUrl: makeAvatarDataUri('SA', '#1E40AF'),
      republic: 'O‘zbekiston Respublikasi',
      city: 'Farg‘ona shahri',
      district: 'Oltiariq tumani',
      village: 'Poloson qishlog‘i',
      region: 'Farg‘ona shahri, Oltiariq tumani',
      createdAt: minutesAgoIso(18),
    },
    {
      id: 'user-top-3',
      firstName: 'Sevara',
      lastName: 'Nematova',
      email: 'sevara@milliytest.uz',
      password: '123456',
      role: 'student',
      avatarUrl: makeAvatarDataUri('SN', '#0369A1'),
      republic: 'O‘zbekiston Respublikasi',
      city: 'Buxoro shahri',
      district: 'G‘ijduvon tumani',
      village: 'Zarangari qishlog‘i',
      region: 'Buxoro shahri, G‘ijduvon tumani',
      createdAt: minutesAgoIso(12),
    },
    {
      id: 'user-top-4',
      firstName: 'Javohir',
      lastName: 'Baxtiyorov',
      email: 'javohir@milliytest.uz',
      password: '123456',
      role: 'student',
      avatarUrl: makeAvatarDataUri('JB', '#1D4ED8'),
      republic: 'O‘zbekiston Respublikasi',
      city: 'Namangan shahri',
      district: 'Chust tumani',
      village: 'Varzik qishlog‘i',
      region: 'Namangan shahri, Chust tumani',
      createdAt: minutesAgoIso(6),
    },
    {
      id: 'user-top-5',
      firstName: 'Nigora',
      lastName: 'Xolmatova',
      email: 'nigora@milliytest.uz',
      password: '123456',
      role: 'student',
      avatarUrl: makeAvatarDataUri('NX', '#0B1F3A'),
      republic: 'O‘zbekiston Respublikasi',
      city: 'Andijon shahri',
      district: 'Asaka tumani',
      village: 'Qadim qishlog‘i',
      region: 'Andijon shahri, Asaka tumani',
      createdAt: minutesAgoIso(3),
    },
    {
      id: 'user-top-6',
      firstName: 'Bobur',
      lastName: 'Qodirov',
      email: 'bobur@milliytest.uz',
      password: '123456',
      role: 'student',
      avatarUrl: makeAvatarDataUri('BQ', '#0284C7'),
      republic: 'O‘zbekiston Respublikasi',
      city: 'Urganch shahri',
      district: 'Xiva tumani',
      village: 'Gandimiyon qishlog‘i',
      region: 'Urganch shahri, Xiva tumani',
      createdAt: currentMonthIso(2),
    },
    {
      id: 'user-top-7',
      firstName: 'Zarina',
      lastName: 'Ismoilova',
      email: 'zarina@milliytest.uz',
      password: '123456',
      role: 'student',
      avatarUrl: makeAvatarDataUri('ZI', '#1E40AF'),
      republic: 'O‘zbekiston Respublikasi',
      city: 'Qarshi shahri',
      district: 'Kitob tumani',
      village: 'Varganza qishlog‘i',
      region: 'Qarshi shahri, Kitob tumani',
      createdAt: currentMonthIso(3),
    },
    {
      id: 'user-top-8',
      firstName: 'Jasur',
      lastName: 'Mamatov',
      email: 'jasur@milliytest.uz',
      password: '123456',
      role: 'student',
      avatarUrl: makeAvatarDataUri('JM', '#0369A1'),
      republic: 'Qoraqalpog‘iston Respublikasi',
      city: 'Nukus shahri',
      district: 'Xo‘jayli tumani',
      village: 'Kulab qishlog‘i',
      region: 'Nukus shahri, Xo‘jayli tumani',
      createdAt: currentMonthIso(4),
    },
    {
      id: 'user-top-9',
      firstName: 'Kamola',
      lastName: 'Yusupova',
      email: 'kamola@milliytest.uz',
      password: '123456',
      role: 'student',
      avatarUrl: makeAvatarDataUri('KY', '#1D4ED8'),
      republic: 'O‘zbekiston Respublikasi',
      city: 'Jizzax shahri',
      district: 'Zomin tumani',
      village: 'Duoba qishlog‘i',
      region: 'Jizzax shahri, Zomin tumani',
      createdAt: currentMonthIso(5),
    },
  ];

  // Both students entering the 3D exam halls AND seated at 3D desks working on tests
  const seedActiveSessions: ActiveExamSession[] = [
    {
      id: 'active-1',
      userId: 'user-top-1',
      studentName: 'Madina Rustamova',
      avatarUrl: seedUsers[2].avatarUrl,
      region: 'Samarqand shahri, Pastdarg‘om',
      subjectId: 'matematika',
      subjectName: 'Matematika',
      mode: 'certificate',
      stage: 'seated',
      deskNumber: 1,
      answeredCount: 24,
      totalQuestions: 30,
      startedAt: minutesAgoIso(3),
      updatedAt: minutesAgoIso(0),
    },
    {
      id: 'active-2',
      userId: 'user-top-2',
      studentName: 'Sardorbek Alimov',
      avatarUrl: seedUsers[3].avatarUrl,
      region: 'Farg‘ona shahri, Oltiariq',
      subjectId: 'ingliz-tili',
      subjectName: 'Ingliz tili',
      mode: 'certificate',
      stage: 'seated',
      deskNumber: 2,
      answeredCount: 17,
      totalQuestions: 30,
      startedAt: minutesAgoIso(2),
      updatedAt: minutesAgoIso(0),
    },
    {
      id: 'active-3',
      userId: 'user-top-3',
      studentName: 'Sevara Nematova',
      avatarUrl: seedUsers[4].avatarUrl,
      region: 'Buxoro shahri, G‘ijduvon',
      subjectId: 'ona-tili',
      subjectName: 'Ona tili',
      mode: 'practice',
      stage: 'seated',
      deskNumber: 3,
      answeredCount: 12,
      totalQuestions: 30,
      startedAt: minutesAgoIso(1),
      updatedAt: minutesAgoIso(0),
    },
    {
      id: 'active-4',
      userId: 'user-top-4',
      studentName: 'Javohir Baxtiyorov',
      avatarUrl: seedUsers[5].avatarUrl,
      region: 'Namangan shahri, Chust',
      subjectId: 'adabiyot',
      subjectName: 'Adabiyot',
      mode: 'certificate',
      stage: 'entering',
      deskNumber: 4,
      answeredCount: 0,
      totalQuestions: 30,
      startedAt: minutesAgoIso(0),
      updatedAt: minutesAgoIso(0),
    },
    {
      id: 'active-5',
      userId: 'user-top-5',
      studentName: 'Nigora Xolmatova',
      avatarUrl: seedUsers[6].avatarUrl,
      region: 'Andijon shahri, Asaka',
      subjectId: 'biologiya',
      subjectName: 'Biologiya',
      mode: 'practice',
      stage: 'entering',
      deskNumber: 5,
      answeredCount: 1,
      totalQuestions: 30,
      startedAt: minutesAgoIso(0),
      updatedAt: minutesAgoIso(0),
    },
  ];

  const seedAttempts: ExamAttempt[] = [
    {
      id: 'att-seed-1',
      userId: 'user-top-1',
      userName: 'Madina Rustamova',
      userAvatar: seedUsers[2].avatarUrl,
      subjectId: 'matematika',
      subjectName: 'Matematika',
      examTitle: 'Milliy sertifikat sinovi',
      mode: 'certificate',
      totalQuestions: 30,
      correctCount: 29,
      wrongCount: 1,
      unansweredCount: 0,
      percentage: 97,
      scorePoints: 72.5,
      grade: 'A+',
      timeSpentSeconds: 214,
      durationLimitSeconds: 300,
      answers: [],
      createdAt: currentMonthIso(1),
    },
    {
      id: 'att-seed-2',
      userId: 'user-top-2',
      userName: 'Sardorbek Alimov',
      userAvatar: seedUsers[3].avatarUrl,
      subjectId: 'fizika',
      subjectName: 'Fizika',
      examTitle: 'Milliy sertifikat sinovi',
      mode: 'certificate',
      totalQuestions: 30,
      correctCount: 28,
      wrongCount: 2,
      unansweredCount: 0,
      percentage: 93,
      scorePoints: 70.0,
      grade: 'A+',
      timeSpentSeconds: 238,
      durationLimitSeconds: 300,
      answers: [],
      createdAt: currentMonthIso(2),
    },
    {
      id: 'att-seed-3',
      userId: 'user-top-3',
      userName: 'Sevara Nematova',
      userAvatar: seedUsers[4].avatarUrl,
      subjectId: 'ona-tili',
      subjectName: 'Ona tili',
      examTitle: 'Milliy sertifikat sinovi',
      mode: 'certificate',
      totalQuestions: 30,
      correctCount: 27,
      wrongCount: 3,
      unansweredCount: 0,
      percentage: 90,
      scorePoints: 67.5,
      grade: 'A',
      timeSpentSeconds: 195,
      durationLimitSeconds: 300,
      answers: [],
      createdAt: currentMonthIso(2),
    },
    {
      id: 'att-seed-4',
      userId: 'user-top-4',
      userName: 'Javohir Baxtiyorov',
      userAvatar: seedUsers[5].avatarUrl,
      subjectId: 'ingliz-tili',
      subjectName: 'Ingliz tili',
      examTitle: 'Milliy sertifikat sinovi',
      mode: 'certificate',
      totalQuestions: 30,
      correctCount: 26,
      wrongCount: 4,
      unansweredCount: 0,
      percentage: 87,
      scorePoints: 65.0,
      grade: 'A',
      timeSpentSeconds: 229,
      durationLimitSeconds: 300,
      answers: [],
      createdAt: currentMonthIso(3),
    },
    {
      id: 'att-seed-5',
      userId: 'user-top-5',
      userName: 'Nigora Xolmatova',
      userAvatar: seedUsers[6].avatarUrl,
      subjectId: 'biologiya',
      subjectName: 'Biologiya',
      examTitle: 'Milliy sertifikat sinovi',
      mode: 'certificate',
      totalQuestions: 30,
      correctCount: 25,
      wrongCount: 4,
      unansweredCount: 1,
      percentage: 83,
      scorePoints: 62.5,
      grade: 'B+',
      timeSpentSeconds: 260,
      durationLimitSeconds: 300,
      answers: [],
      createdAt: currentMonthIso(3),
    },
    {
      id: 'att-seed-6',
      userId: 'user-top-6',
      userName: 'Bobur Qodirov',
      userAvatar: seedUsers[7].avatarUrl,
      subjectId: 'informatika',
      subjectName: 'Informatika',
      examTitle: 'Milliy sertifikat sinovi',
      mode: 'certificate',
      totalQuestions: 30,
      correctCount: 24,
      wrongCount: 6,
      unansweredCount: 0,
      percentage: 80,
      scorePoints: 60.0,
      grade: 'B+',
      timeSpentSeconds: 245,
      durationLimitSeconds: 300,
      answers: [],
      createdAt: currentMonthIso(4),
    },
    {
      id: 'att-seed-7',
      userId: 'user-top-7',
      userName: 'Zarina Ismoilova',
      userAvatar: seedUsers[8].avatarUrl,
      subjectId: 'adabiyot',
      subjectName: 'Adabiyot',
      examTitle: 'Milliy sertifikat sinovi',
      mode: 'certificate',
      totalQuestions: 30,
      correctCount: 23,
      wrongCount: 7,
      unansweredCount: 0,
      percentage: 77,
      scorePoints: 57.5,
      grade: 'B+',
      timeSpentSeconds: 270,
      durationLimitSeconds: 300,
      answers: [],
      createdAt: currentMonthIso(4),
    },
    {
      id: 'att-seed-8',
      userId: 'user-top-8',
      userName: 'Jasur Mamatov',
      userAvatar: seedUsers[9].avatarUrl,
      subjectId: 'ozbekiston-tarixi',
      subjectName: 'O‘zbekiston tarixi',
      examTitle: 'Oddiy imtihon',
      mode: 'practice',
      totalQuestions: 30,
      correctCount: 22,
      wrongCount: 8,
      unansweredCount: 0,
      percentage: 73,
      scorePoints: 55.0,
      grade: 'B',
      timeSpentSeconds: 250,
      durationLimitSeconds: 300,
      answers: [],
      createdAt: currentMonthIso(5),
    },
    {
      id: 'att-seed-9',
      userId: 'user-top-9',
      userName: 'Kamola Yusupova',
      userAvatar: seedUsers[10].avatarUrl,
      subjectId: 'huquq',
      subjectName: 'Huquq',
      examTitle: 'Oddiy imtihon',
      mode: 'practice',
      totalQuestions: 30,
      correctCount: 21,
      wrongCount: 7,
      unansweredCount: 2,
      percentage: 70,
      scorePoints: 52.5,
      grade: 'B',
      timeSpentSeconds: 284,
      durationLimitSeconds: 300,
      answers: [],
      createdAt: currentMonthIso(6),
    },
    {
      id: 'att-seed-10',
      userId: 'user-student-1',
      userName: 'Azizbek Karimov',
      userAvatar: seedUsers[1].avatarUrl,
      subjectId: 'matematika',
      subjectName: 'Matematika',
      examTitle: 'Milliy sertifikat sinovi',
      mode: 'certificate',
      totalQuestions: 30,
      correctCount: 26,
      wrongCount: 4,
      unansweredCount: 0,
      percentage: 87,
      scorePoints: 65.0,
      grade: 'A',
      timeSpentSeconds: 221,
      durationLimitSeconds: 300,
      answers: [],
      createdAt: currentMonthIso(1),
    },
    {
      id: 'att-seed-11',
      userId: 'user-top-1',
      userName: 'Madina Rustamova',
      userAvatar: seedUsers[2].avatarUrl,
      subjectId: 'ingliz-tili',
      subjectName: 'Ingliz tili',
      examTitle: 'Milliy sertifikat sinovi',
      mode: 'certificate',
      totalQuestions: 30,
      correctCount: 27,
      wrongCount: 3,
      unansweredCount: 0,
      percentage: 90,
      scorePoints: 67.5,
      grade: 'A',
      timeSpentSeconds: 205,
      durationLimitSeconds: 300,
      answers: [],
      createdAt: prevMonthIso(3),
    },
  ];

  const seedCerts: Certificate[] = [
    {
      id: 'cert-seed-1',
      serialNumber: 'MTP-2026-84102',
      attemptId: 'att-seed-10',
      userId: 'user-student-1',
      studentName: 'Azizbek Karimov',
      subjectId: 'matematika',
      subjectName: 'Matematika',
      percentage: 87,
      scorePoints: 65.0,
      grade: 'A',
      issuedAt: currentMonthIso(1),
      revoked: false,
    },
    {
      id: 'cert-seed-2',
      serialNumber: 'MTP-2026-99214',
      attemptId: 'att-seed-1',
      userId: 'user-top-1',
      studentName: 'Madina Rustamova',
      subjectId: 'matematika',
      subjectName: 'Matematika',
      percentage: 97,
      scorePoints: 72.5,
      grade: 'A+',
      issuedAt: currentMonthIso(1),
      revoked: false,
    },
    {
      id: 'cert-seed-3',
      serialNumber: 'MTP-2026-77319',
      attemptId: 'att-seed-2',
      userId: 'user-top-2',
      studentName: 'Sardorbek Alimov',
      subjectId: 'fizika',
      subjectName: 'Fizika',
      percentage: 93,
      scorePoints: 70.0,
      grade: 'A+',
      issuedAt: currentMonthIso(2),
      revoked: false,
    },
  ];

  const seedExams: CustomExam[] = [
    {
      id: 'exam-custom-1',
      title: 'Respublika diagnostika testi — Matematika №1',
      subjectId: 'matematika',
      questionCount: 30,
      durationSeconds: 300,
      mode: 'practice',
      isActive: true,
      createdAt: currentMonthIso(4),
    },
    {
      id: 'exam-custom-2',
      title: 'Qishki Milliy Sertifikat Repetitsiyasi — Ona tili',
      subjectId: 'ona-tili',
      questionCount: 30,
      durationSeconds: 300,
      mode: 'certificate',
      isActive: true,
      createdAt: currentMonthIso(3),
    },
    {
      id: 'exam-custom-3',
      title: 'Adabiyot milliy sertifikat diagnostikasi',
      subjectId: 'adabiyot',
      questionCount: 30,
      durationSeconds: 300,
      mode: 'certificate',
      isActive: true,
      createdAt: currentMonthIso(2),
    },
  ];

  writeJson(STORAGE_KEYS.SUBJECTS, INITIAL_SUBJECTS);
  writeJson(STORAGE_KEYS.QUESTIONS, INITIAL_QUESTIONS);
  writeJson(STORAGE_KEYS.USERS, seedUsers);
  writeJson(STORAGE_KEYS.ATTEMPTS, seedAttempts);
  writeJson(STORAGE_KEYS.CERTIFICATES, seedCerts);
  writeJson(STORAGE_KEYS.CUSTOM_EXAMS, seedExams);
  writeJson(STORAGE_KEYS.ACTIVE_SESSIONS, seedActiveSessions);
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
  localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
}

seedDatabase();

export const dbService = {
  // Auth & Users
  getUsers(): User[] {
    return readJson<User[]>(STORAGE_KEYS.USERS, []).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  getCurrentUser(): User | null {
    const id = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
    if (!id) return null;
    return this.getUsers().find((u) => u.id === id) || null;
  },

  quickRegisterByName(payload: {
    firstName: string;
    lastName: string;
    republic?: string;
    city?: string;
    district?: string;
    village?: string;
    region?: string;
  }): User {
    const users = this.getUsers();
    const first = payload.firstName.trim();
    const last = payload.lastName.trim();
    const republic = payload.republic?.trim() || 'O‘zbekiston Respublikasi';
    const city = payload.city?.trim() || 'Toshkent shahri';
    const district = payload.district?.trim() || 'Markaziy tuman';
    const village = payload.village?.trim() || '1-MFY';
    const region = composeRegionLabel({ republic, city, district, village, region: payload.region });

    const initials = `${first[0] || 'O'}${last[0] || 'Q'}`;
    const uniqueSlug = `${first.toLowerCase().replace(/[^a-z0-9]/g, '') || 'oquvchi'}.${Date.now().toString().slice(-4)}`;
    const newUser: User = {
      id: `user-${Date.now()}`,
      firstName: first,
      lastName: last,
      email: `${uniqueSlug}@milliytest.uz`,
      password: '',
      role: 'student',
      avatarUrl: makeAvatarDataUri(initials, '#1D4ED8'),
      republic,
      city,
      district,
      village,
      region,
      createdAt: new Date().toISOString(),
    };
    writeJson(STORAGE_KEYS.USERS, [newUser, ...users]);
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, newUser.id);
    return newUser;
  },

  login(email: string, password: string): { ok: true; user: User } | { ok: false; error: string } {
    const users = this.getUsers();
    const normalized = email.trim().toLowerCase();
    const found = users.find((u) => u.email.toLowerCase() === normalized);
    if (!found) {
      return { ok: false, error: 'Bunday elektron pochta topilmadi.' };
    }
    if (found.password !== password) {
      return { ok: false, error: 'Parol noto‘g‘ri kiritildi.' };
    }
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, found.id);
    return { ok: true, user: found };
  },

  quickLogin(role: 'student' | 'admin'): User {
    const users = this.getUsers();
    const target = users.find((u) => u.role === role) || users[0];
    if (target) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, target.id);
    }
    return target;
  },

  register(payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    republic?: string;
    city?: string;
    district?: string;
    village?: string;
    region?: string;
  }): { ok: true; user: User } | { ok: false; error: string } {
    const users = this.getUsers();
    const normalized = payload.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalized)) {
      return { ok: false, error: 'Ushbu elektron pochta allaqachon ro‘yxatdan o‘tgan.' };
    }
    const republic = payload.republic?.trim() || 'O‘zbekiston Respublikasi';
    const city = payload.city?.trim() || 'Toshkent shahri';
    const district = payload.district?.trim() || 'Markaziy tuman';
    const village = payload.village?.trim() || '1-MFY';
    const region = composeRegionLabel({ republic, city, district, village, region: payload.region });

    const initials = `${payload.firstName[0] || 'O'}${payload.lastName[0] || 'Q'}`;
    const newUser: User = {
      id: `user-${Date.now()}`,
      firstName: payload.firstName.trim(),
      lastName: payload.lastName.trim(),
      email: normalized,
      password: payload.password,
      role: 'student',
      avatarUrl: makeAvatarDataUri(initials, '#1D4ED8'),
      republic,
      city,
      district,
      village,
      region,
      createdAt: new Date().toISOString(),
    };
    writeJson(STORAGE_KEYS.USERS, [newUser, ...users]);
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, newUser.id);
    return { ok: true, user: newUser };
  },

  logout(): void {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
  },

  updateProfile(
    userId: string,
    updates: {
      firstName: string;
      lastName: string;
      republic: string;
      city: string;
      district: string;
      village: string;
      avatarUrl: string;
    }
  ): User | null {
    const users = this.getUsers();
    let updated: User | null = null;
    const region = composeRegionLabel(updates);
    const next = users.map((u) => {
      if (u.id === userId) {
        updated = {
          ...u,
          firstName: updates.firstName.trim(),
          lastName: updates.lastName.trim(),
          republic: updates.republic.trim(),
          city: updates.city.trim(),
          district: updates.district.trim(),
          village: updates.village.trim(),
          region,
          avatarUrl: updates.avatarUrl,
        };
        return updated;
      }
      return u;
    });
    writeJson(STORAGE_KEYS.USERS, next);
    return updated;
  },

  // Active Exam Sessions (Live 3D Monitoring)
  getActiveExamSessions(): ActiveExamSession[] {
    return readJson<ActiveExamSession[]>(STORAGE_KEYS.ACTIVE_SESSIONS, []).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  },

  getNextDeskNumber(): number {
    const used = new Set(this.getActiveExamSessions().map((s) => s.deskNumber));
    for (let i = 1; i <= 12; i++) {
      if (!used.has(i)) return i;
    }
    return Math.floor(Math.random() * 6) + 7;
  },

  upsertActiveExamSession(session: ActiveExamSession): void {
    const all = this.getActiveExamSessions().filter((s) => s.id !== session.id);
    writeJson(STORAGE_KEYS.ACTIVE_SESSIONS, [session, ...all]);
  },

  removeActiveExamSession(sessionId: string): void {
    const all = this.getActiveExamSessions().filter((s) => s.id !== sessionId);
    writeJson(STORAGE_KEYS.ACTIVE_SESSIONS, all);
  },

  // Seen Questions History (to ensure tests change every time)
  getSeenQuestionIds(subjectId: string): string[] {
    const map = readJson<Record<string, string[]>>(STORAGE_KEYS.SEEN_QUESTIONS, {});
    return map[subjectId] || [];
  },

  markQuestionsSeen(subjectId: string, questionIds: string[]): void {
    const map = readJson<Record<string, string[]>>(STORAGE_KEYS.SEEN_QUESTIONS, {});
    const prev = map[subjectId] || [];
    const combined = Array.from(new Set([...questionIds, ...prev])).slice(0, 35);
    map[subjectId] = combined;
    writeJson(STORAGE_KEYS.SEEN_QUESTIONS, map);
  },

  // Subjects
  getSubjects(): Subject[] {
    return readJson<Subject[]>(STORAGE_KEYS.SUBJECTS, INITIAL_SUBJECTS);
  },

  addSubject(payload: {
    name: string;
    category: SubjectCategory;
    shortDesc: string;
    topics: string[];
  }): Subject {
    const subjects = this.getSubjects();
    const baseSlug = payload.name
      .toLowerCase()
      .replace(/['‘’`]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const uniqueSlug = subjects.some((s) => s.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug || `fan-${Date.now()}`;

    const imageByCat: Record<SubjectCategory, string> = {
      exact: '/src/assets/images/subject_stem_3d_1797596206065.jpg',
      humanities: '/src/assets/images/subject_humanities_3d_1797596206320.jpg',
      natural: '/src/assets/images/subject_natural_3d_1797596206475.jpg',
    };

    const newSubject: Subject = {
      id: uniqueSlug,
      slug: uniqueSlug,
      name: payload.name.trim(),
      category: payload.category,
      shortDesc: payload.shortDesc.trim(),
      topics: payload.topics.length ? payload.topics : ['Asosiy bo‘lim'],
      accentHex: '#1D4ED8',
      imageUrl: imageByCat[payload.category],
      createdAt: new Date().toISOString(),
    };
    writeJson(STORAGE_KEYS.SUBJECTS, [...subjects, newSubject]);
    return newSubject;
  },

  deleteSubject(subjectId: string): void {
    writeJson(
      STORAGE_KEYS.SUBJECTS,
      this.getSubjects().filter((s) => s.id !== subjectId)
    );
  },

  // Questions
  getQuestions(subjectId?: string): Question[] {
    const all = readJson<Question[]>(STORAGE_KEYS.QUESTIONS, INITIAL_QUESTIONS);
    return subjectId ? all.filter((q) => q.subjectId === subjectId) : all;
  },

  addQuestion(payload: {
    subjectId: string;
    text: string;
    options: [string, string, string, string];
    correctIndex: OptionIndex;
    explanation?: string;
  }): Question {
    const all = this.getQuestions();
    const q: Question = {
      id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      subjectId: payload.subjectId,
      text: payload.text.trim(),
      options: payload.options.map((o) => o.trim()) as [string, string, string, string],
      correctIndex: payload.correctIndex,
      explanation: payload.explanation?.trim(),
      createdAt: new Date().toISOString(),
    };
    writeJson(STORAGE_KEYS.QUESTIONS, [q, ...all]);
    return q;
  },

  updateQuestion(questionId: string, updates: Partial<Omit<Question, 'id' | 'createdAt'>>): void {
    const all = this.getQuestions();
    const next = all.map((q) => (q.id === questionId ? { ...q, ...updates } : q));
    writeJson(STORAGE_KEYS.QUESTIONS, next);
  },

  deleteQuestion(questionId: string): void {
    writeJson(
      STORAGE_KEYS.QUESTIONS,
      this.getQuestions().filter((q) => q.id !== questionId)
    );
  },

  // Custom Exams
  getCustomExams(subjectId?: string): CustomExam[] {
    const all = readJson<CustomExam[]>(STORAGE_KEYS.CUSTOM_EXAMS, []);
    return subjectId ? all.filter((e) => e.subjectId === subjectId) : all;
  },

  addCustomExam(payload: Omit<CustomExam, 'id' | 'createdAt'>): CustomExam {
    const all = this.getCustomExams();
    const exam: CustomExam = {
      ...payload,
      id: `exam-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    writeJson(STORAGE_KEYS.CUSTOM_EXAMS, [exam, ...all]);
    return exam;
  },

  toggleCustomExam(examId: string): void {
    const all = this.getCustomExams();
    writeJson(
      STORAGE_KEYS.CUSTOM_EXAMS,
      all.map((e) => (e.id === examId ? { ...e, isActive: !e.isActive } : e))
    );
  },

  deleteCustomExam(examId: string): void {
    writeJson(
      STORAGE_KEYS.CUSTOM_EXAMS,
      this.getCustomExams().filter((e) => e.id !== examId)
    );
  },

  // Attempts & Results
  getAttempts(): ExamAttempt[] {
    return readJson<ExamAttempt[]>(STORAGE_KEYS.ATTEMPTS, []).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  saveAttempt(payload: Omit<ExamAttempt, 'id' | 'createdAt'>): {
    attempt: ExamAttempt;
    certificate: Certificate | null;
  } {
    const allAttempts = this.getAttempts();
    const attempt: ExamAttempt = {
      ...payload,
      id: `att-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    writeJson(STORAGE_KEYS.ATTEMPTS, [attempt, ...allAttempts]);

    let issuedCert: Certificate | null = null;
    if (attempt.mode === 'certificate' && attempt.grade !== null) {
      const certs = this.getCertificates();
      const serial = `MTP-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;
      issuedCert = {
        id: `cert-${Date.now()}`,
        serialNumber: serial,
        attemptId: attempt.id,
        userId: attempt.userId,
        studentName: attempt.userName,
        subjectId: attempt.subjectId,
        subjectName: attempt.subjectName,
        percentage: attempt.percentage,
        scorePoints: attempt.scorePoints,
        grade: attempt.grade,
        issuedAt: attempt.createdAt,
        revoked: false,
      };
      writeJson(STORAGE_KEYS.CERTIFICATES, [issuedCert, ...certs]);
    }

    return { attempt, certificate: issuedCert };
  },

  // Certificates
  getCertificates(): Certificate[] {
    return readJson<Certificate[]>(STORAGE_KEYS.CERTIFICATES, []).sort(
      (a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime()
    );
  },

  toggleCertificateRevoke(certId: string): void {
    const all = this.getCertificates();
    writeJson(
      STORAGE_KEYS.CERTIFICATES,
      all.map((c) => (c.id === certId ? { ...c, revoked: !c.revoked } : c))
    );
  },

  // Leaderboard aggregation (TOP 10)
  getLeaderboard(options: { period: 'monthly' | 'all'; subjectId?: string }) {
    const now = new Date();
    const attempts = this.getAttempts().filter((a) => {
      if (options.subjectId && options.subjectId !== 'all' && a.subjectId !== options.subjectId) {
        return false;
      }
      if (options.period === 'monthly') {
        const d = new Date(a.createdAt);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }
      return true;
    });

    const usersMap = new Map(this.getUsers().map((u) => [u.id, u]));
    const agg = new Map<
      string,
      {
        userId: string;
        userName: string;
        avatarUrl: string;
        region: string;
        totalPoints: number;
        bestPercentage: number;
        bestScorePoints: number;
        examsCount: number;
        latestSubject: string;
      }
    >();

    for (const a of attempts) {
      const userObj = usersMap.get(a.userId);
      const existing = agg.get(a.userId);
      if (!existing) {
        agg.set(a.userId, {
          userId: a.userId,
          userName: userObj ? `${userObj.firstName} ${userObj.lastName}` : a.userName,
          avatarUrl: userObj?.avatarUrl || a.userAvatar,
          region: userObj?.region || 'O‘zbekiston',
          totalPoints: Math.round(a.scorePoints),
          bestPercentage: a.percentage,
          bestScorePoints: a.scorePoints,
          examsCount: 1,
          latestSubject: a.subjectName,
        });
      } else {
        existing.totalPoints += Math.round(a.scorePoints);
        if (a.percentage > existing.bestPercentage) {
          existing.bestPercentage = a.percentage;
          existing.latestSubject = a.subjectName;
        }
        if (a.scorePoints > existing.bestScorePoints) {
          existing.bestScorePoints = a.scorePoints;
        }
        existing.examsCount += 1;
      }
    }

    return Array.from(agg.values())
      .sort((a, b) => {
        if (b.bestScorePoints !== a.bestScorePoints) return b.bestScorePoints - a.bestScorePoints;
        return b.totalPoints - a.totalPoints;
      })
      .slice(0, 10);
  },
};
