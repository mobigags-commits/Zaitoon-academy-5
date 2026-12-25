import React, { useState } from 'react';
import { PageId } from '../types';
import { ALL_DEGREES } from '../data/degreesData';
import { ALL_DIPLOMAS } from '../data/diplomasData';
import { SCHOOL_CLASSES_SEED } from '../data/schoolClassesData';
import { WORLD_SUBJECTS_SEED } from '../data/worldSubjectsData';
import { FACULTY_MEMBERS, NEWS_EVENTS_DATA, ALUMNI_STORIES } from '../data/academyData';
import { PAGES_SEO_METADATA } from '../data/seoData';
import { openCustomPlanBuilder } from '../utils/customPlanDraft';
import {
  GraduationCap,
  Award,
  BookOpen,
  Users,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Play,
  Globe2,
  Calendar,
  Layers,
  ChevronRight,
  TrendingUp,
  MapPin,
  Building,
  PhoneCall,
  Search,
  CreditCard,
  Download,
  Smartphone,
  Laptop,
  WifiOff,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Lock
} from 'lucide-react';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [selectedFacultyTab, setSelectedFacultyTab] = useState<string>('All');
  const [quickDegreeSearch, setQuickDegreeSearch] = useState('');

  const featuredDegrees = ALL_DEGREES.slice(0, 6);
  const featuredDiplomas = ALL_DIPLOMAS.slice(0, 6);

  const getPath = (id: PageId) => PAGES_SEO_METADATA[id]?.path || (id === 'home' ? '/' : `/${id}`);

  return (
    // Front page has rich professional academic RED (#8B0000) background
    <div className="bg-[#8B0000] text-white min-h-screen font-sans selection:bg-amber-400 selection:text-red-950">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-20 px-4 sm:px-6 lg:px-8 border-b border-red-900/60">
        {/* Background glow effects */}
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-red-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute top-1/2 -right-32 w-[500px] h-[500px] bg-amber-500/15 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto">
          {/* Badge & Urdu Tagline */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-bold uppercase tracking-wider backdrop-blur-md">
              <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
              Fall 2026 / Spring 2027 Admissions Open
            </span>
            <span className="text-rose-200 text-sm font-semibold">
              زیتون روٹس اکیڈمی | تمام عالمی ڈگریاں اور ڈپلوماز (All The World's Degrees & Diplomas)
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Main Heading & Intro */}
            <div className="lg:col-span-7 space-y-6">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-white">
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-200 to-yellow-400 mb-2">
                  Zaitoon Roots Academy
                </span>
                All The World's Degrees & Future-Ready Diplomas
              </h1>

              <p className="text-base sm:text-lg text-rose-100/90 leading-relaxed max-w-2xl font-normal">
                Welcome to <strong>Zaitoon Roots Academy</strong> (زیتون روٹس اکیڈمی) — A premier international academic institution offering College Life (FA, FSc, ICS, I.Com, A-Level, IBDP), Arts & Humanities, Pure & Natural Sciences, Associate, Undergraduate, Postgraduate, Doctorate degrees, and professional diplomas across every subject worldwide.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href={getPath('admissions')}
                  onClick={(e) => { e.preventDefault(); onNavigate('admissions'); }}
                  className="px-8 py-4 rounded-xl font-extrabold text-base bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 text-red-950 shadow-2xl hover:shadow-amber-500/30 hover:scale-105 transition-all flex items-center gap-2 cursor-pointer"
                  id="hero-apply-now"
                >
                  <Sparkles className="w-5 h-5 text-red-900" />
                  <span>Apply Online Now</span>
                  <ArrowRight className="w-5 h-5 text-red-900" />
                </a>

                <a
                  href={getPath('degrees')}
                  onClick={(e) => { e.preventDefault(); onNavigate('degrees'); }}
                  className="px-6 py-4 rounded-xl font-bold text-base bg-white/10 hover:bg-white/20 text-white border border-white/30 backdrop-blur-md transition-all flex items-center gap-2 cursor-pointer"
                  id="hero-explore-degrees"
                >
                  <GraduationCap className="w-5 h-5 text-amber-300" />
                  <span>Browse All World Degrees</span>
                </a>

                <a
                  href={getPath('diplomas')}
                  onClick={(e) => { e.preventDefault(); onNavigate('diplomas'); }}
                  className="px-6 py-4 rounded-xl font-bold text-base bg-white/10 hover:bg-white/20 text-white border border-white/30 backdrop-blur-md transition-all flex items-center gap-2 cursor-pointer"
                  id="hero-explore-diplomas"
                >
                  <Award className="w-5 h-5 text-amber-300" />
                  <span>All World Diplomas</span>
                </a>

                <a
                  href={getPath('school-wing')}
                  onClick={(e) => { e.preventDefault(); onNavigate('school-wing'); }}
                  className="px-6 py-4 rounded-xl font-bold text-base bg-emerald-600/80 hover:bg-emerald-500 text-white border border-emerald-400/40 backdrop-blur-md transition-all flex items-center gap-2 cursor-pointer shadow-lg"
                  id="hero-explore-school"
                >
                  <BookOpen className="w-5 h-5 text-amber-300" />
                  <span>School: Playgroup – 10th Class</span>
                </a>

                <a
                  href={getPath('subjects')}
                  onClick={(e) => { e.preventDefault(); onNavigate('subjects'); }}
                  className="px-6 py-4 rounded-xl font-bold text-base bg-white/10 hover:bg-white/20 text-amber-200 border border-amber-400/40 backdrop-blur-md transition-all flex items-center gap-2 cursor-pointer"
                  id="hero-explore-subjects"
                >
                  <Layers className="w-5 h-5 text-amber-300" />
                  <span>Choose Your Own Subjects</span>
                </a>

                <button
                  type="button"
                  onClick={() => openCustomPlanBuilder('build', 'degrees')}
                  className="px-6 py-4 rounded-xl font-black text-base bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-red-950 border border-amber-300 shadow-xl transition-all flex items-center gap-2 cursor-pointer"
                  id="hero-custom-full-plan"
                >
                  <Sparkles className="w-5 h-5 text-red-950" />
                  <span>Apni Marzi: Degrees, Diplomas, Courses &amp; Subjects</span>
                </button>
              </div>

              {/* Quick Key Highlights */}
              <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>HEC & WES Verified</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>100% Merit Scholarships</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Global Online & Hybrid</span>
                </div>
              </div>
            </div>

            {/* Hero Quick Search & Program Finder Card */}
            <div className="lg:col-span-5">
              <div className="bg-gradient-to-b from-[#5e0410] to-[#45020a] rounded-3xl p-6 sm:p-8 border border-red-700/60 shadow-2xl space-y-6">
                <div className="flex items-center justify-between border-b border-red-800/80 pb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <GraduationCap className="w-6 h-6 text-amber-400" />
                      <span>Quick Program Finder</span>
                    </h3>
                    <p className="text-xs text-rose-200 mt-0.5">فوری طور پر اپنا پسندیدہ کورس تلاش کریں</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-red-900/80 text-amber-300 text-xs font-bold border border-red-700">
                    200+ Programs
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-rose-200 mb-1.5">
                      Search Any Degree or Diploma
                    </label>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const q = quickDegreeSearch.trim();
                        if (!q) {
                          onNavigate('degrees');
                          return;
                        }
                        const matchesDiploma = ALL_DIPLOMAS.some((d) =>
                          d.title.toLowerCase().includes(q.toLowerCase())
                        ) && !ALL_DEGREES.some((d) => d.title.toLowerCase().includes(q.toLowerCase()));
                        const targetPage: PageId = matchesDiploma ? 'diplomas' : 'degrees';
                        onNavigate(targetPage);
                        if (typeof window !== 'undefined') {
                          window.history.replaceState({ pageId: targetPage }, '', `/${targetPage}?q=${encodeURIComponent(q)}`);
                        }
                      }}
                      className="relative"
                    >
                      <Search className="w-5 h-5 text-rose-300 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        value={quickDegreeSearch}
                        onChange={(e) => setQuickDegreeSearch(e.target.value)}
                        placeholder="e.g. AI, MBBS, Cyber, EV, ACCA, Law..."
                        className="w-full pl-11 pr-20 py-3 rounded-xl bg-black/30 border border-red-700 text-white placeholder-rose-300/60 text-sm focus:outline-none focus:border-amber-400"
                      />
                      <button
                        type="submit"
                        className="absolute right-2 top-2 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-red-950 font-bold text-xs cursor-pointer"
                      >
                        Find
                      </button>
                    </form>

                    {quickDegreeSearch.trim().length > 0 && (
                      <div className="mt-2 rounded-xl bg-black/50 border border-red-700/80 divide-y divide-red-800/60 max-h-48 overflow-y-auto">
                        {[
                          ...ALL_DEGREES.filter((d) =>
                            d.title.toLowerCase().includes(quickDegreeSearch.trim().toLowerCase()) ||
                            d.code.toLowerCase().includes(quickDegreeSearch.trim().toLowerCase())
                          ).slice(0, 3).map((d) => ({
                            id: d.id,
                            title: d.title,
                            meta: `${d.level} • ${d.duration}`,
                            page: 'degrees' as PageId
                          })),
                          ...ALL_DIPLOMAS.filter((d) =>
                            d.title.toLowerCase().includes(quickDegreeSearch.trim().toLowerCase())
                          ).slice(0, 3).map((d) => ({
                            id: d.id,
                            title: d.title,
                            meta: `Diploma • ${d.duration}`,
                            page: 'diplomas' as PageId
                          }))
                        ].map((match) => (
                          <button
                            key={match.id}
                            type="button"
                            onClick={() => {
                              onNavigate(match.page);
                              if (typeof window !== 'undefined') {
                                window.history.replaceState(
                                  { pageId: match.page },
                                  '',
                                  `/${match.page}?q=${encodeURIComponent(match.title)}`
                                );
                              }
                            }}
                            className="w-full px-3 py-2 text-left hover:bg-white/10 transition flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white truncate">{match.title}</div>
                              <div className="text-[10px] text-amber-300">{match.meta}</div>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          </button>
                        ))}
                        {ALL_DEGREES.filter((d) =>
                          d.title.toLowerCase().includes(quickDegreeSearch.trim().toLowerCase()) ||
                          d.code.toLowerCase().includes(quickDegreeSearch.trim().toLowerCase())
                        ).length === 0 &&
                          ALL_DIPLOMAS.filter((d) =>
                            d.title.toLowerCase().includes(quickDegreeSearch.trim().toLowerCase())
                          ).length === 0 && (
                            <div className="px-3 py-2.5 text-xs text-rose-200">
                              No direct match — press Find or Ask AI Career Counselor.
                            </div>
                          )}
                      </div>
                    )}
                  </div>

                  {/* Program Level Pills */}
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-rose-200 mb-2">
                      Popular Academic Categories
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <a
                        href={getPath('degrees')}
                        onClick={(e) => { e.preventDefault(); onNavigate('degrees'); }}
                        className="p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-left transition-colors flex items-center justify-between group cursor-pointer"
                      >
                        <span className="font-bold text-white">BS / Bachelor's</span>
                        <ChevronRight className="w-4 h-4 text-amber-300 group-hover:translate-x-1 transition-transform" />
                      </a>
                      <a
                        href={getPath('degrees')}
                        onClick={(e) => { e.preventDefault(); onNavigate('degrees'); }}
                        className="p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-left transition-colors flex items-center justify-between group cursor-pointer"
                      >
                        <span className="font-bold text-white">MS / MPhil & PhD</span>
                        <ChevronRight className="w-4 h-4 text-amber-300 group-hover:translate-x-1 transition-transform" />
                      </a>
                      <a
                        href={getPath('diplomas')}
                        onClick={(e) => { e.preventDefault(); onNavigate('diplomas'); }}
                        className="p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-left transition-colors flex items-center justify-between group cursor-pointer"
                      >
                        <span className="font-bold text-white">1-Year Diplomas</span>
                        <ChevronRight className="w-4 h-4 text-amber-300 group-hover:translate-x-1 transition-transform" />
                      </a>
                      <a
                        href={getPath('diplomas')}
                        onClick={(e) => { e.preventDefault(); onNavigate('diplomas'); }}
                        className="p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-left transition-colors flex items-center justify-between group cursor-pointer"
                      >
                        <span className="font-bold text-white">3 & 6-Mo Courses</span>
                        <ChevronRight className="w-4 h-4 text-amber-300 group-hover:translate-x-1 transition-transform" />
                      </a>
                      <a
                        href={getPath('school-wing')}
                        onClick={(e) => { e.preventDefault(); onNavigate('school-wing'); }}
                        className="p-3 rounded-xl bg-emerald-600/40 hover:bg-emerald-600/60 border border-emerald-400/40 text-left transition-colors flex items-center justify-between group cursor-pointer"
                      >
                        <span className="font-bold text-amber-200">School: PG – 10th Matric</span>
                        <ChevronRight className="w-4 h-4 text-amber-300 group-hover:translate-x-1 transition-transform" />
                      </a>
                      <a
                        href={getPath('subjects')}
                        onClick={(e) => { e.preventDefault(); onNavigate('subjects'); }}
                        className="p-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-left transition-colors flex items-center justify-between group cursor-pointer"
                      >
                        <span className="font-bold text-amber-200">Individual Subjects</span>
                        <ChevronRight className="w-4 h-4 text-amber-300 group-hover:translate-x-1 transition-transform" />
                      </a>
                    </div>
                  </div>

                  <div className="pt-2">
                    <a
                      href={getPath('career-counselor')}
                      onClick={(e) => { e.preventDefault(); onNavigate('career-counselor'); }}
                      className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 flex items-center justify-center gap-2 hover:opacity-95 shadow-lg cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Take AI Career Aptitude Test</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Numerical Stats Ticker */}
      <section className="bg-[#5c0410] border-b border-red-900 py-10 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="p-4 rounded-2xl bg-black/20 border border-red-800/60">
            <p className="text-3xl sm:text-4xl font-black text-amber-300">{ALL_DEGREES.length}+</p>
            <p className="text-xs sm:text-sm font-semibold text-rose-200 mt-1">World & College Degrees</p>
            <p className="text-[10px] text-rose-300/80">FA/FSc, Arts, Sciences, BS, MS & PhD</p>
          </div>
          <div className="p-4 rounded-2xl bg-black/20 border border-red-800/60">
            <p className="text-3xl sm:text-4xl font-black text-amber-300">80+</p>
            <p className="text-xs sm:text-sm font-semibold text-rose-200 mt-1">Diplomas & Courses</p>
            <p className="text-[10px] text-rose-300/80">3-6 Month & 1-Year Fast-Tracks</p>
          </div>
          <div className="p-4 rounded-2xl bg-black/20 border border-red-800/60">
            <p className="text-3xl sm:text-4xl font-black text-amber-300">25,000+</p>
            <p className="text-xs sm:text-sm font-semibold text-rose-200 mt-1">Alumni Worldwide</p>
            <p className="text-[10px] text-rose-300/80">Google, Microsoft, NHS, Aramco</p>
          </div>
          <div className="p-4 rounded-2xl bg-black/20 border border-red-800/60">
            <p className="text-3xl sm:text-4xl font-black text-amber-300">100%</p>
            <p className="text-xs sm:text-sm font-semibold text-rose-200 mt-1">Accredited & Verified</p>
            <p className="text-[10px] text-rose-300/80">HEC, WES & ISO Certified</p>
          </div>
        </div>
      </section>

      {/* Featured All The World Degrees Showcase */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">Complete Academic Spectrum</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
              All The World's Degrees
            </h2>
            <p className="text-rose-200 text-sm mt-1">
              کالج لائف (FA/FSc/ICS/A-Level)، آرٹس، سائنسز، بی ایس، ایم ایس اور پی ایچ ڈی کے تمام عالمی پروگرامز
            </p>
          </div>
          <a
            href={getPath('degrees')}
            onClick={(e) => { e.preventDefault(); onNavigate('degrees'); }}
            className="inline-flex items-center gap-2 text-sm font-bold text-amber-300 hover:text-white transition-colors cursor-pointer"
          >
            <span>View All The World's Degrees</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredDegrees.map((deg) => (
            <div
              key={deg.id}
              className="bg-gradient-to-b from-[#690514] to-[#52030f] rounded-2xl p-6 border border-red-700/80 hover:border-amber-400/80 transition-all hover:shadow-2xl hover:-translate-y-1 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    {deg.level}
                  </span>
                  <span className="text-xs text-rose-200 font-semibold">{deg.duration}</span>
                </div>
                <h3 className="text-lg font-bold text-white mb-2 leading-snug">{deg.title}</h3>
                <p className="text-xs text-rose-100/80 line-clamp-3 leading-relaxed mb-4">
                  {deg.description}
                </p>

                <div className="space-y-1.5 mb-4">
                  {deg.highlights.slice(0, 2).map((h, i) => (
                    <div key={i} className="flex items-center gap-2 text-[11px] text-amber-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-red-800/80 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] text-rose-300 uppercase block">Semester Fee</span>
                  <span className="text-sm font-bold text-white">{deg.semesterFee}</span>
                </div>
                <a
                  href={getPath('admissions')}
                  onClick={(e) => { e.preventDefault(); onNavigate('admissions'); }}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Apply</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured All The World's Diplomas & Certifications */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#610411] border-y border-red-900">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">Industry & Skills Hub</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
                All The World's Professional Diplomas & Certifications
              </h2>
              <p className="text-rose-200 text-sm mt-1">
                مستقبل کے شعبوں میں 6 ماہ تا 2 سال کے تمام عالمی پروفیشنل ڈپلوماز
              </p>
            </div>
            <a
              href={getPath('diplomas')}
              onClick={(e) => { e.preventDefault(); onNavigate('diplomas'); }}
              className="inline-flex items-center gap-2 text-sm font-bold text-amber-300 hover:text-white transition-colors cursor-pointer"
            >
              <span>Explore All The World's Diplomas</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredDiplomas.map((dip) => (
              <div
                key={dip.id}
                className="bg-[#4a030c] rounded-2xl p-6 border border-red-700/60 hover:border-amber-400 transition-all hover:shadow-xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded bg-red-900 text-rose-200 border border-red-800">
                      {dip.duration}
                    </span>
                    <span className="text-[11px] font-bold text-amber-400">{dip.level}</span>
                  </div>
                  <h3 className="text-base font-bold text-white mb-2 leading-snug">{dip.title}</h3>
                  <p className="text-xs text-rose-200/80 mb-3">{dip.description}</p>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {dip.skillsGained.slice(0, 3).map((skill, idx) => (
                      <span key={idx} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-black/40 text-amber-200 border border-red-800">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-red-800/70 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-rose-300 uppercase block">Total Course Fee</span>
                    <span className="text-sm font-bold text-amber-300">{dip.totalFee}</span>
                  </div>
                  <a
                    href={getPath('admissions')}
                    onClick={(e) => { e.preventDefault(); onNavigate('admissions'); }}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-colors cursor-pointer"
                  >
                    Enroll Now
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Complete Schooling Section (Playgroup to 10th Class / Matric) */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-b border-red-900/60">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold text-emerald-300 uppercase tracking-widest">
              Complete Schooling From Start to Finish
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
              Playgroup to Class 10 (Matriculation Wing)
            </h2>
            <p className="text-rose-200 text-sm mt-1">
              پلے گروپ، نرسری و پریپ سے کلاس اول، پنجم، مڈل اور میٹرک (نہم و دہم) تک مکمل تعلیمی و بیک اینڈ سسٹم
            </p>
          </div>
          <a
            href={getPath('school-wing')}
            onClick={(e) => { e.preventDefault(); onNavigate('school-wing'); }}
            className="inline-flex items-center gap-2 text-sm font-bold text-amber-300 hover:text-white transition-colors cursor-pointer"
          >
            <span>Open Complete PG–10th School Wing</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {SCHOOL_CLASSES_SEED.map((cls) => (
            <a
              key={cls.id}
              href={getPath('school-wing')}
              onClick={(e) => { e.preventDefault(); onNavigate('school-wing'); }}
              className="p-4 rounded-2xl bg-gradient-to-b from-[#690514] to-[#4b030d] border border-red-700/70 hover:border-amber-400 transition-all hover:-translate-y-1 flex flex-col justify-between cursor-pointer"
            >
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  {cls.wing}
                </span>
                <h3 className="text-sm font-extrabold text-white mt-2">{cls.title}</h3>
                <p className="text-[11px] text-amber-300 font-semibold mt-0.5">{cls.urduTitle}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-red-800/70 flex items-center justify-between text-[11px]">
                <span className="text-rose-200">Rs. {cls.monthlyFeePkr.toLocaleString()}/mo</span>
                <span className="text-amber-300 font-bold">Enroll &rarr;</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* All The World's Individual Subjects Showcase */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#5c0410] border-b border-red-900/60">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-bold text-amber-300 uppercase tracking-widest">
                Flexible Self-Selected Plan • اپنی مرضی کے مضامین خود منتخب کریں
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
                All The World's Individual Subjects (Pick Your Own Plan)
              </h2>
              <p className="text-rose-200 text-sm mt-1">
                طلباء اپنی مرضی سے کسی بھی عالمی مضمون کو منتخب کریں یا اپنا نیا مضمون ٹائپ کر کے بیک اینڈ میں محفوظ و تبدیل کریں
              </p>
            </div>
            <a
              href={getPath('subjects')}
              onClick={(e) => { e.preventDefault(); onNavigate('subjects'); }}
              className="inline-flex items-center gap-2 text-sm font-bold text-amber-300 hover:text-white transition-colors cursor-pointer"
            >
              <span>Build or Modify Your Subject Plan ({WORLD_SUBJECTS_SEED.length}+)</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WORLD_SUBJECTS_SEED.slice(0, 8).map((sub) => (
              <a
                key={sub.id}
                href={getPath('subjects')}
                onClick={(e) => { e.preventDefault(); onNavigate('subjects'); }}
                className="p-4 rounded-2xl bg-[#43020b] border border-red-700/70 hover:border-amber-400 transition-all hover:-translate-y-1 flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    {sub.category}
                  </span>
                  <h3 className="text-sm font-extrabold text-white mt-2 leading-snug">{sub.title}</h3>
                  <p className="text-[11px] text-amber-300 font-semibold mt-0.5">{sub.urduTitle}</p>
                </div>
                <div className="mt-3 pt-2 border-t border-red-800/70 flex items-center justify-between text-[11px]">
                  <span className="text-rose-200">Rs. {sub.feePkr.toLocaleString()}</span>
                  <span className="text-amber-300 font-bold">Enroll &rarr;</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Institutional Highlights Grid (31 Pages Quick Launcher) */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">Complete 31-Page Institutional Ecosystem</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Explore All Academic, Faculty & Administrative Portals
          </h2>
          <p className="text-rose-200 text-sm">
            اکیڈمی کے تمام 31 خصوصی ڈیجیٹل پورٹلز، طلباء و اساتذہ سہولیات اور ایگزیکٹو ایڈمن نظام
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[
            { id: 'subjects', title: 'All World Subjects', icon: Layers, desc: 'Standalone Physics, AI, Law & Languages' },
            { id: 'school-wing', title: 'School Wing (PG–10th)', icon: BookOpen, desc: 'Playgroup, Nursery, Class 1–8 & Matric' },
            { id: 'admin-portal', title: 'Executive Admin & Treasury', icon: Lock, desc: 'Admissions Pipeline & Fee Approvals' },
            { id: 'teacher-portal', title: 'Teachers & Faculty Portal', icon: GraduationCap, desc: 'Faculty Onboarding Form, Syllabus & Marks' },
            { id: 'payment-portal', title: 'Fee, Deposit & Withdraw', icon: Wallet, desc: 'Deposit, Withdraw, JazzCash, Card, Raast' },
            { id: 'admissions', title: 'Online Admissions', icon: Sparkles, desc: 'Digital Application & Challan' },
            { id: 'lms-portal', title: 'Student Portal (LMS)', icon: Layers, desc: 'Lectures, Timetable & GPA' },
            { id: 'fee-scholarship', title: 'Fee & Scholarships', icon: TrendingUp, desc: '100% Merit Financial Aid' },
            { id: 'research', title: 'Research & Patents', icon: Sparkles, desc: 'AI Labs & Innovation Grants' },
            { id: 'verification', title: 'Degree Verification', icon: ShieldCheck, desc: 'Online QR Credential Check' },
            { id: 'library', title: 'E-Library & Papers', icon: BookOpen, desc: '50,000+ Digital Books & Past Papers' },
            { id: 'hostel-life', title: 'Hostels & Residencies', icon: Building, desc: 'Boys & Girls Secure Residencies' },
            { id: 'placement', title: 'Placement & Jobs', icon: Building, desc: 'Google, MS & Global Linkages' },
            { id: 'distance-learning', title: 'Global Online Campus', icon: Globe2, desc: 'Study Worldwide 100% Online' },
            { id: 'career-counselor', title: 'AI Career Advisor', icon: Sparkles, desc: 'Interactive Aptitude Test' },
            { id: 'campus-tour', title: 'Campus Facilities', icon: Building, desc: 'STEM Labs & Hostels' },
            { id: 'faculty', title: 'Distinguished Faculty', icon: Users, desc: 'PhD Professors & Deans' },
            { id: 'calendar', title: 'Academic Calendar', icon: Calendar, desc: 'Semester Timelines & Exams' },
            { id: 'accreditations', title: 'Accreditations', icon: ShieldCheck, desc: 'HEC, WES & ISO 9001' },
            { id: 'contact', title: 'Campuses & Helpdesk', icon: PhoneCall, desc: 'ISB, LHR, KHI, DXB' }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.id}
                href={getPath(item.id as PageId)}
                onClick={(e) => { e.preventDefault(); onNavigate(item.id as PageId); }}
                className="p-5 rounded-2xl bg-gradient-to-b from-[#690514] to-[#4f030d] border border-red-700/70 hover:border-amber-400 text-left transition-all hover:scale-102 hover:shadow-xl group cursor-pointer block"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300 mb-3 group-hover:bg-amber-400 group-hover:text-red-950 transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-white text-sm group-hover:text-amber-300 transition-colors">
                  {item.title}
                </h4>
                <p className="text-xs text-rose-200/80 mt-1">{item.desc}</p>
              </a>
            );
          })}
        </div>
      </section>

      {/* Global Payment Methods & Treasury Clearance Showcase */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#40020b] to-[#52030e] border-t border-red-900/80">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">Global Financial Infrastructure</span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                Payment, Deposit & Withdraw Portal (تمام ادائیگی و فنڈز)
              </h2>
              <p className="text-rose-200 text-xs sm:text-sm mt-1">
                فیس جمع کروائیں، ایڈوانس فنڈز ڈپازٹ کریں، یا ریفنڈ و اسکالرشپ فوری اپنے اکاؤنٹ میں ودڈرا کریں۔
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
              <button
                onClick={() => {
                  window.dispatchEvent(
                    new CustomEvent('open-deposit-withdraw', { detail: { tab: 'deposit' } })
                  );
                }}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg flex items-center gap-1.5 cursor-pointer transition transform hover:-translate-y-0.5"
              >
                <ArrowDownLeft className="w-4 h-4" />
                <span>Deposit (ڈپازٹ جمع کروائیں)</span>
              </button>

              <button
                onClick={() => {
                  window.dispatchEvent(
                    new CustomEvent('open-deposit-withdraw', { detail: { tab: 'withdraw' } })
                  );
                }}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg flex items-center gap-1.5 cursor-pointer transition transform hover:-translate-y-0.5"
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>Withdraw (ودڈرا رقم نکلوائیں)</span>
              </button>

              <a
                href={getPath('payment-portal')}
                onClick={(e) => { e.preventDefault(); onNavigate('payment-portal'); }}
                className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md flex items-center gap-1.5 cursor-pointer transition"
              >
                <CreditCard className="w-4 h-4" />
                <span>Fee Clearance (فیس ادائیگی)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { name: 'JazzCash', cat: 'Pakistan Mobile Wallet', desc: '0344-7956085 Till & QR', color: 'border-rose-500/50 bg-rose-950/30 text-rose-300' },
              { name: 'EasyPaisa', cat: 'Instant Mobile Account', desc: '0344-7956085 Direct Account', color: 'border-emerald-500/50 bg-emerald-950/30 text-emerald-300' },
              { name: 'Raast (SBP)', cat: 'Instant 0% Fee Transfer', desc: 'State Bank Fast Settlement', color: 'border-sky-500/50 bg-sky-950/30 text-sky-300' },
              { name: 'Visa & Mastercard', cat: 'International Debit/Credit', desc: '3D Secure 256-Bit SSL', color: 'border-indigo-500/50 bg-indigo-950/30 text-indigo-300' },
              { name: '1Bill Voucher', cat: '30+ Commercial Banks', desc: 'ATM, Online & Branch Slip', color: 'border-blue-500/50 bg-blue-950/30 text-blue-300' },
              { name: 'PayPal & Crypto', cat: 'Global & USDT Treasury', desc: 'Multi-Currency Settlement', color: 'border-amber-500/50 bg-amber-950/30 text-amber-300' }
            ].map((gateway, idx) => (
              <a
                key={idx}
                href={getPath('payment-portal')}
                onClick={(e) => { e.preventDefault(); onNavigate('payment-portal'); }}
                className={`p-4 rounded-2xl border text-left flex flex-col justify-between hover:scale-102 hover:shadow-lg transition-all cursor-pointer ${gateway.color}`}
              >
                <div>
                  <span className="text-[10px] opacity-75 uppercase font-bold block">{gateway.cat}</span>
                  <h4 className="font-extrabold text-white text-sm sm:text-base mt-1">{gateway.name}</h4>
                </div>
                <div className="mt-3 pt-2 border-t border-white/10 flex items-center justify-between text-[11px]">
                  <span className="truncate">{gateway.desc}</span>
                  <ArrowRight className="w-3 h-3 shrink-0 opacity-80" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Alumni Global Impact Showcase */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#52030e] border-t border-red-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">Global Success</span>
            <h2 className="text-3xl font-extrabold text-white mt-1">Our Alumni Leading Global Tech & Medicine</h2>
            <p className="text-rose-200 text-xs mt-1">زیتون روٹس اکیڈمی کے کامیاب فارغ التحصیل طلباء</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ALUMNI_STORIES.map((alumni) => (
              <div key={alumni.id} className="p-6 rounded-2xl bg-[#3d020a] border border-red-800 space-y-4">
                <div className="flex items-center gap-3">
                  <img
                    src={alumni.image}
                    alt={`${alumni.name} - Zaitoon Roots Academy Alumnus, ${alumni.currentRole} at ${alumni.company}`}
                    loading="lazy"
                    decoding="async"
                    width={48}
                    height={48}
                    className="w-12 h-12 rounded-full object-cover border-2 border-amber-400"
                  />
                  <div>
                    <h4 className="font-bold text-white text-sm">{alumni.name}</h4>
                    <p className="text-[11px] text-amber-300">{alumni.currentRole}</p>
                    <p className="text-[10px] text-rose-300">{alumni.company} • {alumni.country}</p>
                  </div>
                </div>
                <p className="text-xs text-rose-100/90 italic leading-relaxed">
                  &ldquo;{alumni.testimonial}&rdquo;
                </p>
                <div className="pt-2 text-[10px] text-rose-400 font-medium">
                  {alumni.degree}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Official App Installation & Download Showcase */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#3d020a] to-[#250106] border-t border-red-950">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gradient-to-r from-red-900/90 via-slate-900/90 to-red-950/90 rounded-3xl p-8 sm:p-12 border border-amber-400/40 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-amber-400/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-300 text-xs font-bold uppercase tracking-wider">
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>آفیشل موبائل و کمپیوٹر ایپ — ڈاؤنلوڈ فیس: صرف 100 روپے</span>
                </div>

                <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                  Zaitoon Roots Academy App انسٹال اور ڈاؤنلوڈ کریں
                </h2>

                <p className="text-rose-100 text-sm sm:text-base leading-relaxed max-w-2xl">
                  ہماری جدید ترین پروگریسو ویب ایپ (PWA) کو اپنے Android موبائل، iPhone، یا Windows/Mac لیپ ٹاپ پر سیکنڈوں میں انسٹال کریں۔ برائے ایپ سرور و ڈاؤنلوڈ لائسنس نامینل فیس صرف 100 روپے رکھی گئی ہے جو ویب سائٹ کے ذریعے اونر کے اکاؤنٹ کو براہ راست موصول ہوتی ہے۔
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="flex items-center gap-2 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>سائز 1MB سے بھی کم (Lightweight)</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>آف لائن موڈ سپورٹ (Offline Ready)</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>داخلہ و رزلٹ فوری الرٹس</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-4">
                  <button
                    onClick={() => {
                      const event = new CustomEvent('open-pwa-install');
                      window.dispatchEvent(event);
                    }}
                    className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-sm shadow-xl flex items-center gap-2.5 transition transform hover:scale-105 cursor-pointer"
                  >
                    <Download className="w-5 h-5 text-slate-950 animate-bounce" />
                    <span>Install App Now (ابھی ایپ انسٹال کریں)</span>
                  </button>

                  <button
                    onClick={() => onNavigate('downloads')}
                    className="px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 flex items-center gap-2 transition cursor-pointer"
                  >
                    <span>View Downloads Center</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4 flex justify-center">
                <div className="relative w-56 sm:w-64 bg-slate-900 rounded-3xl p-4 border-4 border-slate-700 shadow-2xl">
                  <div className="w-16 h-1.5 bg-slate-700 rounded-full mx-auto mb-3"></div>
                  <div className="bg-[#8B0000] rounded-2xl p-4 text-center text-white border border-amber-400/30">
                    <img
                      src="/pwa-192x192.png"
                      alt="ZRA Mobile Icon"
                      className="w-16 h-16 rounded-2xl mx-auto shadow-md border border-amber-300/60 mb-2"
                    />
                    <h3 className="text-sm font-black">ZRA Academy</h3>
                    <p className="text-[10px] text-amber-200">Official Mobile App</p>
                    <div className="mt-3 py-1.5 px-3 rounded-lg bg-emerald-600/90 text-white text-[11px] font-bold">
                      ✓ Ready to Install
                    </div>
                  </div>
                  <div className="mt-4 flex justify-around text-[10px] text-slate-400 font-semibold">
                    <span className="flex items-center gap-1"><Smartphone className="w-3 h-3 text-emerald-400" /> Android</span>
                    <span className="flex items-center gap-1"><Laptop className="w-3 h-3 text-blue-400" /> Windows</span>
                    <span className="flex items-center gap-1"><WifiOff className="w-3 h-3 text-amber-400" /> Offline</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
