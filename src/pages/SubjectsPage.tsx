import React, { useState, useEffect, useMemo } from 'react';
import { PageId, SubjectCategory, WorldSubject, SubjectEnrollmentRecord } from '../types';
import { WORLD_SUBJECTS_SEED } from '../data/worldSubjectsData';
import { apiClient } from '../utils/apiClient';
import {
  BookOpen,
  Search,
  CheckCircle2,
  PlusCircle,
  Clock,
  Users,
  Globe2,
  Sparkles,
  Award,
  X,
  CreditCard,
  Loader2,
  ArrowRight,
  GraduationCap,
  Layers,
  Filter,
  Sliders
} from 'lucide-react';
import { openCustomPlanBuilder } from '../utils/customPlanDraft';

interface SubjectsPageProps {
  onNavigate: (page: PageId) => void;
}

const CATEGORIES: ('All' | SubjectCategory)[] = [
  'All',
  'Sciences & Mathematics',
  'Computing & AI',
  'Medical & Health Sciences',
  'Engineering & Technology',
  'Business, Economics & Law',
  'Languages & Linguistics',
  'Humanities, Social & Islamic Studies'
];

const LEVELS = ['All', 'All Levels', 'School / O-Level', 'College / A-Level', 'Undergraduate', 'Postgraduate'];
const ALPHABET = ['All', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];

