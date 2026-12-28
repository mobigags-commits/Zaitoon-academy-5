import React from 'react';
import { PageId } from '../types';
import { PAGES_MANIFEST, CAMPUS_LOCATIONS } from '../data/academyData';
import { PAGES_SEO_METADATA } from '../data/seoData';
import { ZaitoonLogo } from './ZaitoonLogo';
import {
  GraduationCap,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Award,
  Globe,
  ArrowUpRight,
  Heart,
  MessageCircle,
  CreditCard,
  Lock,
  ArrowDownLeft,
  Wallet
} from 'lucide-react';

interface FooterProps {
  onNavigate: (page: PageId) => void;
  onOpenInstallModal?: () => void;
  onOpenDepositWithdraw?: (tab?: 'overview' | 'deposit' | 'withdraw' | 'history') => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenInstallModal, onOpenDepositWithdraw }) => {
  const handleNav = (pageId: PageId) => {
    onNavigate(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getPath = (id: PageId) => PAGES_SEO_METADATA[id]?.path || (id === 'home' ? '/' : `/${id}`);

  const handleDegreeFilter = (faculty: string) => {
    const targetUrl = `/degrees?faculty=${encodeURIComponent(faculty)}`;
    onNavigate('degrees');
    if (typeof window !== 'undefined') {
      window.history.pushState({ pageId: 'degrees' }, '', targetUrl);
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('zra-degree-filter', { detail: { faculty } }));
      }, 30);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0f172a] text-slate-300 font-sans border-t border-slate-800">
      {/* Accreditation & Quality Trust Banner */}
      <div className="bg-[#0b1120] border-b border-slate-800/80 py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-wider">Officially Recognized & Accredited</p>
              <p className="text-xs text-slate-400">HEC Recognized Standards • WES Verified Equivalency • ISO 9001:2015 Certified</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-400">
            <span className="px-3 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200">PEC Aligned</span>
            <span className="px-3 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200">PNC & PCP Recognized</span>
            <span className="px-3 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200">Pakistan Bar Council</span>
            <span className="px-3 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200">UK / Canada Credit Transfer</span>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Directory */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Info & Motto */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <a
                href="/"
                onClick={(e) => { e.preventDefault(); handleNav('home'); }}
                className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-2xl inline-block"
                title="Zaitoon Roots Academy - Official Home"
              >
                <ZaitoonLogo variant="horizontal" size="md" isDark={true} showUrdu={true} showMotto={true} />
              </a>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed pr-4">
              Zaitoon Roots Academy is a premier international higher education and professional training institution offering complete All The World's Degrees, cutting-edge technology diplomas, executive certifications, and distance learning programs worldwide.
            </p>

            <div className="pt-2 flex flex-col gap-2.5 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>Main Campus: Zaitoon Academic Boulevard, Sector H-12, Islamabad, Pakistan</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span>UAN Helpline: +92 51 8892000</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-emerald-400">Owner WhatsApp:</span>
                  <a
                    href="https://wa.me/923447956085?text=Assalam-o-Alaikum%2C%20I%20want%20information%20regarding%20Zaitoon%20Roots%20Academy%20Admissions%20and%20Programs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono font-bold text-white hover:text-emerald-300 underline underline-offset-2 flex items-center gap-1"
                  >
                    <span>0344-7956085</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-600/80 text-white font-sans no-underline font-bold">Chat Now</span>
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Admissions: admissions@zaitoonroots.edu | Info: info@zaitoonroots.edu</span>
              </div>

              {/* Install Mobile & PC App Card */}
              {onOpenInstallModal && (
                <div className="pt-2">
                  <button
                    onClick={onOpenInstallModal}
                    className="w-full sm:w-auto inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-700 to-amber-600 hover:from-red-600 hover:to-amber-500 text-white font-bold text-xs shadow-md transition transform hover:-translate-y-0.5 cursor-pointer border border-amber-400/40"
                  >
                    <img src="/pwa-192x192.png" alt="App" className="w-5 h-5 rounded object-contain bg-white p-0.5" />
                    <div className="text-left">
                      <p className="leading-tight">Install Official App</p>
                      <p className="text-[10px] text-amber-200 font-normal">موبائل و کمپیوٹر پر ڈاؤنلوڈ کریں</p>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Academic Portals Column */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white tracking-wider uppercase border-b border-slate-800 pb-2">
              World Academics
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <a href={getPath('degrees')} onClick={(e) => { e.preventDefault(); handleNav('degrees'); }} className="hover:text-red-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>All The World's Degrees</span>
                </a>
              </li>
              <li>
                <a href={getPath('diplomas')} onClick={(e) => { e.preventDefault(); handleNav('diplomas'); }} className="hover:text-red-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>All The World's Diplomas</span>
                </a>
              </li>
              <li>
                <a href={getPath('distance-learning')} onClick={(e) => { e.preventDefault(); handleNav('distance-learning'); }} className="hover:text-red-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Global Distance Campus</span>
                </a>
              </li>
              <li>
                <a href={getPath('career-counselor')} onClick={(e) => { e.preventDefault(); handleNav('career-counselor'); }} className="hover:text-red-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>AI Career Path Matcher</span>
                </a>
              </li>
              <li>
                <a href={getPath('faculty')} onClick={(e) => { e.preventDefault(); handleNav('faculty'); }} className="hover:text-red-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>PhD Faculty & Research</span>
                </a>
              </li>
              <li>
                <a href={getPath('teacher-portal')} onClick={(e) => { e.preventDefault(); handleNav('teacher-portal'); }} className="text-amber-400 font-bold hover:text-amber-300 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5 text-amber-400" />
                  <span>Teachers & Faculty Portal (اساتذہ پورٹل)</span>
                </a>
              </li>
              <li>
                <a href="/degrees?faculty=College+%26+Intermediate" onClick={(e) => { e.preventDefault(); handleDegreeFilter('College & Intermediate'); }} className="hover:text-amber-300 transition-colors flex items-center gap-1.5 text-amber-200 font-semibold">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>College (FA/FSc/ICS/A-Level)</span>
                </a>
              </li>
              <li>
                <a href="/degrees?faculty=Arts%2C+Humanities+%26+Design" onClick={(e) => { e.preventDefault(); handleDegreeFilter('Arts, Humanities & Design'); }} className="hover:text-red-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Arts & Humanities Degrees</span>
                </a>
              </li>
              <li>
                <a href="/degrees?faculty=Natural+%26+Applied+Sciences" onClick={(e) => { e.preventDefault(); handleDegreeFilter('Natural & Applied Sciences'); }} className="hover:text-red-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Pure & Natural Sciences</span>
                </a>
              </li>
              <li>
                <a href={getPath('school-wing')} onClick={(e) => { e.preventDefault(); handleNav('school-wing'); }} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>School Wing (PG–10th / Matric)</span>
                </a>
              </li>
              <li>
                <a href={getPath('subjects')} onClick={(e) => { e.preventDefault(); handleNav('subjects'); }} className="hover:text-sky-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>All World Subjects</span>
                </a>
              </li>
              <li>
                <a href={getPath('calendar')} onClick={(e) => { e.preventDefault(); handleNav('calendar'); }} className="hover:text-red-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Academic Calendar & Exams</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Admissions & Student Hub */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white tracking-wider uppercase border-b border-slate-800 pb-2">
              Student Portals
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <a href={getPath('admissions')} onClick={(e) => { e.preventDefault(); handleNav('admissions'); }} className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Online Admission Desk</span>
                </a>
              </li>
              <li>
                <a href={getPath('fee-scholarship')} onClick={(e) => { e.preventDefault(); handleNav('fee-scholarship'); }} className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Fee & Scholarships 2026-27</span>
                </a>
              </li>
              <li>
                <a href={getPath('payment-portal')} onClick={(e) => { e.preventDefault(); handleNav('payment-portal'); }} className="text-amber-400 font-bold hover:text-amber-300 transition-colors flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-amber-400" />
                  <span>Global Payment Portal (فیس ادائیگی)</span>
                </a>
              </li>
              <li>
                <button
                  onClick={() => {
                    if (onOpenDepositWithdraw) onOpenDepositWithdraw('deposit');
                    else handleNav('payment-portal');
                  }}
                  className="text-emerald-400 font-bold hover:text-emerald-300 transition-colors flex items-center gap-1.5 cursor-pointer text-left"
                >
                  <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Deposit Funds (فنڈز و فیس ڈپازٹ)</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    if (onOpenDepositWithdraw) onOpenDepositWithdraw('withdraw');
                    else handleNav('payment-portal');
                  }}
                  className="text-rose-400 font-bold hover:text-rose-300 transition-colors flex items-center gap-1.5 cursor-pointer text-left"
                >
                  <ArrowUpRight className="w-3.5 h-3.5 text-rose-400" />
                  <span>Withdraw & Refund (ودڈرا رقم نکلوائیں)</span>
                </button>
              </li>
              <li>
                <a href={getPath('lms-portal')} onClick={(e) => { e.preventDefault(); handleNav('lms-portal'); }} className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Student LMS & Grades Portal</span>
                </a>
              </li>
              <li>
                <a href={getPath('verification')} onClick={(e) => { e.preventDefault(); handleNav('verification'); }} className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Online Degree Verification</span>
                </a>
              </li>
              <li>
                <a href={getPath('library')} onClick={(e) => { e.preventDefault(); handleNav('library'); }} className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Digital E-Library Vault</span>
                </a>
              </li>
              <li>
                <a href={getPath('placement')} onClick={(e) => { e.preventDefault(); handleNav('placement'); }} className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Corporate Placement Cell</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Institutional Directory */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white tracking-wider uppercase border-b border-slate-800 pb-2">
              Institution
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <a href={getPath('research')} onClick={(e) => { e.preventDefault(); handleNav('research'); }} className="hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Research & Innovations Wing</span>
                </a>
              </li>
              <li>
                <a href={getPath('campus-tour')} onClick={(e) => { e.preventDefault(); handleNav('campus-tour'); }} className="hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Campus Tour & Facilities</span>
                </a>
              </li>
              <li>
                <a href={getPath('hostel-life')} onClick={(e) => { e.preventDefault(); handleNav('hostel-life'); }} className="hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Hostels & Campus Residencies</span>
                </a>
              </li>
              <li>
                <a href={getPath('accreditations')} onClick={(e) => { e.preventDefault(); handleNav('accreditations'); }} className="hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>International Accreditations</span>
                </a>
              </li>
              <li>
                <a href={getPath('student-life')} onClick={(e) => { e.preventDefault(); handleNav('student-life'); }} className="hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Clubs, Societies & Sports</span>
                </a>
              </li>
              <li>
                <a href={getPath('downloads')} onClick={(e) => { e.preventDefault(); handleNav('downloads'); }} className="hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Prospectus & Downloads Hub</span>
                </a>
              </li>
              <li>
                <a href={getPath('news-events')} onClick={(e) => { e.preventDefault(); handleNav('news-events'); }} className="hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>News & Convocation Gallery</span>
                </a>
              </li>
              <li>
                <a href={getPath('alumni')} onClick={(e) => { e.preventDefault(); handleNav('alumni'); }} className="hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Alumni Global Hall of Fame</span>
                </a>
              </li>
              <li>
                <a href={getPath('about')} onClick={(e) => { e.preventDefault(); handleNav('about'); }} className="hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>About ZRA & Leadership</span>
                </a>
              </li>
              <li>
                <a href={getPath('contact')} onClick={(e) => { e.preventDefault(); handleNav('contact'); }} className="hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Contact Campuses & Helpdesk</span>
                </a>
              </li>
              <li>
                <a href={getPath('admin-portal')} onClick={(e) => { e.preventDefault(); handleNav('admin-portal'); }} className="text-amber-400 font-bold hover:text-amber-300 transition-colors flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Executive Admin & Treasury Portal</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Global Payment Methods Showcase Banner */}
        <div className="mt-12 pt-8 border-t border-slate-800/80 bg-slate-950/60 rounded-3xl p-6 border border-slate-800">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 block mb-1">
                INSTITUTIONAL TREASURY & GLOBAL FINANCIAL CLEARANCE
              </span>
              <h4 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-400" />
                <span>All The World's Payment Gateways Accepted (تمام عالمی ادائیگی کے طریقے)</span>
              </h4>
            </div>
            <a
              href={getPath('payment-portal')}
              onClick={(e) => { e.preventDefault(); handleNav('payment-portal'); }}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 self-start lg:self-auto shadow-md transition-colors"
            >
              <span>Launch Global Payment Portal</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-rose-400">
              JazzCash
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-emerald-400">
              EasyPaisa
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-sky-400">
              Raast (SBP)
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-indigo-400">
              Visa & Mastercard
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-blue-400">
              1Bill (30+ Banks)
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-red-400">
              Meezan & HBL Challan
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-amber-400">
              PayPal
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200">
              Apple & Google Pay
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-teal-400">
              Middle East Mada / STC
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-blue-300">
              SWIFT Wire
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-yellow-500">
              Western Union
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-emerald-300">
              Wise & Payoneer
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-orange-400">
              Crypto (USDT / BTC)
            </span>
          </div>
        </div>

        {/* 29 Pages Quick Bottom Bar & Legal */}
        <div className="mt-8 pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Zaitoon Roots Academy (زیتون روٹس اکیڈمی). All Rights Reserved Worldwide.</p>
          <div className="flex flex-wrap items-center gap-3">
            <a href={getPath('admin-portal')} onClick={(e) => { e.preventDefault(); handleNav('admin-portal'); }} className="text-rose-400 font-bold hover:underline flex items-center gap-1">
              <Lock className="w-3 h-3" />
              <span>Admin Portal (ایڈمن پورٹل)</span>
            </a>
            <span>•</span>
            <a href={getPath('teacher-portal')} onClick={(e) => { e.preventDefault(); handleNav('teacher-portal'); }} className="text-amber-400 font-bold hover:underline">Teachers Portal (اساتذہ پورٹل)</a>
            <span>•</span>
            <a href={getPath('payment-portal')} onClick={(e) => { e.preventDefault(); handleNav('payment-portal'); }} className="text-amber-400 font-bold hover:underline">Pay Fee (فیس ادائیگی)</a>
            <span>•</span>
            <button
              onClick={() => {
                if (onOpenDepositWithdraw) onOpenDepositWithdraw('overview');
                else handleNav('payment-portal');
              }}
              className="text-emerald-400 font-bold hover:underline cursor-pointer"
            >
              Deposit & Withdraw (ڈپازٹ و ودڈرا)
            </button>
            <span>•</span>
            <a href={getPath('privacy-policy')} onClick={(e) => { e.preventDefault(); handleNav('privacy-policy'); }} className="hover:text-white">Privacy Policy</a>
            <span>•</span>
            <a href={getPath('terms')} onClick={(e) => { e.preventDefault(); handleNav('terms'); }} className="hover:text-white">Terms of Service</a>
            <span>•</span>
            <a href={getPath('google-ecosystem')} onClick={(e) => { e.preventDefault(); handleNav('google-ecosystem'); }} className="text-sky-400 hover:underline">Google Ecosystem Hub</a>
            <span>•</span>
            <a href={getPath('verification')} onClick={(e) => { e.preventDefault(); handleNav('verification'); }} className="hover:text-white">Verify Certificate</a>
            <span>•</span>
            <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">Sitemap XML</a>
            <span>•</span>
            <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="hover:text-white">Robots.txt</a>
            <span>•</span>
            <a href="/api/directory/links" target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:underline">APIs & Links JSON</a>
            <span>•</span>
            <a href="/api/openapi.json" target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline">OpenAPI 3.0</a>
            <span>•</span>
            <a href="/api/search?q=ai" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">Search API</a>
            <span>•</span>
            <a href="/api/data-saving/status" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">Data Matrix API</a>
            <span>•</span>
            <a href="/api/health" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">HTTPS/DB Health</a>
            {onOpenInstallModal && (
              <>
                <span>•</span>
                <button onClick={onOpenInstallModal} className="text-amber-400 font-bold hover:underline cursor-pointer">
                  📲 Download App (ایپ ڈاؤنلوڈ)
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
