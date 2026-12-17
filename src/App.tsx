import React, { useState, useEffect, useCallback } from 'react';
import { PageId } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { QuickSearchModal } from './components/QuickSearchModal';
import { LiveChatWidget } from './components/LiveChatWidget';
import { SEOHead } from './components/SEOHead';
import { getPageIdFromPath, PAGES_SEO_METADATA } from './data/seoData';

// 20+ Pages
import { HomePage } from './pages/HomePage';
import { DegreesPage } from './pages/DegreesPage';
import { DiplomasPage } from './pages/DiplomasPage';
import { AdmissionsPage } from './pages/AdmissionsPage';
import { LMSPortalPage } from './pages/LMSPortalPage';
import { FeeScholarshipPage } from './pages/FeeScholarshipPage';
import { FacultyPage } from './pages/FacultyPage';
import { AcademicCalendarPage } from './pages/AcademicCalendarPage';
import { VerificationPage } from './pages/VerificationPage';
import { LibraryPage } from './pages/LibraryPage';
import { PlacementPage } from './pages/PlacementPage';
import { CampusTourPage } from './pages/CampusTourPage';
import { AffiliationsPage } from './pages/AffiliationsPage';
import { StudentLifePage } from './pages/StudentLifePage';
import { DistanceLearningPage } from './pages/DistanceLearningPage';
import { CareerCounselorPage } from './pages/CareerCounselorPage';
import { DownloadsPage } from './pages/DownloadsPage';
import { NewsEventsPage } from './pages/NewsEventsPage';
import { AlumniPage } from './pages/AlumniPage';
import { AboutPage } from './pages/AboutPage';
import { ResearchPage } from './pages/ResearchPage';
import { HostelLifePage } from './pages/HostelLifePage';
import { ContactPage } from './pages/ContactPage';
import { GlobalPaymentPortalPage } from './pages/GlobalPaymentPortalPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { GoogleEcosystemPage } from './pages/GoogleEcosystemPage';
import { TeacherPortalPage } from './pages/TeacherPortalPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { SchoolWingPage } from './pages/SchoolWingPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { InstallAppModal } from './components/InstallAppModal';
import { MobileInstallBanner } from './components/MobileInstallBanner';
import { OfflineIndicator } from './components/OfflineIndicator';
import { DepositWithdrawDesk } from './components/DepositWithdrawDesk';
import { CustomAcademicPlanModal } from './components/CustomAcademicPlanModal';
import { useCustomPlanDraft } from './utils/customPlanDraft';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>(() => {
    if (typeof window !== 'undefined') {
      return getPageIdFromPath(window.location.pathname);
    }
    return 'home';
  });
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [isDepositWithdrawModalOpen, setIsDepositWithdrawModalOpen] = useState(false);
  const [depositWithdrawTab, setDepositWithdrawTab] = useState<'overview' | 'deposit' | 'withdraw' | 'history'>('overview');
  const [isCustomPlanModalOpen, setIsCustomPlanModalOpen] = useState(false);
  const [customPlanMode, setCustomPlanMode] = useState<'build' | 'modify'>('build');
  const [customPlanCategory, setCustomPlanCategory] = useState<'degrees' | 'diplomas' | 'courses' | 'subjects'>('degrees');
  const { totalCount: customDraftCount } = useCustomPlanDraft();

  const handleOpenDepositWithdraw = useCallback((tab: 'overview' | 'deposit' | 'withdraw' | 'history' = 'overview') => {
    setDepositWithdrawTab(tab);
    setIsDepositWithdrawModalOpen(true);
  }, []);

  // Sync state with browser history (back/forward buttons)
  useEffect(() => {
    const handlePopState = () => {
      const pageId = getPageIdFromPath(window.location.pathname);
      setCurrentPage(pageId);
    };

    const handleOpenInstall = () => setIsInstallModalOpen(true);
    const handleOpenDepositEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ tab?: 'overview' | 'deposit' | 'withdraw' | 'history' }>;
      const tab = customEvent.detail?.tab || 'overview';
      handleOpenDepositWithdraw(tab);
    };
    const handleOpenCustomPlan = (e: Event) => {
      const ce = e as CustomEvent<{ mode?: 'build' | 'modify'; focusCategory?: 'degrees' | 'diplomas' | 'courses' | 'subjects' }>;
      setCustomPlanMode(ce.detail?.mode || 'build');
      if (ce.detail?.focusCategory) setCustomPlanCategory(ce.detail.focusCategory);
      setIsCustomPlanModalOpen(true);
    };

    window.addEventListener('open-pwa-install', handleOpenInstall);
    window.addEventListener('open-deposit-withdraw', handleOpenDepositEvent);
    window.addEventListener('open-custom-plan-builder', handleOpenCustomPlan);
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('open-pwa-install', handleOpenInstall);
      window.removeEventListener('open-deposit-withdraw', handleOpenDepositEvent);
      window.removeEventListener('open-custom-plan-builder', handleOpenCustomPlan);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [handleOpenDepositWithdraw]);

  // Safe navigation handler that updates URL pathname and scrolls to top
  const handleNavigate = useCallback((pageId: PageId) => {
    setCurrentPage(pageId);
    if (pageId === 'not-found') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const targetMeta = PAGES_SEO_METADATA[pageId] || PAGES_SEO_METADATA.home;
    const targetPath = targetMeta.path;
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.pushState({ pageId }, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={handleNavigate} />;
      case 'degrees':
        return <DegreesPage onNavigate={handleNavigate} />;
      case 'diplomas':
        return <DiplomasPage onNavigate={handleNavigate} />;
      case 'admissions':
        return <AdmissionsPage onNavigate={handleNavigate} />;
      case 'lms-portal':
        return <LMSPortalPage onNavigate={handleNavigate} />;
      case 'fee-scholarship':
        return <FeeScholarshipPage onNavigate={handleNavigate} />;
      case 'faculty':
        return <FacultyPage onNavigate={handleNavigate} />;
      case 'calendar':
        return <AcademicCalendarPage onNavigate={handleNavigate} />;
      case 'verification':
        return <VerificationPage onNavigate={handleNavigate} />;
      case 'library':
        return <LibraryPage onNavigate={handleNavigate} />;
      case 'placement':
        return <PlacementPage onNavigate={handleNavigate} />;
      case 'campus-tour':
        return <CampusTourPage onNavigate={handleNavigate} />;
      case 'accreditations':
        return <AffiliationsPage onNavigate={handleNavigate} />;
      case 'student-life':
        return <StudentLifePage onNavigate={handleNavigate} />;
      case 'distance-learning':
        return <DistanceLearningPage onNavigate={handleNavigate} />;
      case 'career-counselor':
        return <CareerCounselorPage onNavigate={handleNavigate} />;
      case 'downloads':
        return <DownloadsPage onNavigate={handleNavigate} />;
      case 'news-events':
        return <NewsEventsPage onNavigate={handleNavigate} />;
      case 'alumni':
        return <AlumniPage onNavigate={handleNavigate} />;
      case 'about':
        return <AboutPage onNavigate={handleNavigate} />;
      case 'research':
        return <ResearchPage onNavigate={handleNavigate} />;
      case 'hostel-life':
        return <HostelLifePage onNavigate={handleNavigate} />;
      case 'contact':
        return <ContactPage onNavigate={handleNavigate} />;
      case 'payment-portal':
        return <GlobalPaymentPortalPage onNavigate={handleNavigate} />;
      case 'privacy-policy':
        return <PrivacyPolicyPage onNavigate={handleNavigate} />;
      case 'terms':
        return <TermsPage onNavigate={handleNavigate} />;
      case 'google-ecosystem':
        return <GoogleEcosystemPage onNavigate={handleNavigate} />;
      case 'teacher-portal':
        return <TeacherPortalPage onNavigate={handleNavigate} />;
      case 'admin-portal':
        return <AdminDashboardPage onNavigate={handleNavigate} />;
      case 'school-wing':
        return <SchoolWingPage onNavigate={handleNavigate} />;
      case 'subjects':
        return <SubjectsPage onNavigate={handleNavigate} />;
      case 'not-found':
        return <NotFoundPage onNavigate={handleNavigate} />;
      default:
        return <NotFoundPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 font-sans selection:bg-red-500 selection:text-white">
      {/* Dynamic SEO Meta, Canonicals, OpenGraph, Twitter & Breadcrumbs */}
      <SEOHead currentPage={currentPage} />

      {/* Universal Top Navigation Header with 20-Page Selector */}
      <Header
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
        onOpenDepositWithdraw={handleOpenDepositWithdraw}
      />

      {/* Main Active Page View */}
      <main className="flex-1">
        {renderCurrentPage()}
      </main>

      {/* Universal Global Footer */}
      <Footer
        onNavigate={handleNavigate}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
        onOpenDepositWithdraw={handleOpenDepositWithdraw}
      />

      {/* Quick Search Spotlight Modal */}
      <QuickSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigate={handleNavigate}
      />

      {/* Interactive AI Admission Counselor Widget */}
      <LiveChatWidget onNavigate={handleNavigate} />

      {/* Universal Deposit & Withdraw Desk Modal */}
      {isDepositWithdrawModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsDepositWithdrawModalOpen(false);
          }}
        >
          <div className="relative w-full max-w-5xl my-auto max-h-[94vh] overflow-y-auto rounded-3xl shadow-2xl animate-in zoom-in-95 duration-200">
            <DepositWithdrawDesk
              isModal={true}
              initialTab={depositWithdrawTab}
              onClose={() => setIsDepositWithdrawModalOpen(false)}
            />
          </div>
        </div>
      )}

      {/* PWA App Install Modal */}
      <InstallAppModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        onNavigate={handleNavigate}
      />

      {/* Mobile PWA Install Prompt Banner */}
      <MobileInstallBanner onOpenModal={() => setIsInstallModalOpen(true)} />

      {/* Offline Status Connectivity Banner */}
      <OfflineIndicator />

      {/* Cookie Consent Banner */}
      <CookieConsentBanner onNavigate={handleNavigate} />

      {/* Floating Custom Academic Plan Launcher when student has selected items */}
      {customDraftCount > 0 && (
        <button
          type="button"
          onClick={() => {
            setCustomPlanMode('build');
            setIsCustomPlanModalOpen(true);
          }}
          className="fixed bottom-24 right-5 z-40 px-4 py-3 rounded-2xl bg-gradient-to-r from-[#8B0000] to-red-700 hover:from-red-800 hover:to-red-700 text-white font-black text-xs shadow-2xl border-2 border-amber-400 flex items-center gap-2 cursor-pointer"
        >
          <span>My Custom Plan ({customDraftCount} Kept) &rarr;</span>
        </button>
      )}

      {/* Global Custom Degrees, Diplomas, Courses & Subjects Modal */}
      <CustomAcademicPlanModal
        isOpen={isCustomPlanModalOpen}
        initialMode={customPlanMode}
        initialCategory={customPlanCategory}
        onClose={() => setIsCustomPlanModalOpen(false)}
      />
    </div>
  );
}
