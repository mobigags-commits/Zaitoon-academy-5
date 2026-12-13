import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  BookOpen,
  GraduationCap,
  Users,
  Search,
  CheckCircle2,
  ArrowRight,
  Clock,
  Calendar,
  Sparkles,
  Award,
  Layers,
  ShieldCheck,
  UserPlus,
  Printer,
  X,
  RefreshCw,
  CreditCard,
  MapPin,
  School
} from 'lucide-react';
import { PageId, SchoolClassInfo, SchoolStudentRecord, SchoolWingCategory } from '../types';
import { SCHOOL_CLASSES_SEED } from '../data/schoolClassesData';
import { apiClient } from '../utils/apiClient';

interface SchoolWingPageProps {
  onNavigate: (page: PageId) => void;
}

const WING_FILTERS: Array<'All' | SchoolWingCategory> = [
  'All',
  'Early Years',
  'Primary',
  'Middle',
  'Secondary (Matric)'
];

export const SchoolWingPage: React.FC<SchoolWingPageProps> = ({ onNavigate }) => {
  const [classes, setClasses] = useState<SchoolClassInfo[]>(SCHOOL_CLASSES_SEED);
  const [students, setStudents] = useState<SchoolStudentRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'classes' | 'enroll' | 'roster'>('classes');
  const [selectedWing, setSelectedWing] = useState<'All' | SchoolWingCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassDetail, setSelectedClassDetail] = useState<SchoolClassInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Roster Filters
  const [rosterClassFilter, setRosterClassFilter] = useState<string>('All');
  const [rosterSearch, setRosterSearch] = useState<string>('');

  // Enrollment Form State
  const [enrollClassId, setEnrollClassId] = useState<string>('class-pg');
  const [enrollStream, setEnrollStream] = useState<string>(SCHOOL_CLASSES_SEED[0].streams[0]);
  const [studentName, setStudentName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [bFormNumber, setBFormNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('2017-05-10');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [campus, setCampus] = useState('Islamabad Central Flagship Campus');
  const [deliveryMode, setDeliveryMode] = useState<'On-Campus Physical' | '100% Online Live Schooling' | 'Hybrid Blended'>('On-Campus Physical');
  const [previousSchool, setPreviousSchool] = useState('');
  const [address, setAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [enrolledReceipt, setEnrolledReceipt] = useState<SchoolStudentRecord | null>(null);

  const loadSchoolData = async () => {
    setIsLoading(true);
    try {
      const [clsList, stuList] = await Promise.all([
        apiClient.getSchoolClasses(),
        apiClient.getSchoolStudents()
      ]);
      if (clsList.length > 0) setClasses(clsList);
      setStudents(stuList);
    } catch (err) {
      console.error('Failed to sync school wing data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSchoolData();
  }, []);

  const currentEnrollClass = useMemo(
    () => classes.find((c) => c.id === enrollClassId) || classes[0],
    [classes, enrollClassId]
  );

  useEffect(() => {
    if (currentEnrollClass && currentEnrollClass.streams.length > 0) {
      setEnrollStream(currentEnrollClass.streams[0]);
    }
  }, [currentEnrollClass]);

  const filteredClasses = useMemo(() => {
    return classes.filter((cls) => {
      const matchesWing = selectedWing === 'All' || cls.wing === selectedWing;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        cls.title.toLowerCase().includes(q) ||
        cls.urduTitle.includes(q) ||
        cls.code.toLowerCase().includes(q) ||
        cls.subjects.some((s) => s.name.toLowerCase().includes(q));
      return matchesWing && matchesSearch;
    });
  }, [classes, selectedWing, searchQuery]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesClass = rosterClassFilter === 'All' || s.classId === rosterClassFilter;
      const q = rosterSearch.trim().toLowerCase();
      const matchesQ =
        !q ||
        s.studentName.toLowerCase().includes(q) ||
        s.fatherName.toLowerCase().includes(q) ||
        s.rollNumber.toLowerCase().includes(q) ||
        s.bFormNumber.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q);
      return matchesClass && matchesQ;
    });
  }, [students, rosterClassFilter, rosterSearch]);

  const startEnrollmentForClass = (classId: string) => {
    setEnrollClassId(classId);
    setSelectedClassDetail(null);
    setEnrolledReceipt(null);
    setActiveTab('enroll');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnrollSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setIsSubmitting(true);
    try {
      const created = await apiClient.createSchoolStudent({
        studentName,
        fatherName,
        bFormNumber,
        dateOfBirth,
        gender,
        guardianPhone,
        guardianEmail,
        classId: enrollClassId,
        streamGroup: enrollStream,
        campus,
        deliveryMode,
        previousClassOrSchool: previousSchool || 'Fresh Admission',
        address
      });

      setEnrolledReceipt(created);
      await loadSchoolData();

      confetti({
        particleCount: 90,
        spread: 65,
        origin: { y: 0.6 }
      });

      setStudentName('');
      setFatherName('');
      setBFormNumber('');
      setGuardianPhone('');
      setGuardianEmail('');
      setPreviousSchool('');
      setAddress('');
    } catch (err: any) {
      setSubmitError(err.message || 'Unable to register student. Please verify required fields.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalEnrolledAcrossClasses = useMemo(
    () => classes.reduce((sum, c) => sum + (Number(c.enrolledCount) || 0), 0),
    [classes]
  );

  return (
    <div className="bg-slate-50 min-h-screen text-slate-900 font-sans pb-16">
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-[#8B0000] via-[#6e040e] to-slate-950 text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-red-900/60">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-4 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold uppercase tracking-wider">
                  Complete School Wing: Playgroup to Class 10
                </span>
                <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-amber-200 text-xs font-bold">
                  پلے گروپ تا میٹرک (دہم کلاس) مکمل تعلیمی نظام
                </span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                ZRA Complete Schooling: <span className="text-amber-300">Playgroup to 10th Class</span>
              </h1>
              <p className="text-rose-100/90 text-sm sm:text-base leading-relaxed">
                شروع (پلے گروپ، نرسری، پریپ) سے لے کر اول، پنجم، مڈل اور میٹرک (کلاس نہم و دہم سائنس/کمپیوٹر) تک تمام 13 کلاسز، مکمل نصاب، فیس شیڈول اور لائیو بیک اینڈ ایڈمیشن پورٹل۔
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => setActiveTab('classes')}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition-all ${
                    activeTab === 'classes'
                      ? 'bg-amber-400 text-slate-950 shadow-lg'
                      : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>All 13 Classes (PG–10th)</span>
                </button>
                <button
                  onClick={() => setActiveTab('enroll')}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition-all ${
                    activeTab === 'enroll'
                      ? 'bg-amber-400 text-slate-950 shadow-lg'
                      : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
                  }`}
                >
                  <UserPlus className="w-4 h-4" />
                  <span>School Admission Form (PG–10th)</span>
                </button>
                <button
                  onClick={() => setActiveTab('roster')}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition-all ${
                    activeTab === 'roster'
                      ? 'bg-amber-400 text-slate-950 shadow-lg'
                      : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>Enrolled Students & Results ({students.length})</span>
                </button>
              </div>
            </div>

            {/* Live Stats Card */}
            <div className="grid grid-cols-2 gap-3 bg-black/30 backdrop-blur-md p-5 rounded-3xl border border-white/15 min-w-[280px]">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-[11px] uppercase text-rose-200 font-bold">Total Classes</p>
                <p className="text-2xl font-black text-amber-300">{classes.length} Levels</p>
                <p className="text-[10px] text-rose-200/80">Playgroup → Class 10</p>
              </div>
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-[11px] uppercase text-rose-200 font-bold">Active Seats</p>
                <p className="text-2xl font-black text-emerald-300">{totalEnrolledAcrossClasses}+</p>
                <p className="text-[10px] text-rose-200/80">On-Campus & Online</p>
              </div>
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-[11px] uppercase text-rose-200 font-bold">Board Affiliation</p>
                <p className="text-lg font-black text-white">FBISE / BISE</p>
                <p className="text-[10px] text-rose-200/80">SSC Science & Computer</p>
              </div>
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-[11px] uppercase text-rose-200 font-bold">Fee Starting</p>
                <p className="text-lg font-black text-amber-300">Rs. 6,500</p>
                <p className="text-[10px] text-rose-200/80">Per Month (Merit Aid Ready)</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* TAB 1: ALL 13 CLASSES DIRECTORY */}
        {activeTab === 'classes' && (
          <div className="space-y-8">
            {/* Filters & Search */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {WING_FILTERS.map((wing) => {
                  const count =
                    wing === 'All'
                      ? classes.length
                      : classes.filter((c) => c.wing === wing).length;
                  return (
                    <button
                      key={wing}
                      onClick={() => setSelectedWing(wing)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        selectedWing === wing
                          ? 'bg-[#8B0000] text-white shadow-sm'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {wing === 'All' ? 'All 13 Classes (PG–10th)' : wing} ({count})
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search class, Urdu title, or subject (e.g. Physics, Nursery)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-red-700"
                />
              </div>
            </div>

            {/* Progression Roadmap Strip */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-red-700" />
                  <span>Complete Academic Ladder: Beginning (Playgroup) to End (Matric 10th)</span>
                </h2>
                <button
                  onClick={loadSchoolData}
                  className="text-xs font-semibold text-slate-500 hover:text-red-700 flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>Refresh Live Seats</span>
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
                  <p className="font-extrabold text-rose-900">1. Early Years (3–6 yrs)</p>
                  <p className="text-rose-700 mt-0.5">Playgroup • Nursery • Prep/KG</p>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                  <p className="font-extrabold text-amber-900">2. Primary Wing (6–11 yrs)</p>
                  <p className="text-amber-700 mt-0.5">Class 1 • Class 2 • Class 3 • Class 4 • Class 5</p>
                </div>
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
                  <p className="font-extrabold text-blue-900">3. Middle Wing (11–14 yrs)</p>
                  <p className="text-blue-700 mt-0.5">Class 6 • Class 7 • Class 8 (Pre-Matric)</p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <p className="font-extrabold text-emerald-900">4. Secondary Matric (14–16 yrs)</p>
                  <p className="text-emerald-700 mt-0.5">Class 9 (SSC-I) • Class 10 (SSC-II Board)</p>
                </div>
              </div>
            </div>

            {/* Classes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredClasses.map((cls) => {
                const seatPercent = Math.min(100, Math.round((cls.enrolledCount / cls.sectionCapacity) * 100));
                return (
                  <div
                    key={cls.id}
                    className="bg-white rounded-3xl border border-slate-200 hover:border-red-400 shadow-xs hover:shadow-xl transition-all p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="px-2.5 py-1 rounded-lg bg-red-50 text-red-800 border border-red-200 text-[11px] font-extrabold">
                          {cls.wing}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-slate-500">{cls.code}</span>
                      </div>

                      <h3 className="text-lg font-extrabold text-slate-900">{cls.title}</h3>
                      <p className="text-xs font-bold text-red-700 mt-0.5">{cls.urduTitle}</p>

                      <p className="text-xs text-slate-600 mt-3 leading-relaxed line-clamp-3">
                        {cls.description}
                      </p>

                      {/* Quick Metadata */}
                      <div className="mt-4 grid grid-cols-2 gap-2 text-[11px]">
                        <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                          <span className="text-slate-400 block">Age Group</span>
                          <span className="font-bold text-slate-800">{cls.ageRange}</span>
                        </div>
                        <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                          <span className="text-slate-400 block">Monthly Tuition</span>
                          <span className="font-extrabold text-emerald-700">Rs. {cls.monthlyFeePkr.toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Subjects Preview */}
                      <div className="mt-4">
                        <p className="text-[10px] font-bold uppercase text-slate-400 mb-1.5">
                          Subjects ({cls.subjects.length} Core Subjects)
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {cls.subjects.slice(0, 4).map((subj) => (
                            <span
                              key={subj.code}
                              className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700"
                            >
                              {subj.name.split('(')[0].trim()}
                            </span>
                          ))}
                          {cls.subjects.length > 4 && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800">
                              +{cls.subjects.length - 4} more
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Seat Progress */}
                      <div className="mt-4">
                        <div className="flex justify-between text-[11px] font-semibold text-slate-500 mb-1">
                          <span>Class Enrollment</span>
                          <span>{cls.enrolledCount} / {cls.sectionCapacity} Seats</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-red-600 to-amber-500 rounded-full"
                            style={{ width: `${seatPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2">
                      <button
                        onClick={() => setSelectedClassDetail(cls)}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition cursor-pointer"
                      >
                        Full Syllabus & Fee
                      </button>
                      <button
                        onClick={() => startEnrollmentForClass(cls.id)}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-[#8B0000] hover:bg-red-800 text-white font-bold text-xs flex items-center justify-center gap-1 transition cursor-pointer shadow-sm"
                      >
                        <span>Enroll Now</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: SCHOOL ADMISSION FORM (PLAYGROUP TO 10TH) */}
        {activeTab === 'enroll' && (
          <div className="max-w-4xl mx-auto bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <span className="text-xs font-extrabold uppercase text-red-700 tracking-wider">
                  Permanent Backend Admission Form (PG to 10th)
                </span>
                <h2 className="text-2xl font-black text-slate-900 mt-1">
                  School Admission & Roll Number Registration
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  پلے گروپ سے دہم کلاس (میٹرک) تک آن لائن داخلہ فارم اور فیس چالان
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-right">
                <p className="text-[10px] font-bold uppercase text-emerald-700">Selected Class Monthly Fee</p>
                <p className="text-xl font-black text-emerald-900">
                  Rs. {currentEnrollClass.monthlyFeePkr.toLocaleString()}
                </p>
                <p className="text-[10px] text-emerald-700">
                  Admission Fee: Rs. {currentEnrollClass.admissionFeePkr.toLocaleString()}
                </p>
              </div>
            </div>

            {enrolledReceipt ? (
              <div className="p-6 sm:p-8 rounded-3xl bg-emerald-50 border border-emerald-300 space-y-5">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-emerald-600 text-white">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-emerald-950">
                      Student Successfully Enrolled & Saved to Database!
                    </h3>
                    <p className="text-xs text-emerald-800">
                      Roll Number & Fee Challan permanently stored in `/api/school-students`
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white p-5 rounded-2xl border border-emerald-200 text-xs">
                  <div>
                    <span className="text-slate-400 block">Student Roll Number</span>
                    <span className="text-base font-black font-mono text-red-700">{enrolledReceipt.rollNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Admitted Class & Wing</span>
                    <span className="font-bold text-slate-900">{enrolledReceipt.className}</span>
                    <span className="block text-[11px] text-slate-500">{enrolledReceipt.streamGroup}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Fee Challan Number</span>
                    <span className="font-mono font-bold text-emerald-800">{enrolledReceipt.challanNumber}</span>
                    <span className="block text-[11px] text-slate-500">Monthly: Rs. {enrolledReceipt.monthlyFeePkr.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => window.print()}
                    className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Admission Slip</span>
                  </button>
                  <button
                    onClick={() => onNavigate('payment-portal')}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Pay Fee Challan Online</span>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('roster');
                      setRosterClassFilter(enrolledReceipt.classId);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-white border border-emerald-300 text-emerald-900 font-bold text-xs cursor-pointer"
                  >
                    View Student in Class Roster &rarr;
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleEnrollSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Target Class (Playgroup to 10th Class) *
                    </label>
                    <select
                      value={enrollClassId}
                      onChange={(e) => setEnrollClassId(e.target.value)}
                      required
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:border-red-700"
                    >
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title} — {c.urduTitle} (Rs. {c.monthlyFeePkr.toLocaleString()}/mo)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Academic Stream / Group *
                    </label>
                    <select
                      value={enrollStream}
                      onChange={(e) => setEnrollStream(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm font-medium text-slate-900 focus:outline-none focus:border-red-700"
                    >
                      {currentEnrollClass.streams.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Student Full Legal Name *</label>
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="e.g. Rayyan Bilal / Maryam Usman"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm focus:outline-none focus:border-red-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Father / Guardian Name *</label>
                    <input
                      type="text"
                      required
                      value={fatherName}
                      onChange={(e) => setFatherName(e.target.value)}
                      placeholder="e.g. Muhammad Bilal Khan"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm focus:outline-none focus:border-red-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">NADRA B-Form / Birth Cert No</label>
                    <input
                      type="text"
                      value={bFormNumber}
                      onChange={(e) => setBFormNumber(e.target.value)}
                      placeholder="61101-1234567-1"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm focus:outline-none focus:border-red-700"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth *</label>
                      <input
                        type="date"
                        required
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                        className="w-full px-3 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm focus:outline-none focus:border-red-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Gender *</label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value as 'Male' | 'Female')}
                        className="w-full px-3 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm focus:outline-none focus:border-red-700"
                      >
                        <option value="Male">Male / Boy</option>
                        <option value="Female">Female / Girl</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Guardian WhatsApp / Mobile *</label>
                    <input
                      type="tel"
                      required
                      value={guardianPhone}
                      onChange={(e) => setGuardianPhone(e.target.value)}
                      placeholder="0300-1234567"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm focus:outline-none focus:border-red-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Guardian Email (Optional)</label>
                    <input
                      type="email"
                      value={guardianEmail}
                      onChange={(e) => setGuardianEmail(e.target.value)}
                      placeholder="parent@example.com"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm focus:outline-none focus:border-red-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Campus</label>
                    <select
                      value={campus}
                      onChange={(e) => setCampus(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm focus:outline-none focus:border-red-700"
                    >
                      <option>Islamabad Central Flagship Campus</option>
                      <option>Lahore Executive Campus</option>
                      <option>Karachi Coastal & Tech Campus</option>
                      <option>Dubai Global Liaison Campus</option>
                      <option>Global Online Distance Campus</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Study Mode</label>
                    <select
                      value={deliveryMode}
                      onChange={(e) => setDeliveryMode(e.target.value as any)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm focus:outline-none focus:border-red-700"
                    >
                      <option value="On-Campus Physical">On-Campus Physical (Morning School)</option>
                      <option value="100% Online Live Schooling">100% Online Live Schooling</option>
                      <option value="Hybrid Blended">Hybrid Blended Mode</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Previous School / Last Class Completed</label>
                    <input
                      type="text"
                      value={previousSchool}
                      onChange={(e) => setPreviousSchool(e.target.value)}
                      placeholder="e.g. Fresh Admission / Class 4 Beaconhouse"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm focus:outline-none focus:border-red-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Home Address</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House, Street, Sector, City"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm focus:outline-none focus:border-red-700"
                    />
                  </div>
                </div>

                {submitError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                    {submitError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#8B0000] to-red-700 hover:from-red-800 hover:to-red-600 text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Registering Student in Database...</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-5 h-5" />
                      <span>Complete School Admission & Generate Roll Number</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: ENROLLED STUDENTS ROSTER & LOOKUP */}
        {activeTab === 'roster' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-wrap">
                <select
                  value={rosterClassFilter}
                  onChange={(e) => setRosterClassFilter(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-bold text-slate-800"
                >
                  <option value="All">All Classes (Playgroup – 10th)</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
                <button
                  onClick={() => setActiveTab('enroll')}
                  className="px-4 py-2.5 rounded-xl bg-[#8B0000] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>+ Enroll New Student</span>
                </button>
              </div>

              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={rosterSearch}
                  onChange={(e) => setRosterSearch(e.target.value)}
                  placeholder="Search Roll No, Student Name, or B-Form..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs focus:outline-none focus:border-red-700"
                />
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-slate-200 uppercase text-[11px]">
                    <tr>
                      <th className="px-4 py-3.5">Roll No & ID</th>
                      <th className="px-4 py-3.5">Student & Father</th>
                      <th className="px-4 py-3.5">Class & Stream</th>
                      <th className="px-4 py-3.5">Campus / Mode</th>
                      <th className="px-4 py-3.5">Attendance & Result</th>
                      <th className="px-4 py-3.5">Fee & Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((stu) => (
                      <tr key={stu.studentId} className="hover:bg-slate-50/80 transition">
                        <td className="px-4 py-3.5">
                          <span className="font-mono font-bold text-red-700 block">{stu.rollNumber}</span>
                          <span className="text-[10px] text-slate-400">{stu.studentId}</span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="font-bold text-slate-900 block">{stu.studentName}</span>
                          <span className="text-[11px] text-slate-500">S/D of {stu.fatherName} • {stu.guardianPhone}</span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="font-bold text-slate-800 block">{stu.className}</span>
                          <span className="text-[11px] text-slate-500">{stu.streamGroup} ({stu.section})</span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="font-semibold text-slate-700 block">{stu.campus}</span>
                          <span className="text-[10px] text-blue-700 font-semibold">{stu.deliveryMode}</span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="font-bold text-slate-800 block">
                            {stu.latestExamPercent}% (Grade {stu.latestGrade})
                          </span>
                          <span className="text-[11px] text-emerald-700">Attendance: {stu.attendancePercent}%</span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold mb-1 ${
                            stu.feeStatus === 'Paid' || stu.feeStatus === 'Scholarship Exempt'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {stu.feeStatus} (Rs. {stu.monthlyFeePkr.toLocaleString()})
                          </span>
                          <span className="block text-[10px] font-semibold text-slate-500">
                            {stu.admissionStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {filteredStudents.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                          No matching students found for this filter. Use the Admission Form tab to enroll students.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Class Detail Modal */}
      {selectedClassDetail && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedClassDetail(null);
          }}
        >
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <span className="px-2.5 py-1 rounded-lg bg-red-50 text-red-800 text-[11px] font-extrabold">
                  {selectedClassDetail.wing} • {selectedClassDetail.code}
                </span>
                <h3 className="text-2xl font-black text-slate-900 mt-2">{selectedClassDetail.title}</h3>
                <p className="text-sm font-bold text-red-700">{selectedClassDetail.urduTitle}</p>
              </div>
              <button
                onClick={() => setSelectedClassDetail(null)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{selectedClassDetail.description}</p>

            {/* Key Info Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-slate-400 block">Monthly Fee</span>
                <span className="text-base font-black text-emerald-700">Rs. {selectedClassDetail.monthlyFeePkr.toLocaleString()}</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-slate-400 block">Admission Fee</span>
                <span className="text-base font-black text-slate-900">Rs. {selectedClassDetail.admissionFeePkr.toLocaleString()}</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-slate-400 block">Annual Books/Lab</span>
                <span className="text-base font-black text-slate-900">Rs. {selectedClassDetail.annualExamLabFeePkr.toLocaleString()}</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-slate-400 block">School Timings</span>
                <span className="font-bold text-slate-800">{selectedClassDetail.timings}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-amber-50/70 p-4 rounded-2xl border border-amber-200">
              <div>
                <span className="font-bold text-amber-900 block">Class In-Charge / Lead Faculty</span>
                <span className="text-slate-800">{selectedClassDetail.classTeacher}</span>
              </div>
              <div>
                <span className="font-bold text-amber-900 block">Examination & Assessment</span>
                <span className="text-slate-800">{selectedClassDetail.examPattern}</span>
              </div>
            </div>

            {/* Complete Subject Matrix */}
            <div>
              <h4 className="text-sm font-extrabold text-slate-900 mb-3">
                Complete Subject Curriculum ({selectedClassDetail.subjects.length} Subjects)
              </h4>
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700">
                    <tr>
                      <th className="px-4 py-2.5">Code</th>
                      <th className="px-4 py-2.5">Subject Name</th>
                      <th className="px-4 py-2.5">Periods/Wk</th>
                      <th className="px-4 py-2.5">Syllabus Focus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedClassDetail.subjects.map((sub) => (
                      <tr key={sub.code}>
                        <td className="px-4 py-2.5 font-mono font-bold text-red-700">{sub.code}</td>
                        <td className="px-4 py-2.5 font-bold text-slate-900">{sub.name}</td>
                        <td className="px-4 py-2.5 font-semibold text-slate-700">{sub.weeklyPeriods}</td>
                        <td className="px-4 py-2.5 text-slate-600">{sub.focus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedClassDetail(null)}
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => startEnrollmentForClass(selectedClassDetail.id)}
                className="px-6 py-2.5 rounded-xl bg-[#8B0000] hover:bg-red-800 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-md"
              >
                <UserPlus className="w-4 h-4" />
                <span>Apply / Enroll in {selectedClassDetail.title}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