export const SubjectsPage: React.FC<SubjectsPageProps> = ({ onNavigate }) => {
  const [subjects, setSubjects] = useState<WorldSubject[]>(WORLD_SUBJECTS_SEED);
  const [enrollments, setEnrollments] = useState<SubjectEnrollmentRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'browse' | 'enroll' | 'my-plan' | 'roster'>('browse');
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<'All' | SubjectCategory>('All');
  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [selectedLetter, setSelectedLetter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [rosterSearch, setRosterSearch] = useState('');

  // Syllabus modal
  const [modalSubject, setModalSubject] = useState<WorldSubject | null>(null);

  // Enrollment form state (catalog + student's own custom subjects)
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>(['sub-phy', 'sub-py']);
  const [customSubjectDraft, setCustomSubjectDraft] = useState('');
  const [customSelectedSubjects, setCustomSelectedSubjects] = useState<string[]>([]);
  const [preferredTiming, setPreferredTiming] = useState('Flexible Morning / Evening');
  const [studyGoal, setStudyGoal] = useState('Custom Self-Selected Subject Mix');
  const [studentName, setStudentName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [deliveryMode, setDeliveryMode] = useState<'100% Online Live Classes' | 'On-Campus Physical' | 'Hybrid Blended'>('100% Online Live Classes');
  const [campus, setCampus] = useState('Global Online Distance Campus');
  const [isSubmittingEnroll, setIsSubmittingEnroll] = useState(false);
  const [enrollError, setEnrollError] = useState<string | null>(null);
  const [submittedReceipt, setSubmittedReceipt] = useState<SubjectEnrollmentRecord | null>(null);

  // Student Self-Service "My Subject Choices" Editor state
  const [planLookupQuery, setPlanLookupQuery] = useState('ZRA-SUBJ-2026-101');
  const [loadedPlan, setLoadedPlan] = useState<SubjectEnrollmentRecord | null>(null);
  const [editSubjectIds, setEditSubjectIds] = useState<string[]>([]);
  const [editCustomSubjects, setEditCustomSubjects] = useState<string[]>([]);
  const [editCustomDraft, setEditCustomDraft] = useState('');
  const [editTiming, setEditTiming] = useState('Flexible Morning / Evening');
  const [isLookingUpPlan, setIsLookingUpPlan] = useState(false);
  const [isSavingPlan, setIsSavingPlan] = useState(false);
  const [planMessage, setPlanMessage] = useState<string | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);

  // Custom subject creation state
  const [showAddSubjectForm, setShowAddSubjectForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrduTitle, setNewUrduTitle] = useState('');
  const [newCategory, setNewCategory] = useState<SubjectCategory>('Computing & AI');
  const [newLevel, setNewLevel] = useState<WorldSubject['level']>('All Levels');
  const [newFeePkr, setNewFeePkr] = useState('9500');
  const [newDurationWeeks, setNewDurationWeeks] = useState('12');
  const [newInstructor, setNewInstructor] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newTopicsText, setNewTopicsText] = useState('');
  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const [subjectBannerMsg, setSubjectBannerMsg] = useState<string | null>(null);
  const [subjectFormError, setSubjectFormError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [subData, enrollData] = await Promise.all([
        apiClient.getSubjects(),
        apiClient.getSubjectEnrollments()
      ]);
      if (subData.length > 0) setSubjects(subData);
      setEnrollments(enrollData);
    } catch {
      // keep seed fallback
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('q');
      if (q) setSearchQuery(q);
    }
  }, []);

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subjects.filter((sub) => {
      const catOk = selectedCategory === 'All' || sub.category === selectedCategory;
      const lvlOk = selectedLevel === 'All' || sub.level === selectedLevel || sub.level === 'All Levels';
      const letOk = selectedLetter === 'All' || (sub.alphabetLetter || sub.title.charAt(0)).toUpperCase() === selectedLetter;
      const qOk =
        !q ||
        sub.title.toLowerCase().includes(q) ||
        sub.urduTitle.toLowerCase().includes(q) ||
        sub.code.toLowerCase().includes(q) ||
        sub.category.toLowerCase().includes(q) ||
        sub.instructor.toLowerCase().includes(q) ||
        sub.topics.some((t) => t.toLowerCase().includes(q));
      return catOk && lvlOk && letOk && qOk;
    });
  }, [subjects, selectedCategory, selectedLevel, selectedLetter, searchQuery]);

  const selectedSubjectObjects = useMemo(
    () => subjects.filter((s) => selectedSubjectIds.includes(s.id)),
    [subjects, selectedSubjectIds]
  );

  const totalSelectedFee = useMemo(
    () =>
      selectedSubjectObjects.reduce((sum, s) => sum + (Number(s.feePkr) || 0), 0) +
      customSelectedSubjects.length * 8500,
    [selectedSubjectObjects, customSelectedSubjects]
  );

  const totalChosenSubjectsCount = selectedSubjectIds.length + customSelectedSubjects.length;

  const filteredRoster = useMemo(() => {
    const q = rosterSearch.trim().toLowerCase();
    if (!q) return enrollments;
    return enrollments.filter(
      (e) =>
        e.studentName.toLowerCase().includes(q) ||
        e.rollNumber.toLowerCase().includes(q) ||
        e.enrollmentId.toLowerCase().includes(q) ||
        e.subjectTitles.some((t) => t.toLowerCase().includes(q))
    );
  }, [enrollments, rosterSearch]);

  const toggleSubjectSelection = (id: string) => {
    setSelectedSubjectIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddCustomChoice = () => {
    const clean = customSubjectDraft.trim();
    if (!clean) return;
    if (!customSelectedSubjects.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      setCustomSelectedSubjects((prev) => [...prev, clean]);
    }
    setCustomSubjectDraft('');
  };

  const handleLookupStudentPlan = async (queryOverride?: string) => {
    const q = (queryOverride ?? planLookupQuery).trim();
    if (!q) return;
    setIsLookingUpPlan(true);
    setPlanError(null);
    setPlanMessage(null);
    try {
      const results = await apiClient.getSubjectEnrollments({ q });
      const exact =
        results.find((r) => r.rollNumber.toLowerCase() === q.toLowerCase() || r.enrollmentId.toLowerCase() === q.toLowerCase()) ||
        results[0];
      if (!exact) {
        setLoadedPlan(null);
        setPlanError('No student subject record found for this Roll No or Phone. Submit a new enrollment first or try ZRA-SUBJ-2026-101.');
        return;
      }
      setLoadedPlan(exact);
      setEditSubjectIds(exact.subjectIds || []);
      setEditCustomSubjects(exact.customSubjects || []);
      setEditTiming(exact.preferredTiming || 'Flexible Morning / Evening');
    } catch (err: any) {
      setPlanError(err.message || 'Unable to fetch student subject plan.');
    } finally {
      setIsLookingUpPlan(false);
    }
  };

  const handleSaveStudentPlan = async () => {
    if (!loadedPlan || isSavingPlan) return;
    if (editSubjectIds.length === 0 && editCustomSubjects.length === 0) {
      setPlanError('Please keep at least one catalog or custom subject.');
      return;
    }
    setIsSavingPlan(true);
    setPlanError(null);
    setPlanMessage(null);
    try {
      const updated = await apiClient.updateSubjectEnrollment(loadedPlan.enrollmentId, {
        subjectIds: editSubjectIds,
        customSubjects: editCustomSubjects,
        preferredTiming: editTiming
      });
      setLoadedPlan(updated);
      setEnrollments((prev) => prev.map((e) => (e.enrollmentId === updated.enrollmentId ? updated : e)));
      setPlanMessage(`Saved! Your chosen ${updated.subjectTitles.length} subject(s) are now permanently updated in the database.`);
    } catch (err: any) {
      setPlanError(err.message || 'Failed to save updated subject choices.');
    } finally {
      setIsSavingPlan(false);
    }
  };

  const handleEnrollJump = (id: string) => {
    if (!selectedSubjectIds.includes(id)) {
      setSelectedSubjectIds((prev) => [...prev, id]);
    }
    setActiveTab('enroll');
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleEnrollmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingEnroll) return;
    setEnrollError(null);

    if (!studentName.trim() || !fatherName.trim() || !phone.trim()) {
      setEnrollError('Please fill Student Name, Father Name, and WhatsApp / Phone Number.');
      return;
    }
    if (selectedSubjectIds.length === 0 && customSelectedSubjects.length === 0) {
      setEnrollError('Please select or type at least one subject of your choice to enroll.');
      return;
    }

    setIsSubmittingEnroll(true);
    try {
      const created = await apiClient.createSubjectEnrollment({
        studentName: studentName.trim(),
        fatherName: fatherName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        subjectIds: selectedSubjectIds,
        customSubjects: customSelectedSubjects,
        preferredTiming,
        studyGoal,
        deliveryMode,
        campus
      });
      setSubmittedReceipt(created);
      setEnrollments((prev) => [created, ...prev]);
      setSubjects((prev) =>
        prev.map((s) =>
          selectedSubjectIds.includes(s.id) ? { ...s, enrolledCount: (s.enrolledCount || 0) + 1 } : s
        )
      );
      setStudentName('');
      setFatherName('');
      setPhone('');
      setEmail('');
    } catch (err: any) {
      setEnrollError(err.message || 'Could not submit subject enrollment. Please try again.');
    } finally {
      setIsSubmittingEnroll(false);
    }
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAddingSubject) return;
    setSubjectFormError(null);

    if (!newTitle.trim()) {
      setSubjectFormError('Subject Title is required.');
      return;
    }

    setIsAddingSubject(true);
    try {
      const topicsArray = newTopicsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const created = await apiClient.createSubject({
        title: newTitle.trim(),
        urduTitle: newUrduTitle.trim() || newTitle.trim(),
        category: newCategory,
        level: newLevel,
        feePkr: Number(newFeePkr) || 8500,
        durationWeeks: Number(newDurationWeeks) || 12,
        instructor: newInstructor.trim() || 'ZRA Global Subject Specialist',
        description:
          newDescription.trim() ||
          `Comprehensive standalone global subject track in ${newTitle.trim()} with live faculty sessions, exercises, and completion certificate.`,
        topics: topicsArray.length > 0 ? topicsArray : ['Core Foundations', 'Applied Problem Solving', 'Final Assessment']
      });

      setSubjects((prev) => [created, ...prev]);
      setSubjectBannerMsg(`Added new standalone world subject "${created.title}" (${created.code}) to backend database.`);
      setNewTitle('');
      setNewUrduTitle('');
      setNewInstructor('');
      setNewDescription('');
      setNewTopicsText('');
      setShowAddSubjectForm(false);
      setTimeout(() => setSubjectBannerMsg(null), 5000);
    } catch (err: any) {
      setSubjectFormError(err.message || 'Failed to add subject to backend.');
    } finally {
      setIsAddingSubject(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-[#8B0000] via-[#690514] to-slate-950 text-white py-14 px-4 sm:px-6 lg:px-8 border-b border-red-900">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Globe2 className="w-3.5 h-3.5" />
              <span>Standalone Global Subjects Portal</span>
            </span>
            <span className="text-xs text-rose-200 font-semibold">
              دنیا بھر کے تمام الگ الگ مضامین — انفرادی داخلہ اور آن لائن/آن کیمپس کلاسز
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                All The World's Individual Subjects
                <span className="block text-xl sm:text-2xl text-amber-300 font-bold mt-2">
                  Physics, AI, Medicine, Engineering, Law, Languages & Humanities — Study Any Subject Separately
                </span>
              </h1>
              <p className="text-sm sm:text-base text-rose-100/90 max-w-2xl leading-relaxed">
                Pick one or multiple individual subjects from any field worldwide without enrolling in a full 4-year degree. Supported for School, O/A-Level, Matric, FSc, BS, MS & Global Learners with live backend enrollment & verified certificates.
              </p>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  onClick={() => setActiveTab('browse')}
                  className={`px-4 py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition ${
                    activeTab === 'browse'
                      ? 'bg-amber-400 text-slate-950 shadow-lg'
                      : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Browse {subjects.length} Subjects</span>
                </button>
                <button
                  onClick={() => setActiveTab('enroll')}
                  className={`px-4 py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition ${
                    activeTab === 'enroll'
                      ? 'bg-amber-400 text-slate-950 shadow-lg'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Build My Subject Plan ({totalChosenSubjectsCount})</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab('my-plan');
                    if (!loadedPlan) handleLookupStudentPlan('ZRA-SUBJ-2026-101');
                  }}
                  className={`px-4 py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition ${
                    activeTab === 'my-plan'
                      ? 'bg-amber-400 text-slate-950 shadow-lg'
                      : 'bg-white/10 hover:bg-white/20 text-amber-200 border border-amber-400/40'
                  }`}
                >
                  <Sliders className="w-4 h-4" />
                  <span>Modify My Choices</span>
                </button>
                <button
                  onClick={() => setActiveTab('roster')}
                  className={`px-4 py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition ${
                    activeTab === 'roster'
                      ? 'bg-amber-400 text-slate-950 shadow-lg'
                      : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
                  }`}
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Roster &amp; Add Subject ({enrollments.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => openCustomPlanBuilder('build', 'degrees')}
                  className="px-4 py-3 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-red-950 shadow-lg flex items-center gap-2 cursor-pointer transition"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Add Degrees, Diplomas &amp; Courses Too</span>
                </button>
              </div>
            </div>

            {/* Quick Live Stats Card */}
            <div className="lg:col-span-4 grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-black/30 border border-red-700/70">
                <p className="text-2xl sm:text-3xl font-black text-amber-300">{subjects.length}+</p>
                <p className="text-xs font-semibold text-rose-100 mt-1">Individual Subjects</p>
                <p className="text-[10px] text-rose-300">7 Global Disciplines</p>
              </div>
              <div className="p-4 rounded-2xl bg-black/30 border border-red-700/70">
                <p className="text-2xl sm:text-3xl font-black text-emerald-400">{enrollments.length}</p>
                <p className="text-xs font-semibold text-rose-100 mt-1">Recent Registrations</p>
                <p className="text-[10px] text-rose-300">Live Backend Synced</p>
              </div>
              <div className="p-4 rounded-2xl bg-black/30 border border-red-700/70">
                <p className="text-2xl sm:text-3xl font-black text-amber-300">A–Z</p>
                <p className="text-xs font-semibold text-rose-100 mt-1">Custom Additions</p>
                <p className="text-[10px] text-rose-300">Add Any World Subject</p>
              </div>
              <div className="p-4 rounded-2xl bg-black/30 border border-red-700/70">
                <p className="text-2xl sm:text-3xl font-black text-emerald-400">100%</p>
                <p className="text-xs font-semibold text-rose-100 mt-1">Credit Transferable</p>
                <p className="text-[10px] text-rose-300">Official Subject Certificate</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {subjectBannerMsg && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-sm font-semibold flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{subjectBannerMsg}</span>
            </div>
            <button onClick={() => setSubjectBannerMsg(null)} className="text-xs underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* TAB 1: BROWSE INDIVIDUAL SUBJECTS */}
        {activeTab === 'browse' && (
          <div className="space-y-6">
            {/* Search & Filters Card */}
            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-6 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search any subject in the world (Physics, Python, Arabic, Cardiology, Law...)"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:border-red-700 focus:outline-none"
                  />
                </div>
                <div className="md:col-span-3">
                  <select
                    value={selectedLevel}
                    onChange={(e) => setSelectedLevel(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm font-medium focus:border-red-700 focus:outline-none"
                  >
                    {LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        Level: {lvl}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-3 flex items-center gap-2">
                  <button
                    onClick={() => {
                      setShowAddSubjectForm(true);
                      setActiveTab('roster');
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#8B0000] hover:bg-red-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
                  >
                    <PlusCircle className="w-4 h-4 text-amber-300" />
                    <span>Add Custom Subject</span>
                  </button>
                </div>
              </div>

              {/* Discipline Category Filter Buttons */}
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-[#8B0000] text-white shadow'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* A-Z Quick Letter Filter */}
              <div className="flex flex-wrap items-center gap-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[11px] font-bold text-slate-500 mr-1.5 flex items-center gap-1">
                  <Filter className="w-3 h-3" /> A–Z:
                </span>
                {ALPHABET.map((letter) => (
                  <button
                    key={letter}
                    onClick={() => setSelectedLetter(letter)}
                    className={`px-2 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
                      selectedLetter === letter
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {letter}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Cart Bar */}
            {totalChosenSubjectsCount > 0 && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#8B0000] to-[#5e0410] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
                <div>
                  <p className="text-sm font-bold flex items-center gap-2">
                    <Layers className="w-4 h-4 text-amber-300" />
                    <span>
                      {totalChosenSubjectsCount} Subject(s) Selected — Combined Fee: Rs. {totalSelectedFee.toLocaleString()}
                    </span>
                  </p>
                  <p className="text-xs text-rose-200 mt-0.5 truncate max-w-2xl">
                    {[
                      ...selectedSubjectObjects.map((s) => s.title.split('(')[0].trim()),
                      ...customSelectedSubjects
                    ].join(' • ')}
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('enroll')}
                  className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <span>Proceed to Subject Enrollment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Subjects Grid */}
            {isLoading && subjects.length === 0 ? (
              <div className="py-16 text-center text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Loading global subjects catalog...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredSubjects.map((sub) => {
                  const isSelected = selectedSubjectIds.includes(sub.id);
                  return (
                    <div
                      key={sub.id}
                      className={`rounded-2xl p-5 bg-white dark:bg-slate-900 border transition-all flex flex-col justify-between shadow-sm hover:shadow-xl ${
                        isSelected
                          ? 'border-amber-500 ring-2 ring-amber-400/40'
                          : 'border-slate-200 dark:border-slate-800 hover:border-red-700/60'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[10px] font-bold px-2.5 py-1 rounded-md bg-red-50 dark:bg-red-950/60 text-red-800 dark:text-amber-300 border border-red-200 dark:border-red-800">
                            {sub.category}
                          </span>
                          <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400">
                            {sub.code}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                            {sub.title}
                          </h3>
                          <p className="text-xs font-bold text-[#8B0000] dark:text-amber-400 mt-0.5">
                            {sub.urduTitle}
                          </p>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {sub.description}
                        </p>

                        <div className="flex flex-wrap gap-1.5">
                          {sub.topics.slice(0, 3).map((topic, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                          <div>
                            <span className="text-slate-400 block text-[10px]">Duration</span>
                            <span className="font-bold flex items-center gap-1">
                              <Clock className="w-3 h-3 text-amber-500" />
                              {sub.durationWeeks} wks
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px]">Level</span>
                            <span className="font-bold truncate block">{sub.level}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px]">Enrolled</span>
                            <span className="font-bold flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                              <Users className="w-3 h-3" />
                              {sub.enrolledCount}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase block">Subject Fee</span>
                          <span className="text-base font-black text-slate-900 dark:text-amber-300">
                            Rs. {sub.feePkr.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setModalSubject(sub)}
                            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold cursor-pointer"
                          >
                            Syllabus
                          </button>
                          <button
                            onClick={() => toggleSubjectSelection(sub.id)}
                            className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition ${
                              isSelected
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-[#8B0000] hover:bg-red-800 text-white'
                            }`}
                          >
                            {isSelected ? 'Selected ✓' : 'Select'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {filteredSubjects.length === 0 && (
              <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
                <p className="text-base font-bold">No matching subject found for your filter.</p>
                <p className="text-xs text-slate-500">
                  Want a rare or specialized world subject? Add it directly to the global catalog in seconds!
                </p>
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={() => {
                      setSelectedCategory('All');
                      setSelectedLevel('All');
                      setSelectedLetter('All');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold cursor-pointer"
                  >
                    Reset Filters
                  </button>
                  <button
                    onClick={() => {
                      setNewTitle(searchQuery);
                      setShowAddSubjectForm(true);
                      setActiveTab('roster');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#8B0000] text-white text-xs font-bold cursor-pointer"
                  >
                    + Add &ldquo;{searchQuery || 'Custom Subject'}&rdquo;
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SINGLE / MULTI-SUBJECT ENROLLMENT */}
        {activeTab === 'enroll' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <GraduationCap className="w-6 h-6 text-[#8B0000] dark:text-amber-400" />
                  <span>Individual Subject(s) Enrollment Form</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  انفرادی مضامین میں داخلہ فارم — ایک یا ایک سے زیادہ الگ الگ مضامین منتخب کر کے رول نمبر و فیس چالان حاصل کریں۔
                </p>
              </div>

              {submittedReceipt && (
                <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-sm font-black text-emerald-800 dark:text-emerald-300">
                      <CheckCircle2 className="w-5 h-5" />
                      Subject Enrollment Saved Permanently!
                    </span>
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-emerald-600 text-white">
                      {submittedReceipt.rollNumber}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 block">Student</span>
                      <span className="font-bold">{submittedReceipt.studentName}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Challan Number</span>
                      <span className="font-mono font-bold">{submittedReceipt.challanNumber}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Total Fee</span>
                      <span className="font-black text-emerald-700 dark:text-emerald-300">
                        Rs. {submittedReceipt.totalFeePkr.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-slate-700 dark:text-slate-300">
                    <strong>Subjects:</strong> {submittedReceipt.subjectTitles.join(', ')}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      onClick={() => onNavigate('payment-portal')}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Pay Challan Now</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('roster')}
                      className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold cursor-pointer"
                    >
                      View in Live Roster
                    </button>
                  </div>
                </div>
              )}

              {enrollError && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                  {enrollError}
                </div>
              )}

              <form onSubmit={handleEnrollmentSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1.5">Student Full Name *</label>
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="e.g. Muhammad Bilal"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:border-red-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1.5">Father / Guardian Name *</label>
                    <input
                      type="text"
                      required
                      value={fatherName}
                      onChange={(e) => setFatherName(e.target.value)}
                      placeholder="e.g. Tariq Mahmood"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:border-red-700 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1.5">WhatsApp / Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="03XX-XXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:border-red-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1.5">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:border-red-700 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1.5">Study Mode</label>
                    <select
                      value={deliveryMode}
                      onChange={(e) => setDeliveryMode(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:border-red-700 focus:outline-none"
                    >
                      <option value="100% Online Live Classes">100% Online Live Classes</option>
                      <option value="On-Campus Physical">On-Campus Physical</option>
                      <option value="Hybrid Blended">Hybrid Blended</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1.5">Campus / Center</label>
                    <select
                      value={campus}
                      onChange={(e) => setCampus(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:border-red-700 focus:outline-none"
                    >
                      <option value="Global Online Distance Campus">Global Online Distance Campus</option>
                      <option value="Islamabad Central Flagship Campus">Islamabad Central Flagship Campus</option>
                      <option value="Lahore Executive Campus">Lahore Executive Campus</option>
                      <option value="Karachi Waterfront Campus">Karachi Waterfront Campus</option>
                      <option value="Dubai International Study Center">Dubai International Study Center</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1.5">Preferred Batch Timing</label>
                    <select
                      value={preferredTiming}
                      onChange={(e) => setPreferredTiming(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:border-red-700 focus:outline-none"
                    >
                      <option value="Flexible Morning / Evening">Flexible Morning / Evening</option>
                      <option value="Morning (08:30 AM – 01:00 PM)">Morning (08:30 AM – 01:00 PM)</option>
                      <option value="Afternoon (02:00 PM – 05:30 PM)">Afternoon (02:00 PM – 05:30 PM)</option>
                      <option value="Evening (06:00 PM – 09:30 PM)">Evening (06:00 PM – 09:30 PM)</option>
                      <option value="Weekend Fast-Track (Sat–Sun)">Weekend Fast-Track (Sat–Sun)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1.5">Study Purpose / Track</label>
                    <select
                      value={studyGoal}
                      onChange={(e) => setStudyGoal(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:border-red-700 focus:outline-none"
                    >
                      <option value="Custom Self-Selected Subject Mix">Custom Self-Selected Subject Mix (اپنی مرضی کے مضامین)</option>
                      <option value="Matric / FSc / O-A Level Prep">Matric / FSc / O-A Level Exam Prep</option>
                      <option value="University Credit & Skill Upgrade">University Credit & Career Skill Upgrade</option>
                      <option value="Language & International Certification">Language & International Certification</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingEnroll || totalChosenSubjectsCount === 0}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#8B0000] to-red-700 hover:from-red-800 hover:to-red-600 disabled:opacity-50 text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  {isSubmittingEnroll ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting Subject Registration...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-amber-300" />
                      <span>
                        Confirm My Subject Plan ({totalChosenSubjectsCount} Subject{totalChosenSubjectsCount === 1 ? '' : 's'} — Rs. {totalSelectedFee.toLocaleString()})
                      </span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Right Column: Multi-Subject Picker + Custom Student Choice Input */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black">Pick or Type Your Own Subjects</h3>
                  <p className="text-xs text-slate-500">اپنی مرضی سے کوئی بھی مضمون منتخب کریں یا خود لکھ کر شامل کریں</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-700 dark:text-amber-300 text-xs font-bold">
                  Rs. {totalSelectedFee.toLocaleString()}
                </span>
              </div>

              {/* Type Any Custom Subject of Choice */}
              <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700/60 space-y-2">
                <label className="block text-[11px] font-bold text-amber-900 dark:text-amber-200">
                  Add Any Subject of Your Own Choice (Rs. 8,500 / subject)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customSubjectDraft}
                    onChange={(e) => setCustomSubjectDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomChoice();
                      }
                    }}
                    placeholder="e.g. Urdu Literature, Robotics, Tajweed, Spanish..."
                    className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-amber-300 dark:border-slate-700 text-xs focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomChoice}
                    className="px-3.5 py-2 rounded-xl bg-[#8B0000] hover:bg-red-800 text-white font-bold text-xs cursor-pointer shrink-0"
                  >
                    + Add
                  </button>
                </div>
                {customSelectedSubjects.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {customSelectedSubjects.map((cs) => (
                      <span
                        key={cs}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#8B0000] text-white text-[11px] font-bold"
                      >
                        <span>{cs}</span>
                        <button
                          type="button"
                          onClick={() => setCustomSelectedSubjects((prev) => prev.filter((item) => item !== cs))}
                          className="hover:text-amber-300 cursor-pointer"
                          aria-label={`Remove ${cs}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="max-h-[360px] overflow-y-auto space-y-2 pr-1">
                {subjects.map((sub) => {
                  const checked = selectedSubjectIds.includes(sub.id);
                  return (
                    <label
                      key={sub.id}
                      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                        checked
                          ? 'bg-red-50 dark:bg-red-950/40 border-red-400 dark:border-red-700'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSubjectSelection(sub.id)}
                        className="mt-1 accent-[#8B0000] w-4 h-4"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold leading-snug">{sub.title}</p>
                        <p className="text-[11px] text-slate-500">
                          {sub.category} • {sub.durationWeeks} wks
                        </p>
                      </div>
                      <span className="text-xs font-black text-[#8B0000] dark:text-amber-300 shrink-0">
                        Rs. {sub.feePkr.toLocaleString()}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: STUDENT SELF-SERVICE "MODIFY MY SUBJECT CHOICES" */}
        {activeTab === 'my-plan' && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
              <div>
                <h2 className="text-2xl font-black flex items-center gap-2">
                  <Sliders className="w-6 h-6 text-[#8B0000] dark:text-amber-400" />
                  <span>Modify My Subject Choices (اپنی مرضی کے مضامین تبدیل کریں)</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your Roll Number or Phone Number to load your backend enrollment and add/drop any subjects of your own choice anytime.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={planLookupQuery}
                  onChange={(e) => setPlanLookupQuery(e.target.value)}
                  placeholder="Roll No (ZRA-SUBJ-2026-101) or Phone"
                  className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs w-56"
                />
                <button
                  type="button"
                  onClick={() => handleLookupStudentPlan()}
                  disabled={isLookingUpPlan}
                  className="px-4 py-2.5 rounded-xl bg-[#8B0000] hover:bg-red-800 text-white font-bold text-xs cursor-pointer"
                >
                  {isLookingUpPlan ? 'Loading...' : 'Load My Plan'}
                </button>
              </div>
            </div>

            {planMessage && (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{planMessage}</span>
              </div>
            )}
            {planError && (
              <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                {planError}
              </div>
            )}

            {loadedPlan && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-mono font-bold text-[#8B0000] dark:text-amber-400">
                        {loadedPlan.rollNumber}
                      </span>
                      <h3 className="text-lg font-black">{loadedPlan.studentName}</h3>
                      <p className="text-xs text-slate-500">s/o {loadedPlan.fatherName} • {loadedPlan.phone}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                      {loadedPlan.status}
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">Preferred Class Timing</label>
                    <select
                      value={editTiming}
                      onChange={(e) => setEditTiming(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
                    >
                      <option value="Flexible Morning / Evening">Flexible Morning / Evening</option>
                      <option value="Morning (08:30 AM – 01:00 PM)">Morning (08:30 AM – 01:00 PM)</option>
                      <option value="Afternoon (02:00 PM – 05:30 PM)">Afternoon (02:00 PM – 05:30 PM)</option>
                      <option value="Evening (06:00 PM – 09:30 PM)">Evening (06:00 PM – 09:30 PM)</option>
                      <option value="Weekend Fast-Track (Sat–Sun)">Weekend Fast-Track (Sat–Sun)</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold">Add Custom Subject Name</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editCustomDraft}
                        onChange={(e) => setEditCustomDraft(e.target.value)}
                        placeholder="Add any custom subject..."
                        className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const c = editCustomDraft.trim();
                          if (c && !editCustomSubjects.includes(c)) {
                            setEditCustomSubjects((prev) => [...prev, c]);
                          }
                          setEditCustomDraft('');
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#8B0000] text-white text-xs font-bold cursor-pointer"
                      >
                        + Add
                      </button>
                    </div>
                    {editCustomSubjects.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {editCustomSubjects.map((cs) => (
                          <span
                            key={cs}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-bold"
                          >
                            <span>{cs}</span>
                            <button
                              type="button"
                              onClick={() => setEditCustomSubjects((prev) => prev.filter((item) => item !== cs))}
                              className="cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-slate-500 block">Updated Plan Fee</span>
                      <span className="text-lg font-black text-[#8B0000] dark:text-amber-300">
                        Rs.{' '}
                        {(
                          subjects
                            .filter((s) => editSubjectIds.includes(s.id))
                            .reduce((sum, s) => sum + Number(s.feePkr || 0), 0) +
                          editCustomSubjects.length * 8500
                        ).toLocaleString()}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveStudentPlan}
                      disabled={isSavingPlan}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer flex items-center gap-1.5"
                    >
                      {isSavingPlan ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>Save Updated Choices</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-2 max-h-[400px] overflow-y-auto pr-1">
                  <p className="text-xs font-bold text-slate-500">Toggle Catalog Subjects ({editSubjectIds.length} active):</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {subjects.map((sub) => {
                      const active = editSubjectIds.includes(sub.id);
                      return (
                        <label
                          key={sub.id}
                          className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer text-xs ${
                            active
                              ? 'bg-red-50 dark:bg-red-950/40 border-red-400 dark:border-red-700'
                              : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={active}
                            onChange={() =>
                              setEditSubjectIds((prev) =>
                                prev.includes(sub.id) ? prev.filter((id) => id !== sub.id) : [...prev, sub.id]
                              )
                            }
                            className="mt-0.5 accent-[#8B0000]"
                          />
                          <div className="min-w-0">
                            <p className="font-bold leading-snug">{sub.title}</p>
                            <p className="text-[10px] text-slate-500">Rs. {sub.feePkr.toLocaleString()}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: LIVE ROSTER & ADD CUSTOM SUBJECT */}
        {activeTab === 'roster' && (
          <div className="space-y-6">
            {/* Add Custom Subject Panel */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black flex items-center gap-2">
                    <PlusCircle className="w-5 h-5 text-[#8B0000] dark:text-amber-400" />
                    <span>Add Any New Global Subject to Catalog (Backend)</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Need an additional world subject (e.g., Astrophysics, Turkish Language, Marine Biology, Blockchain Law)? Add it permanently below.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddSubjectForm((v) => !v)}
                  className="px-4 py-2 rounded-xl bg-[#8B0000] hover:bg-red-800 text-white font-bold text-xs cursor-pointer shrink-0"
                >
                  {showAddSubjectForm ? 'Hide Form' : '+ Open Add Subject Form'}
                </button>
              </div>

              {showAddSubjectForm && (
                <form onSubmit={handleCreateSubject} className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  {subjectFormError && (
                    <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                      {subjectFormError}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-1">Subject Title (English) *</label>
                      <input
                        type="text"
                        required
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="e.g. Astrophysics & Cosmology"
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Urdu / Native Title</label>
                      <input
                        type="text"
                        value={newUrduTitle}
                        onChange={(e) => setNewUrduTitle(e.target.value)}
                        placeholder="فلکی طبیعیات"
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Discipline Category *</label>
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as SubjectCategory)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
                      >
                        {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Academic Level</label>
                      <select
                        value={newLevel}
                        onChange={(e) => setNewLevel(e.target.value as WorldSubject['level'])}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
                      >
                        {LEVELS.filter((l) => l !== 'All').map((lvl) => (
                          <option key={lvl} value={lvl}>
                            {lvl}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Subject Fee (PKR) *</label>
                      <input
                        type="number"
                        required
                        min={0}
                        value={newFeePkr}
                        onChange={(e) => setNewFeePkr(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Duration (Weeks)</label>
                      <input
                        type="number"
                        min={1}
                        value={newDurationWeeks}
                        onChange={(e) => setNewDurationWeeks(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Lead Instructor</label>
                      <input
                        type="text"
                        value={newInstructor}
                        onChange={(e) => setNewInstructor(e.target.value)}
                        placeholder="e.g. Prof. Dr. Tariq Mahmood"
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold mb-1">Key Topics (comma-separated)</label>
                      <input
                        type="text"
                        value={newTopicsText}
                        onChange={(e) => setNewTopicsText(e.target.value)}
                        placeholder="Stellar Evolution, Exoplanets, General Relativity, Lab Simulations"
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Subject Overview</label>
                    <textarea
                      rows={2}
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      placeholder="Brief curriculum description..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isAddingSubject}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer inline-flex items-center gap-2"
                  >
                    {isAddingSubject ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
                    <span>Save Subject Permanently to Database</span>
                  </button>
                </form>
              )}
            </div>

            {/* Live Subject Enrollment Roster */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black">Live Subject Enrollment Roster ({enrollments.length})</h3>
                  <p className="text-xs text-slate-500">Real-time database records of students enrolled in individual subjects</p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={rosterSearch}
                    onChange={(e) => setRosterSearch(e.target.value)}
                    placeholder="Search roll no, name, or subject..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                  />
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 uppercase text-[11px]">
                    <tr>
                      <th className="px-4 py-3">Roll No & Challan</th>
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Individual Subjects</th>
                      <th className="px-4 py-3">Mode</th>
                      <th className="px-4 py-3">Fee & Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {filteredRoster.map((enr) => (
                      <tr key={enr.enrollmentId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3">
                          <div className="font-mono font-bold text-[#8B0000] dark:text-amber-300">{enr.rollNumber}</div>
                          <div className="text-[10px] text-slate-500 font-mono">{enr.challanNumber}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold">{enr.studentName}</div>
                          <div className="text-[11px] text-slate-500">s/o {enr.fatherName}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {enr.subjectTitles.map((title, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold"
                              >
                                {title.split('(')[0].trim()}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-[11px]">{enr.deliveryMode}</td>
                        <td className="px-4 py-3">
                          <div className="font-bold">Rs. {enr.totalFeePkr.toLocaleString()}</div>
                          <span
                            className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              enr.feeStatus === 'Paid'
                                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                                : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {enr.feeStatus} • {enr.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Syllabus Detail Modal */}
      {modalSubject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalSubject(null);
          }}
        >
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-mono font-bold text-[#8B0000] dark:text-amber-400">
                  {modalSubject.code} • {modalSubject.category}
                </span>
                <h3 className="text-xl font-black mt-1">{modalSubject.title}</h3>
                <p className="text-sm font-bold text-[#8B0000] dark:text-amber-300">{modalSubject.urduTitle}</p>
              </div>
              <button
                onClick={() => setModalSubject(null)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{modalSubject.description}</p>

            <div className="grid grid-cols-2 gap-3 text-xs p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-slate-400 block">Lead Faculty</span>
                <span className="font-bold">{modalSubject.instructor}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Schedule</span>
                <span className="font-bold">{modalSubject.schedule}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Prerequisites</span>
                <span className="font-bold">{modalSubject.prerequisites}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Subject Fee</span>
                <span className="font-black text-[#8B0000] dark:text-amber-300">
                  Rs. {modalSubject.feePkr.toLocaleString()} ({modalSubject.durationWeeks} Weeks)
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Core Syllabus Modules
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {modalSubject.topics.map((topic, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-semibold flex items-center gap-2"
                  >
                    <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>{topic}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setModalSubject(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const id = modalSubject.id;
                  setModalSubject(null);
                  handleEnrollJump(id);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#8B0000] hover:bg-red-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Enroll in This Subject</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
