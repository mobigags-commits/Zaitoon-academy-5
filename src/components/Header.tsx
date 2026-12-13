import React, { useState } from 'react';
import { PageId } from '../types';
import { PAGES_MANIFEST } from '../data/academyData';
import { PAGES_SEO_METADATA } from '../data/seoData';
import { ZaitoonLogo } from './ZaitoonLogo';
import { PWAInstallButton } from './PWAInstallButton';
import {
  GraduationCap,
  Award,
  BookOpen,
  PhoneCall,
  Search,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  ShieldCheck,
  LayoutDashboard,
  Layers,
  Globe2,
  CalendarDays,
  FileText,
  MessageCircle,
  CreditCard,
  Download,
  Smartphone,
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Lock
} from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenSearch: () => void;
  onOpenInstallModal: () => void;
  onOpenDepositWithdraw?: (tab?: 'overview' | 'deposit' | 'withdraw' | 'history') => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  onOpenSearch,
  onOpenInstallModal,
  onOpenDepositWithdraw
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pagesDropdownOpen, setPagesDropdownOpen] = useState(false);
  const [academicsDropdownOpen, setAcademicsDropdownOpen] = useState(false);

  const isHome = currentPage === 'home';

  const handlePageSelect = (pageId: PageId) => {
    onNavigate(pageId);
    setMobileMenuOpen(false);
    setPagesDropdownOpen(false);
    setAcademicsDropdownOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 w-full transition-all duration-300 font-sans shadow-md">
      {/* Top Notification & Announcements Bar */}
      <div className="bg-[#1e293b] text-slate-200 text-xs py-2 px-4 border-b border-slate-700/60">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-red-600/90 text-white font-semibold text-[11px] animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
              ADMISSIONS OPEN 2026-27
            </span>
            <span className="hidden sm:inline text-slate-300 font-medium truncate max-w-md">
              داخلے جاری ہیں | 100% Merit & Need-Based Scholarships Available Across All The World's Degrees & Diplomas
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 text-xs font-medium ml-auto">
            <a
              href="https://wa.me/923447956085?text=Assalam-o-Alaikum%2C%20I%20want%20information%20regarding%20Zaitoon%20Roots%20Academy%20Admissions%20and%20Programs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all shadow-sm transform hover:scale-105"
              id="topbar-whatsapp-btn"
            >
              <MessageCircle className="w-3.5 h-3.5 fill-current" />
              <span className="hidden xs:inline">Owner WhatsApp:</span>
              <span className="font-mono">0344-7956085</span>
            </a>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <button
              onClick={() => {
                if (onOpenDepositWithdraw) {
                  onOpenDepositWithdraw('overview');
                } else {
                  handlePageSelect('payment-portal');
                }
              }}
              className="text-emerald-400 hover:text-emerald-300 font-bold hidden sm:flex items-center gap-1 cursor-pointer transition-colors"
              title="Deposit Funds or Withdraw"
            >
              <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400" />
              <span>Deposit & Withdraw (ڈپازٹ و ودڈرا)</span>
            </button>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <button
              onClick={onOpenInstallModal}
              className="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer transition-colors"
              title="Download and Install Official App"
            >
              <Download className="w-3.5 h-3.5 animate-bounce" />
              <span>Install App (موبائل ایپ)</span>
            </button>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <a
              href="/verification"
              onClick={(e) => { e.preventDefault(); handlePageSelect('verification'); }}
              className="hover:text-amber-400 transition-colors hidden sm:flex items-center gap-1 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Verify Credential</span>
            </a>
            <span className="text-slate-600 hidden md:inline">|</span>
            <a
              href="/teacher-portal"
              onClick={(e) => { e.preventDefault(); handlePageSelect('teacher-portal'); }}
              className="hover:text-amber-300 text-amber-400 font-bold hidden md:flex items-center gap-1 cursor-pointer transition-colors"
              title="Teachers & Faculty Management Portal"
            >
              <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
              <span>Teachers Portal</span>
            </a>
            <span className="text-slate-600 hidden md:inline">|</span>
            <a
              href="/admin-portal"
              onClick={(e) => { e.preventDefault(); handlePageSelect('admin-portal'); }}
              className="hover:text-rose-300 text-rose-400 font-bold hidden md:flex items-center gap-1 cursor-pointer transition-colors"
              title="Executive Admin & Treasury Command Center"
            >
              <Lock className="w-3.5 h-3.5 text-rose-400" />
              <span>Admin Portal (ایڈمن پورٹل)</span>
            </a>
            <span className="text-slate-600 hidden md:inline">|</span>
            <a
              href="/lms-portal"
              onClick={(e) => { e.preventDefault(); handlePageSelect('lms-portal'); }}
              className="hover:text-amber-400 transition-colors hidden lg:flex items-center gap-1 cursor-pointer"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-blue-400" />
              <span>LMS</span>
            </a>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <ThemeToggle variant="compact" />
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div
        className={`${
          isHome
            ? 'bg-[#8B0000] text-white border-b border-red-900/60 shadow-xl'
            : 'bg-white text-slate-800 border-b border-slate-200 shadow-sm'
        } transition-colors duration-300`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Official Heraldic Logo & Brand Identity */}
          <a
            href="/"
            onClick={(e) => { e.preventDefault(); handlePageSelect('home'); }}
            className="flex items-center text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-2xl"
            id="brand-logo-btn"
            title="Zaitoon Roots Academy - Official Home"
          >
            <ZaitoonLogo variant="horizontal" size="md" isDark={isHome} showUrdu={true} showMotto={true} />
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            <a
              href="/"
              onClick={(e) => { e.preventDefault(); handlePageSelect('home'); }}
              className={`px-3 py-2 rounded-lg font-semibold text-sm transition-all ${
                currentPage === 'home'
                  ? isHome
                    ? 'bg-white/20 text-white shadow-sm'
                    : 'bg-red-50 text-red-700 font-bold'
                  : isHome
                  ? 'text-rose-100 hover:bg-white/10 hover:text-white'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              Home
            </a>

            {/* Academics Dropdown (Degrees & Diplomas) */}
            <div className="relative">
              <button
                onClick={() => setAcademicsDropdownOpen(!academicsDropdownOpen)}
                onMouseEnter={() => setAcademicsDropdownOpen(true)}
                className={`px-3 py-2 rounded-lg font-semibold text-sm flex items-center gap-1 transition-all ${
                  currentPage === 'degrees' || currentPage === 'diplomas' || currentPage === 'career-counselor'
                    ? isHome
                      ? 'bg-white/20 text-white font-bold'
                      : 'bg-red-50 text-red-700 font-bold'
                    : isHome
                    ? 'text-rose-100 hover:bg-white/10'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>World Programs</span>
                <ChevronDown className="w-4 h-4 opacity-80" />
              </button>

              {academicsDropdownOpen && (
                <div
                  onMouseLeave={() => setAcademicsDropdownOpen(false)}
                  className="absolute left-0 mt-1 w-80 bg-white text-slate-800 rounded-xl shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                >
                  <div className="px-4 py-2 border-b border-slate-100 bg-slate-50/70">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">All The World's Programs</p>
                  </div>
                  <a
                    href="/degrees"
                    onClick={(e) => { e.preventDefault(); handlePageSelect('degrees'); }}
                    className="w-full text-left px-4 py-3 hover:bg-red-50/80 flex items-start gap-3 transition-colors group"
                  >
                    <div className="p-2 rounded-lg bg-red-100 text-red-700 group-hover:bg-red-600 group-hover:text-white transition-colors">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 group-hover:text-red-700">All The World's Degrees</p>
                      <p className="text-xs text-slate-500">BS, MS, MPhil, PhD, MBBS, Engineering & Law</p>
                    </div>
                  </a>
                  <a
                    href="/diplomas"
                    onClick={(e) => { e.preventDefault(); handlePageSelect('diplomas'); }}
                    className="w-full text-left px-4 py-3 hover:bg-red-50/80 flex items-start gap-3 transition-colors group"
                  >
                    <div className="p-2 rounded-lg bg-amber-100 text-amber-800 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 group-hover:text-amber-700">All The World's Diplomas</p>
                      <p className="text-xs text-slate-500">AI, Cyber, Full-Stack, EV, ACCA, MLT & Media</p>
                    </div>
                  </a>
                  <a
                    href="/school-wing"
                    onClick={(e) => { e.preventDefault(); handlePageSelect('school-wing'); }}
                    className="w-full text-left px-4 py-3 hover:bg-red-50/80 flex items-start gap-3 transition-colors group"
                  >
                    <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">School Wing (Playgroup – 10th Class)</p>
                      <p className="text-xs text-slate-500">Nursery, KG, Primary (1–5), Middle (6–8) & Matric (9–10)</p>
                    </div>
                  </a>
                  <a
                    href="/subjects"
                    onClick={(e) => { e.preventDefault(); handlePageSelect('subjects'); }}
                    className="w-full text-left px-4 py-3 hover:bg-red-50/80 flex items-start gap-3 transition-colors group"
                  >
                    <div className="p-2 rounded-lg bg-blue-100 text-blue-700 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 group-hover:text-blue-700">All World Individual Subjects</p>
                      <p className="text-xs text-slate-500">Physics, AI, Python, MBBS Prep, Law, Languages & More</p>
                    </div>
                  </a>
                  <a
                    href="/career-counselor"
                    onClick={(e) => { e.preventDefault(); handlePageSelect('career-counselor'); }}
                    className="w-full text-left px-4 py-3 hover:bg-red-50/80 flex items-start gap-3 transition-colors group"
                  >
                    <div className="p-2 rounded-lg bg-purple-100 text-purple-700 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 group-hover:text-purple-700">AI Career Path Matcher</p>
                      <p className="text-xs text-slate-500">Smart aptitude test to find your ideal program</p>
                    </div>
                  </a>
                </div>
              )}
            </div>

            <a
              href="/school-wing"
              onClick={(e) => { e.preventDefault(); handlePageSelect('school-wing'); }}
              className={`px-3 py-2 rounded-lg font-bold text-sm transition-all ${
                currentPage === 'school-wing'
                  ? isHome
                    ? 'bg-white/20 text-white font-bold'
                    : 'bg-red-50 text-red-700 font-bold'
                  : isHome
                  ? 'text-emerald-200 hover:bg-white/10'
                  : 'text-emerald-700 hover:bg-emerald-50'
              }`}
              title="Complete Schooling: Playgroup to 10th Class (Matric)"
            >
              School (PG–10th)
            </a>

            <a
              href="/subjects"
              onClick={(e) => { e.preventDefault(); handlePageSelect('subjects'); }}
              className={`px-3 py-2 rounded-lg font-bold text-sm transition-all ${
                currentPage === 'subjects'
                  ? isHome
                    ? 'bg-white/20 text-white font-bold'
                    : 'bg-red-50 text-red-700 font-bold'
                  : isHome
                  ? 'text-amber-200 hover:bg-white/10'
                  : 'text-red-700 hover:bg-red-50'
              }`}
              title="All The World's Individual Subjects"
            >
              Subjects
            </a>

            <a
              href="/admissions"
              onClick={(e) => { e.preventDefault(); handlePageSelect('admissions'); }}
              className={`px-3 py-2 rounded-lg font-semibold text-sm transition-all ${
                currentPage === 'admissions'
                  ? isHome
                    ? 'bg-white/20 text-white font-bold'
                    : 'bg-red-50 text-red-700 font-bold'
                  : isHome
                  ? 'text-rose-100 hover:bg-white/10'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Admissions
            </a>

            <a
              href="/fee-scholarship"
              onClick={(e) => { e.preventDefault(); handlePageSelect('fee-scholarship'); }}
              className={`px-3 py-2 rounded-lg font-semibold text-sm transition-all ${
                currentPage === 'fee-scholarship'
                  ? isHome
                    ? 'bg-white/20 text-white font-bold'
                    : 'bg-red-50 text-red-700 font-bold'
                  : isHome
                  ? 'text-rose-100 hover:bg-white/10'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Fee & Aid
            </a>

            <a
              href="/payment-portal"
              onClick={(e) => { e.preventDefault(); handlePageSelect('payment-portal'); }}
              className={`px-3 py-2 rounded-lg font-bold text-sm flex items-center gap-1.5 transition-all ${
                currentPage === 'payment-portal'
                  ? isHome
                    ? 'bg-amber-400 text-slate-950 font-black'
                    : 'bg-emerald-600 text-white font-black'
                  : isHome
                  ? 'text-amber-300 hover:bg-amber-400/20 hover:text-white'
                  : 'text-emerald-700 hover:bg-emerald-50'
              }`}
              id="header-nav-pay-fee"
            >
              <CreditCard className="w-4 h-4" />
              <span>Pay Fee (فیس ادائیگی)</span>
            </a>

            <a
              href="/faculty"
              onClick={(e) => { e.preventDefault(); handlePageSelect('faculty'); }}
              className={`px-3 py-2 rounded-lg font-semibold text-sm transition-all ${
                currentPage === 'faculty'
                  ? isHome
                    ? 'bg-white/20 text-white font-bold'
                    : 'bg-red-50 text-red-700 font-bold'
                  : isHome
                  ? 'text-rose-100 hover:bg-white/10'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Faculty
            </a>

            <a
              href="/teacher-portal"
              onClick={(e) => { e.preventDefault(); handlePageSelect('teacher-portal'); }}
              className={`px-3 py-2 rounded-lg font-bold text-sm flex items-center gap-1.5 transition-all ${
                currentPage === 'teacher-portal'
                  ? isHome
                    ? 'bg-amber-400 text-slate-950 font-black'
                    : 'bg-indigo-600 text-white font-black'
                  : isHome
                  ? 'text-amber-200 hover:bg-white/10'
                  : 'text-indigo-700 hover:bg-indigo-50'
              }`}
              title="Teachers & Faculty Management Portal"
            >
              <GraduationCap className="w-4 h-4 text-amber-400" />
              <span>Teachers Portal (اساتذہ پورٹل)</span>
            </a>

            {/* All Pages Mega Menu Dropdown */}
            <div className="relative">
              <button
                onClick={() => setPagesDropdownOpen(!pagesDropdownOpen)}
                className={`px-3 py-2 rounded-lg font-semibold text-sm flex items-center gap-1.5 transition-all ${
                  pagesDropdownOpen
                    ? isHome
                      ? 'bg-white/25 text-white'
                      : 'bg-slate-100 text-slate-900'
                    : isHome
                    ? 'bg-white/10 text-amber-200 border border-amber-400/40 hover:bg-white/20'
                    : 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                }`}
              >
                <Layers className="w-4 h-4 text-amber-400" />
                <span>All 31 Pages</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {pagesDropdownOpen && (
                <div
                  onMouseLeave={() => setPagesDropdownOpen(false)}
                  className="absolute right-0 mt-2 w-[720px] max-h-[80vh] overflow-y-auto bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-200 p-5 z-50 grid grid-cols-2 gap-3 animate-in fade-in zoom-in-95 duration-150"
                >
                  <div className="col-span-2 pb-2 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Zaitoon Roots Academy — All 31 Institutional Pages</h4>
                      <p className="text-xs text-slate-500">مکمل 31 صفحات ڈائرکٹری اور فوری نیویگیشن</p>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 bg-red-100 text-red-700 rounded-full">
                      31 Comprehensive Portals
                    </span>
                  </div>

                  {PAGES_MANIFEST.map((page) => {
                    const pagePath = PAGES_SEO_METADATA[page.id]?.path || (page.id === 'home' ? '/' : `/${page.id}`);
                    return (
                      <a
                        key={page.id}
                        href={pagePath}
                        onClick={(e) => { e.preventDefault(); handlePageSelect(page.id); }}
                        className={`text-left p-2.5 rounded-xl flex items-start gap-3 transition-all border ${
                          currentPage === page.id
                            ? 'bg-red-50 border-red-300 text-red-800 font-semibold'
                            : 'bg-slate-50/50 border-slate-100 hover:bg-slate-100 hover:border-slate-300'
                        }`}
                      >
                        <span className="w-6 h-6 rounded-md bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0">
                          {page.pageNumber}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{page.title}</p>
                          <p className="text-[10px] text-slate-500 truncate">{page.urduTitle}</p>
                        </div>
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Right Action Icons & Apply Now Button */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onOpenSearch}
              className={`p-2.5 rounded-xl transition-all cursor-pointer ${
                isHome
                  ? 'bg-white/10 hover:bg-white/20 text-rose-100 hover:text-white'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
              title="Search Degrees & Diplomas"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>

            <a
              href="https://wa.me/923447956085?text=Assalam-o-Alaikum%2C%20I%20want%20information%20regarding%20Zaitoon%20Roots%20Academy%20Admissions%20and%20Programs"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden xl:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all shadow-sm transform hover:-translate-y-0.5"
              id="header-whatsapp-chat-btn"
              title="Chat directly with Owner / Management on WhatsApp"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>WhatsApp: 0344-7956085</span>
            </a>

            {/* Quick Deposit & Withdraw Button */}
            <button
              onClick={() => {
                if (onOpenDepositWithdraw) {
                  onOpenDepositWithdraw('overview');
                } else {
                  handlePageSelect('payment-portal');
                }
              }}
              className={`hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold text-xs shadow-sm transition-all transform hover:-translate-y-0.5 cursor-pointer border ${
                isHome
                  ? 'bg-emerald-600/90 hover:bg-emerald-500 text-white border-emerald-400/40 shadow-emerald-950/40'
                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-300'
              }`}
              title="Deposit funds or Request Withdrawal"
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>Deposit / Withdraw</span>
              <span className="text-[10px] px-1 py-0.5 rounded bg-black/20 font-mono">
                ڈپازٹ و ودڈرا
              </span>
            </button>

            {/* PWA Install Button in Header */}
            <PWAInstallButton onOpenModal={onOpenInstallModal} variant="header" />

            <a
              href="/admissions"
              onClick={(e) => { e.preventDefault(); handlePageSelect('admissions'); }}
              className={`hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm shadow-md transition-all transform hover:-translate-y-0.5 cursor-pointer ${
                isHome
                  ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 hover:from-amber-300 hover:to-amber-400'
                  : 'bg-gradient-to-r from-red-700 to-red-600 text-white hover:from-red-800 hover:to-red-700'
              }`}
              id="header-apply-btn"
            >
              <Sparkles className="w-4 h-4" />
              <span>Apply Online</span>
            </a>

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`lg:hidden p-2.5 rounded-xl transition-colors ${
                isHome ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-800'
              }`}
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-900 text-white border-b border-slate-800 px-4 py-6 max-h-[85vh] overflow-y-auto animate-in slide-in-from-top-4 duration-200">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
            <span className="text-sm font-bold text-slate-300">Zaitoon Roots Academy Menu</span>
            <div className="flex items-center gap-2">
              <ThemeToggle variant="compact" />
              <span className="text-xs px-2 py-0.5 bg-red-600 rounded text-white font-medium">31 Pages</span>
            </div>
          </div>

          {/* Quick Admin Portal & Teachers Portal in Mobile Drawer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
            <a
              href="/admin-portal"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                handlePageSelect('admin-portal');
              }}
              className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-red-800 to-amber-700 hover:from-red-700 hover:to-amber-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer border border-amber-500/30"
            >
              <Lock className="w-4 h-4 text-amber-300" />
              <span>Admin & Treasury Portal (ایڈمن پورٹل)</span>
            </a>

            <a
              href="/teacher-portal"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                handlePageSelect('teacher-portal');
              }}
              className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-purple-700 hover:from-indigo-600 hover:to-purple-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer border border-indigo-400/30"
            >
              <GraduationCap className="w-4 h-4 text-amber-300" />
              <span>Teachers Portal (اساتذہ پورٹل)</span>
            </a>
          </div>

          {/* Quick Deposit & Withdraw in Mobile Drawer */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenDepositWithdraw) {
                  onOpenDepositWithdraw('deposit');
                } else {
                  handlePageSelect('payment-portal');
                }
              }}
              className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition"
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>Deposit (ڈپازٹ)</span>
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenDepositWithdraw) {
                  onOpenDepositWithdraw('withdraw');
                } else {
                  handlePageSelect('payment-portal');
                }
              }}
              className="py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Withdraw (ودڈرا)</span>
            </button>
          </div>

          {/* Quick Owner WhatsApp in Mobile Drawer */}
          <a
            href="https://wa.me/923447956085?text=Assalam-o-Alaikum%2C%20I%20want%20information%20regarding%20Zaitoon%20Roots%20Academy%20Admissions%20and%20Programs"
            target="_blank"
            rel="noopener noreferrer"
            className="mb-3 w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md"
          >
            <MessageCircle className="w-4 h-4 fill-current" />
            <span>Owner Direct WhatsApp: 0344-7956085</span>
          </a>

          {/* Quick Mobile App Install in Drawer */}
          <PWAInstallButton
            onOpenModal={() => {
              setMobileMenuOpen(false);
              onOpenInstallModal();
            }}
            variant="drawer"
            className="mb-4"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PAGES_MANIFEST.map((page) => {
              const pagePath = PAGES_SEO_METADATA[page.id]?.path || (page.id === 'home' ? '/' : `/${page.id}`);
              return (
                <a
                  key={page.id}
                  href={pagePath}
                  onClick={(e) => { e.preventDefault(); handlePageSelect(page.id); }}
                  className={`text-left px-3 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                    currentPage === page.id
                      ? 'bg-red-700 text-white font-bold'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span className="w-6 h-6 rounded bg-slate-700 text-[11px] font-bold flex items-center justify-center">
                    {page.pageNumber}
                  </span>
                  <div>
                    <p className="text-xs font-semibold">{page.title}</p>
                    <p className="text-[10px] text-slate-400">{page.urduTitle}</p>
                  </div>
                </a>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col gap-3">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenDepositWithdraw) {
                  onOpenDepositWithdraw('overview');
                } else {
                  handlePageSelect('payment-portal');
                }
              }}
              className="w-full py-3 rounded-xl font-bold text-center bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              <Wallet className="w-4 h-4" />
              <span>Deposit & Withdraw Funds (فیس، ڈپازٹ و ودڈرا)</span>
            </button>

            <a
              href="/admissions"
              onClick={(e) => { e.preventDefault(); handlePageSelect('admissions'); }}
              className="w-full py-3 rounded-xl font-bold text-center bg-amber-400 text-slate-950 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Apply Online for Admissions 2026-27</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
