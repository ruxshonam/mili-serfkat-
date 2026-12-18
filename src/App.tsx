import { useCallback, useState } from 'react';
import { AdminPanelView } from './components/AdminPanelView';
import { AuthModal } from './components/AuthModal';
import { CertificateCenterView } from './components/CertificateCenterView';
import { EssayExamView } from './components/EssayExamView';
import { ExamRunner } from './components/ExamRunner';
import { HomeView, StudentRegistrationPayload } from './components/HomeView';
import { LeaderboardView } from './components/LeaderboardView';
import { LiveMonitoringView } from './components/LiveMonitoringView';
import { Navbar } from './components/Navbar';
import { ProfileView } from './components/ProfileView';
import { ResultsView } from './components/ResultsView';
import { SpeakingExamView } from './components/SpeakingExamView';
import { SubjectDetailView } from './components/SubjectDetailView';
import { SubjectsView } from './components/SubjectsView';
import { dbService } from './services/db';
import {
  ActiveExamSession,
  AppView,
  Certificate,
  CustomExam,
  ExamAttempt,
  OptionIndex,
  Question,
  Subject,
  SubjectCategory,
  User,
} from './types';

export default function App() {
  const [view, setView] = useState<AppView>({ type: 'home' });
  const [authOpen, setAuthOpen] = useState(false);

  const [user, setUser] = useState<User | null>(() => dbService.getCurrentUser());
  const [users, setUsers] = useState<User[]>(() => dbService.getUsers());
  const [activeSessions, setActiveSessions] = useState<ActiveExamSession[]>(() =>
    dbService.getActiveExamSessions()
  );
  const [subjects, setSubjects] = useState<Subject[]>(() => dbService.getSubjects());
  const [questions, setQuestions] = useState<Question[]>(() => dbService.getQuestions());
  const [customExams, setCustomExams] = useState<CustomExam[]>(() => dbService.getCustomExams());
  const [attempts, setAttempts] = useState<ExamAttempt[]>(() => dbService.getAttempts());
  const [certificates, setCertificates] = useState<Certificate[]>(() => dbService.getCertificates());
  const [latestCert, setLatestCert] = useState<Certificate | null>(null);

  const refreshData = useCallback(() => {
    setUsers(dbService.getUsers());
    setActiveSessions(dbService.getActiveExamSessions());
    setSubjects(dbService.getSubjects());
    setQuestions(dbService.getQuestions());
    setCustomExams(dbService.getCustomExams());
    setAttempts(dbService.getAttempts());
    setCertificates(dbService.getCertificates());
  }, []);

  const refreshSessionsOnly = useCallback(() => {
    setActiveSessions(dbService.getActiveExamSessions());
  }, []);

  const navigate = useCallback((next: AppView) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleQuickNameRegister = (payload: StudentRegistrationPayload) => {
    const newStudent = dbService.quickRegisterByName(payload);
    if (!user) {
      setUser(newStudent);
    }
    refreshData();
  };

  const handleFinishExam = (payload: Omit<ExamAttempt, 'id' | 'createdAt'>) => {
    const { attempt, certificate } = dbService.saveAttempt(payload);
    setLatestCert(certificate);
    refreshData();
    navigate({ type: 'results', attemptId: attempt.id });
  };

  const handleUpdateProfile = (updates: {
    firstName: string;
    lastName: string;
    republic: string;
    city: string;
    district: string;
    village: string;
    avatarUrl: string;
  }) => {
    if (!user) return;
    const updated = dbService.updateProfile(user.id, updates);
    if (updated) {
      setUser(updated);
      refreshData();
    }
  };

  const handleLogout = () => {
    dbService.logout();
    setUser(null);
    navigate({ type: 'home' });
  };

  const handleSwitchAdminDemo = () => {
    const admin = dbService.quickLogin('admin');
    setUser(admin);
  };

  const handleAddSubject = (payload: {
    name: string;
    category: SubjectCategory;
    shortDesc: string;
    topics: string[];
  }) => {
    dbService.addSubject(payload);
    refreshData();
  };

  const handleDeleteSubject = (id: string) => {
    dbService.deleteSubject(id);
    refreshData();
  };

  const handleAddQuestion = (payload: {
    subjectId: string;
    text: string;
    options: [string, string, string, string];
    correctIndex: OptionIndex;
    explanation?: string;
  }) => {
    dbService.addQuestion(payload);
    refreshData();
  };

  const handleUpdateQuestion = (
    id: string,
    updates: Partial<Omit<Question, 'id' | 'createdAt'>>
  ) => {
    dbService.updateQuestion(id, updates);
    refreshData();
  };

  const handleDeleteQuestion = (id: string) => {
    dbService.deleteQuestion(id);
    refreshData();
  };

  const handleAddCustomExam = (payload: Omit<CustomExam, 'id' | 'createdAt'>) => {
    dbService.addCustomExam(payload);
    refreshData();
  };

  const handleToggleCustomExam = (id: string) => {
    dbService.toggleCustomExam(id);
    refreshData();
  };

  const handleDeleteCustomExam = (id: string) => {
    dbService.deleteCustomExam(id);
    refreshData();
  };

  const handleToggleCertificateRevoke = (id: string) => {
    dbService.toggleCertificateRevoke(id);
    refreshData();
  };

  const renderContent = () => {
    switch (view.type) {
      case 'home':
        return (
          <HomeView
            user={user}
            users={users}
            activeSessions={activeSessions}
            subjects={subjects}
            attempts={attempts}
            certificates={certificates}
            totalQuestionCount={questions.length}
            onNavigate={navigate}
            onOpenAuth={() => setAuthOpen(true)}
            onQuickNameRegister={handleQuickNameRegister}
          />
        );

      case 'subjects':
        return (
          <SubjectsView
            subjects={subjects}
            questions={questions}
            onNavigate={navigate}
          />
        );

      case 'subject-detail': {
        const subject = subjects.find((s) => s.slug === view.slug);
        if (!subject) {
          return (
            <SubjectsView
              subjects={subjects}
              questions={questions}
              onNavigate={navigate}
            />
          );
        }
        return (
          <SubjectDetailView
            subject={subject}
            questions={questions}
            customExams={customExams}
            attempts={attempts}
            user={user}
            onNavigate={navigate}
          />
        );
      }

      case 'exam': {
        const subject = subjects.find((s) => s.id === view.subjectId) || subjects[0];
        return (
          <ExamRunner
            key={`${subject.id}-${view.mode}-${view.examTitle || ''}`}
            subject={subject}
            allQuestions={questions}
            mode={view.mode}
            examTitle={view.examTitle}
            durationSeconds={view.durationSeconds}
            questionCount={view.questionCount}
            user={user}
            onFinish={handleFinishExam}
            onCancel={() => navigate({ type: 'subject-detail', slug: subject.slug })}
            onSessionUpdate={refreshSessionsOnly}
          />
        );
      }

      case 'essay':
        return (
          <EssayExamView
            subjectId={view.subjectId}
            user={user}
            onFinish={handleFinishExam}
            onBack={() => navigate({ type: 'subject-detail', slug: view.subjectId })}
          />
        );

      case 'speaking':
        return (
          <SpeakingExamView
            user={user}
            onFinish={handleFinishExam}
            onBack={() => navigate({ type: 'subject-detail', slug: 'ingliz-tili' })}
          />
        );

      case 'results': {
        const attempt = attempts.find((a) => a.id === view.attemptId);
        if (!attempt) {
          return (
            <HomeView
              user={user}
              users={users}
              activeSessions={activeSessions}
              subjects={subjects}
              attempts={attempts}
              certificates={certificates}
              totalQuestionCount={questions.length}
              onNavigate={navigate}
              onOpenAuth={() => setAuthOpen(true)}
              onQuickNameRegister={handleQuickNameRegister}
            />
          );
        }
        const matchedCert =
          certificates.find((c) => c.attemptId === attempt.id && !c.revoked) ||
          (latestCert?.attemptId === attempt.id ? latestCert : null);
        return (
          <ResultsView
            attempt={attempt}
            certificate={matchedCert}
            onNavigate={navigate}
          />
        );
      }

      case 'certificates':
        return (
          <CertificateCenterView
            subjects={subjects}
            certificates={certificates}
            user={user}
            onNavigate={navigate}
            onOpenAuth={() => setAuthOpen(true)}
          />
        );

      case 'profile':
        return (
          <ProfileView
            user={user}
            subjects={subjects}
            attempts={attempts}
            certificates={certificates}
            onUpdateProfile={handleUpdateProfile}
            onLogout={handleLogout}
            onNavigate={navigate}
            onOpenAuth={() => setAuthOpen(true)}
          />
        );

      case 'leaderboard':
        return <LeaderboardView subjects={subjects} currentUser={user} />;

      case 'monitoring':
        return (
          <LiveMonitoringView
            users={users}
            activeSessions={activeSessions}
            attempts={attempts}
            onQuickRegisterStudent={handleQuickNameRegister}
          />
        );

      case 'admin':
        return (
          <AdminPanelView
            user={user}
            users={users}
            activeSessions={activeSessions}
            subjects={subjects}
            questions={questions}
            customExams={customExams}
            attempts={attempts}
            certificates={certificates}
            onSwitchToAdminDemo={handleSwitchAdminDemo}
            onQuickRegisterStudent={handleQuickNameRegister}
            onAddSubject={handleAddSubject}
            onDeleteSubject={handleDeleteSubject}
            onAddQuestion={handleAddQuestion}
            onUpdateQuestion={handleUpdateQuestion}
            onDeleteQuestion={handleDeleteQuestion}
            onAddCustomExam={handleAddCustomExam}
            onToggleCustomExam={handleToggleCustomExam}
            onDeleteCustomExam={handleDeleteCustomExam}
            onToggleCertificateRevoke={handleToggleCertificateRevoke}
            onNavigate={navigate}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        currentView={view}
        user={user}
        onNavigate={navigate}
        onOpenAuth={() => setAuthOpen(true)}
      />

      <main className="flex-1">{renderContent()}</main>

      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} MILLIY TEST PRO · O‘zbekiston milliy imtihon tayyorgarlik platformasi
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => navigate({ type: 'subjects' })}
              className="hover:text-[#0B1F3A] cursor-pointer"
            >
              Fanlar
            </button>
            <button
              type="button"
              onClick={() => navigate({ type: 'certificates' })}
              className="hover:text-[#0B1F3A] cursor-pointer"
            >
              Milliy sertifikat
            </button>
            <button
              type="button"
              onClick={() => navigate({ type: 'leaderboard' })}
              className="hover:text-[#0B1F3A] cursor-pointer"
            >
              Reyting
            </button>
            <button
              type="button"
              onClick={() => navigate({ type: 'monitoring' })}
              className="hover:text-[#0B1F3A] cursor-pointer"
            >
              Jonli panel
            </button>
            <button
              type="button"
              onClick={() => navigate({ type: 'admin' })}
              className="hover:text-[#0B1F3A] cursor-pointer"
            >
              Admin panel
            </button>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(loggedUser) => {
          setUser(loggedUser);
          refreshData();
        }}
      />
    </div>
  );
}
