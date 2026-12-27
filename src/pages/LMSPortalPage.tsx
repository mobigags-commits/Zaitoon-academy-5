import React, { useState, useEffect } from 'react';
import { PageId, SubjectEnrollmentRecord, CustomStudyPlanRecord } from '../types';
import { WORLD_SUBJECTS_SEED } from '../data/worldSubjectsData';
import { apiClient } from '../utils/apiClient';
import { openCustomPlanBuilder } from '../utils/customPlanDraft';
import {
  LayoutDashboard,
  BookOpen,
  Calendar,
  Award,
  Clock,
  Play,
  FileCheck,
  CheckCircle2,
  TrendingUp,
  User,
  Bell,
  Download,
  AlertCircle,
  PlusCircle,
  X,
  Sliders
} from 'lucide-react';

interface LMSPortalPageProps {
  onNavigate: (page: PageId) => void;
}

export const LMSPortalPage: React.FC<LMSPortalPageProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'courses' | 'lectures' | 'gpa' | 'assignments'>('courses');
  const [isPlayingLecture, setIsPlayingLecture] = useState(false);
  const [activeLectureTitle, setActiveLectureTitle] = useState('Neural Networks & Transformer Architectures (Lecture 14)');
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const [assignments, setAssignments] = useState([
    { id: 'asg-1', title: 'Assignment 3: Fine-tuning LLaMA Model with LoRA', course: 'CS-401', deadline: 'Due in 3 Days (August 17, 2026)', status: 'Pending Upload', maxMarks: 50, feedback: '' },
    { id: 'asg-2', title: 'Lab Project: Penetration Testing of E-Commerce Web API', course: 'CYB-405', deadline: 'Submitted on August 10', status: 'Graded (48/50)', maxMarks: 50, feedback: 'Thorough OWASP API Top-10 coverage and clean remediation checklist. Deduction of 2 points for missing rate-limit header proof.' },
    { id: 'asg-3', title: 'Case Study: Kubernetes Cluster Deployment on AWS EKS', course: 'SE-302', deadline: 'Submitted on August 05', status: 'Graded (49/50)', maxMarks: 50, feedback: 'Excellent Helm chart architecture, HPA autoscaling rules, and zero-downtime rolling update manifest.' }
  ]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string | null>(null);
  const [solutionNotes, setSolutionNotes] = useState('');
  const [solutionFileName, setSolutionFileName] = useState('');

  // Student Custom Subject Choice Plan (Backend Synced)
  const [rollLookup, setRollLookup] = useState('ZRA-SUBJ-2026-101');
  const [studentPlan, setStudentPlan] = useState<SubjectEnrollmentRecord | null>(null);
  const [chosenIds, setChosenIds] = useState<string[]>([]);
  const [customChoices, setCustomChoices] = useState<string[]>([]);
  const [customInput, setCustomInput] = useState('');
  const [isSavingSubjects, setIsSavingSubjects] = useState(false);
  const [lmsSubjectNotice, setLmsSubjectNotice] = useState<string | null>(null);

  const loadStudentSubjectPlan = async (query: string) => {
    try {
      const list = await apiClient.getSubjectEnrollments({ q: query });
      const found = list.find((e) => e.rollNumber.toLowerCase() === query.toLowerCase()) || list[0];
      if (found) {
        setStudentPlan(found);
        setChosenIds(found.subjectIds || []);
        setCustomChoices(found.customSubjects || []);
      }
    } catch {
      // ignore offline
    }
  };

  // Unified Student Custom Academic Plan (Degrees, Diplomas, Courses & Subjects)
  const [fullPlanRollLookup, setFullPlanRollLookup] = useState('ZRA-PLAN-2026-101');
  const [fullCustomPlan, setFullCustomPlan] = useState<CustomStudyPlanRecord | null>(null);
  const [quickCustomValue, setQuickCustomValue] = useState('');
  const [quickCustomKind, setQuickCustomKind] = useState<'customDegrees' | 'customDiplomas' | 'customCourses' | 'customSubjects'>('customCourses');
  const [isSavingFullPlan, setIsSavingFullPlan] = useState(false);
  const [fullPlanNotice, setFullPlanNotice] = useState<string | null>(null);

  const loadFullCustomPlan = async (query: string) => {
    try {
      const list = await apiClient.getCustomPlans({ q: query });
      const found = list.find((p) => p.rollNumber.toLowerCase() === query.toLowerCase()) || list[0];
      if (found) setFullCustomPlan(found);
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    loadStudentSubjectPlan('ZRA-SUBJ-2026-101');
    loadFullCustomPlan('ZRA-PLAN-2026-101');
  }, []);

  const handleQuickAddCustomItemToPlan = async () => {
    const clean = quickCustomValue.trim();
    if (!fullCustomPlan || !clean || isSavingFullPlan) return;
    setIsSavingFullPlan(true);
    setFullPlanNotice(null);
    try {
      const existingList = fullCustomPlan[quickCustomKind] || [];
      if (existingList.includes(clean)) {
        setFullPlanNotice('Already included in your custom plan.');
        setIsSavingFullPlan(false);
        return;
      }
      const updated = await apiClient.updateCustomPlan(fullCustomPlan.planId, {
        [quickCustomKind]: [...existingList, clean]
      });
      setFullCustomPlan(updated);
      setQuickCustomValue('');
      setFullPlanNotice(`Added "${clean}" permanently! Plan now has ${updated.totalItemsCount} items (Fee: Rs. ${updated.totalFeePkr.toLocaleString()}).`);
      setTimeout(() => setFullPlanNotice(null), 4000);
    } catch {
      setFullPlanNotice('Could not update your full custom plan right now.');
    } finally {
      setIsSavingFullPlan(false);
    }
  };

  const handleSaveLmsSubjects = async () => {
    if (!studentPlan || isSavingSubjects) return;
    if (chosenIds.length === 0 && customChoices.length === 0) {
      setLmsSubjectNotice('Please select or type at least one subject.');
      return;
    }
    setIsSavingSubjects(true);
    try {
      const updated = await apiClient.updateSubjectEnrollment(studentPlan.enrollmentId, {
        subjectIds: chosenIds,
        customSubjects: customChoices
      });
      setStudentPlan(updated);
      setLmsSubjectNotice(`Updated! ${updated.subjectTitles.length} chosen subject(s) saved permanently to backend.`);
      setTimeout(() => setLmsSubjectNotice(null), 4000);
    } catch {
      setLmsSubjectNotice('Could not update subject choices right now.');
    } finally {
      setIsSavingSubjects(false);
    }
  };

  const handleDownloadLectureSlides = () => {
    const safeTitle = activeLectureTitle.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${activeLectureTitle}</title><style>body{font-family:system-ui,sans-serif;max-width:800px;margin:40px auto;padding:24px;color:#0f172a;line-height:1.6}h1{color:#8B0000}</style></head><body><h1>ZRA Lecture Notes: ${activeLectureTitle}</h1><p><strong>Instructor:</strong> Faculty of Computing & AI | Zaitoon Roots Academy</p><hr/><h2>Key Modules Covered</h2><ul><li>Scaled Dot-Product Attention & Multi-Head Projection</li><li>Positional Encodings & Layer Normalization</li><li>Fine-Tuning & Parameter-Efficient Adaptation (LoRA/QLoRA)</li><li>Practical GPU Inference Optimization</li></ul></body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ZRA_Slides_${safeTitle}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setDownloadNotice('Lecture notes downloaded!');
    apiClient.createLmsRecord({
      studentRoll: studentPlan?.rollNumber || 'GUEST',
      studentName: studentPlan?.studentName || 'LMS Student',
      courseTitle: 'Active LMS Course',
      itemType: 'lecture_download',
      title: `Lecture Slides: ${activeLectureTitle}`,
      status: 'Completed'
    }).catch(() => {});
    setTimeout(() => setDownloadNotice(null), 3000);
  };

  const handleDownloadNotebook = () => {
    const notebook = {
      cells: [
        { cell_type: 'markdown', metadata: {}, source: [`# ${activeLectureTitle}\n`, 'Zaitoon Roots Academy — Interactive AI Lab Notebook'] },
        { cell_type: 'code', execution_count: null, metadata: {}, outputs: [], source: ['import math\n', 'print("ZRA Deep Learning Lab Environment Ready")'] }
      ],
      metadata: { kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' } },
      nbformat: 4,
      nbformat_minor: 5
    };
    const blob = new Blob([JSON.stringify(notebook, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ZRA_Lecture_Lab_Notebook.ipynb';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setDownloadNotice('Jupyter Notebook (.ipynb) downloaded!');
    apiClient.createLmsRecord({
      studentRoll: studentPlan?.rollNumber || 'GUEST',
      studentName: studentPlan?.studentName || 'LMS Student',
      courseTitle: 'Active LMS Course',
      itemType: 'notebook_download',
      title: `Jupyter Notebook: ${activeLectureTitle}`,
      status: 'Completed'
    }).catch(() => {});
    setTimeout(() => setDownloadNotice(null), 3000);
  };

  const selectedAssignment = assignments.find((a) => a.id === selectedAssignmentId) || null;

  // GPA Calculator State
  const [gpaCourses, setGpaCourses] = useState([
    { name: 'CS-401: Deep Learning & AI', gradePoint: 4.0, credits: 4 },
    { name: 'SE-302: Cloud Native Microservices', gradePoint: 3.7, credits: 3 },
    { name: 'MATH-201: Multivariable Calculus', gradePoint: 3.3, credits: 3 },
    { name: 'CYB-405: Cryptography & Defense', gradePoint: 4.0, credits: 3 }
  ]);

  const totalCredits = gpaCourses.reduce((acc, c) => acc + c.credits, 0);
  const calculatedGPA = (
    gpaCourses.reduce((acc, c) => acc + c.gradePoint * c.credits, 0) / (totalCredits || 1)
  ).toFixed(2);

  return (
    <div className="bg-slate-50 min-h-screen py-10 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* LMS Header Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-8 shadow-xl mb-8 border border-slate-700">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-500 flex items-center justify-center text-white text-2xl font-black shadow-lg">
                ZRA
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                    Live Demo Portal
                  </span>
                  <span className="text-xs text-slate-400">Page 5: Student Academic LMS</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
                  ZRA Student Academic Portal & LMS
                </h1>
                <p className="text-xs sm:text-sm text-slate-300">
                  Welcome, <strong>Hamza Bilal</strong> (Roll No: ZRA-BSCS-2023-042) • BS Artificial Intelligence (Semester 6)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white/10 p-3 rounded-2xl border border-white/15 backdrop-blur-md">
              <div className="text-right">
                <span className="text-[10px] text-slate-300 uppercase block font-bold">Current CGPA</span>
                <span className="text-xl font-black text-amber-300">3.88 / 4.00</span>
              </div>
              <div className="h-8 w-px bg-white/20"></div>
              <div className="text-right">
                <span className="text-[10px] text-slate-300 uppercase block font-bold">Attendance</span>
                <span className="text-xl font-black text-emerald-400">94.2%</span>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="mt-8 pt-6 border-t border-slate-700/80 flex flex-wrap gap-2">
            {[
              { id: 'courses', label: 'Enrolled Courses (5)', icon: BookOpen },
              { id: 'lectures', label: 'Recorded Lectures & Player', icon: Play },
              { id: 'assignments', label: 'Assignments & Quizzes', icon: FileCheck },
              { id: 'gpa', label: 'Interactive GPA Calculator', icon: TrendingUp }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-amber-400 text-slate-950 shadow-md'
                      : 'bg-white/10 hover:bg-white/20 text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: Enrolled Courses + Student Custom Academic Choices */}
        {activeTab === 'courses' && (
          <div className="space-y-8">
            {/* Full Custom Degrees, Diplomas, Courses & Subjects Panel */}
            <div className="bg-gradient-to-br from-slate-900 to-[#4a030c] text-white rounded-3xl p-6 sm:p-8 border border-red-800 shadow-lg space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/15 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Apni Marzi Ka Mukammal Plan • Degrees, Diplomas, Courses &amp; Subjects
                  </span>
                  <h3 className="text-xl font-black text-white mt-0.5">
                    Manage Your Custom Degrees, Diplomas, Courses &amp; Subjects
                  </h3>
                  <p className="text-xs text-rose-200">
                    اپنی مرضی کی ڈگری، ڈپلومہ، شارٹ کورس یا مضمون براہ راست اپنے اکاؤنٹ میں شامل یا تبدیل کریں۔
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={fullPlanRollLookup}
                    onChange={(e) => setFullPlanRollLookup(e.target.value)}
                    placeholder="Roll No (ZRA-PLAN-2026-101)"
                    className="px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-white placeholder-rose-200/70 text-xs w-44"
                  />
                  <button
                    type="button"
                    onClick={() => loadFullCustomPlan(fullPlanRollLookup)}
                    className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer"
                  >
                    Load Plan
                  </button>
                  <button
                    type="button"
                    onClick={() => openCustomPlanBuilder('modify', 'degrees')}
                    className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer"
                  >
                    Open Full Editor
                  </button>
                </div>
              </div>

              {fullPlanNotice && (
                <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold">
                  {fullPlanNotice}
                </div>
              )}

              {fullCustomPlan && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-2xl bg-black/30 border border-white/10">
                      <span className="text-[10px] uppercase font-bold text-amber-300 block mb-1">
                        Degrees ({fullCustomPlan.degreeTitles.length})
                      </span>
                      <p className="text-slate-100 leading-relaxed">
                        {fullCustomPlan.degreeTitles.join(', ') || 'None selected'}
                      </p>
                    </div>
                    <div className="p-3 rounded-2xl bg-black/30 border border-white/10">
                      <span className="text-[10px] uppercase font-bold text-amber-300 block mb-1">
                        Diplomas ({fullCustomPlan.diplomaTitles.length})
                      </span>
                      <p className="text-slate-100 leading-relaxed">
                        {fullCustomPlan.diplomaTitles.join(', ') || 'None selected'}
                      </p>
                    </div>
                    <div className="p-3 rounded-2xl bg-black/30 border border-white/10">
                      <span className="text-[10px] uppercase font-bold text-amber-300 block mb-1">
                        Courses ({fullCustomPlan.courseTitles.length})
                      </span>
                      <p className="text-slate-100 leading-relaxed">
                        {fullCustomPlan.courseTitles.join(', ') || 'None selected'}
                      </p>
                    </div>
                    <div className="p-3 rounded-2xl bg-black/30 border border-white/10">
                      <span className="text-[10px] uppercase font-bold text-amber-300 block mb-1">
                        Subjects ({fullCustomPlan.subjectTitles.length})
                      </span>
                      <p className="text-slate-100 leading-relaxed">
                        {fullCustomPlan.subjectTitles.join(', ') || 'None selected'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      value={quickCustomKind}
                      onChange={(e) => setQuickCustomKind(e.target.value as any)}
                      className="px-3 py-2.5 rounded-xl bg-slate-900 border border-white/25 text-white text-xs font-bold"
                    >
                      <option value="customDegrees">Add Custom Degree</option>
                      <option value="customDiplomas">Add Custom Diploma</option>
                      <option value="customCourses">Add Custom Short Course</option>
                      <option value="customSubjects">Add Custom Subject</option>
                    </select>
                    <input
                      type="text"
                      value={quickCustomValue}
                      onChange={(e) => setQuickCustomValue(e.target.value)}
                      placeholder="Type any degree, diploma, course, or subject to add..."
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/25 text-white placeholder-rose-200/70 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleQuickAddCustomItemToPlan}
                      disabled={isSavingFullPlan}
                      className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer"
                    >
                      {isSavingFullPlan ? 'Saving...' : '+ Add & Save to Backend'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-red-700">
                    Apni Marzi Ke Subjects (Backend Synchronized)
                  </span>
                  <h3 className="text-xl font-black text-slate-900 flex items-center gap-2 mt-0.5">
                    <Sliders className="w-5 h-5 text-red-700" />
                    <span>Choose & Manage Your Own Subjects</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    اپنی مرضی سے مضامین شامل یا تبدیل کریں — تمام تبدیلیاں براہ راست ڈیٹا بیس میں محفوظ ہوتی ہیں۔
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={rollLookup}
                    onChange={(e) => setRollLookup(e.target.value)}
                    placeholder="Roll No (ZRA-SUBJ-2026-101)"
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs w-48"
                  />
                  <button
                    type="button"
                    onClick={() => loadStudentSubjectPlan(rollLookup)}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
                  >
                    Load
                  </button>
                </div>
              </div>

              {lmsSubjectNotice && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                  {lmsSubjectNotice}
                </div>
              )}

              {studentPlan && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-xs">
                    <div>
                      <span className="font-mono font-bold text-red-700">{studentPlan.rollNumber}</span> •{' '}
                      <strong>{studentPlan.studentName}</strong>
                    </div>
                    <div className="font-bold text-slate-700">
                      Active Subjects: {chosenIds.length + customChoices.length} • Fee: Rs. {studentPlan.totalFeePkr.toLocaleString()}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      placeholder="Type any custom subject you want to keep (e.g. Arabic Grammar, Robotics, Urdu)..."
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const clean = customInput.trim();
                        if (clean && !customChoices.includes(clean)) {
                          setCustomChoices((prev) => [...prev, clean]);
                        }
                        setCustomInput('');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Add My Subject</span>
                    </button>
                  </div>

                  {customChoices.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {customChoices.map((cs) => (
                        <span
                          key={cs}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-bold"
                        >
                          <span>{cs}</span>
                          <button
                            type="button"
                            onClick={() => setCustomChoices((prev) => prev.filter((x) => x !== cs))}
                            className="cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
                    {WORLD_SUBJECTS_SEED.map((sub) => {
                      const active = chosenIds.includes(sub.id);
                      return (
                        <label
                          key={sub.id}
                          className={`flex items-start gap-2 p-2.5 rounded-xl border text-xs cursor-pointer ${
                            active ? 'bg-red-50 border-red-400' : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={active}
                            onChange={() =>
                              setChosenIds((prev) =>
                                prev.includes(sub.id) ? prev.filter((id) => id !== sub.id) : [...prev, sub.id]
                              )
                            }
                            className="mt-0.5 accent-red-700"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate">{sub.title.split('(')[0].trim()}</p>
                            <p className="text-[10px] text-slate-500">Rs. {sub.feePkr.toLocaleString()}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('subjects')}
                      className="text-xs font-bold text-red-700 hover:underline cursor-pointer"
                    >
                      Open Full World Subjects Portal &rarr;
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveLmsSubjects}
                      disabled={isSavingSubjects}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                    >
                      {isSavingSubjects ? 'Saving to Backend...' : 'Save My Subject Choices to Backend'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                code: 'CS-401',
                title: 'Deep Learning & Neural Architectures',
                instructor: 'Prof. Dr. Tariq Mahmood Zaitoon',
                credits: 4,
                progress: 78,
                nextClass: 'Monday 09:00 AM • STEM Lab 3'
              },
              {
                code: 'CYB-405',
                title: 'Digital Forensics & Incident Response',
                instructor: 'Dr. Mariam Farooq Qureshi',
                credits: 3,
                progress: 85,
                nextClass: 'Tuesday 11:30 AM • Cyber War Room'
              },
              {
                code: 'SE-302',
                title: 'Cloud Native Microservices & Docker',
                instructor: 'Engr. Haris Arshad',
                credits: 3,
                progress: 62,
                nextClass: 'Wednesday 02:00 PM • Compute Hall 1'
              },
              {
                code: 'AI-420',
                title: 'Autonomous Robotics & ROS Systems',
                instructor: 'Prof. Engr. Salman Rafiq Khan',
                credits: 4,
                progress: 90,
                nextClass: 'Thursday 10:00 AM • Robotics Arena'
              },
              {
                code: 'ENG-301',
                title: 'Technical Writing & Research Proposals',
                instructor: 'Dr. Farhana Yasmin Malik',
                credits: 2,
                progress: 70,
                nextClass: 'Friday 09:30 AM • Aud-B'
              }
            ].map((course, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-md bg-red-50 text-red-700 font-bold text-xs">
                    {course.code}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">{course.credits} Credits</span>
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 text-base">{course.title}</h4>
                  <p className="text-xs text-slate-500 mt-1">Instructor: {course.instructor}</p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-slate-600">
                    <span>Syllabus Covered</span>
                    <span className="text-red-700">{course.progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-red-600 rounded-full" style={{ width: `${course.progress}%` }}></div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 truncate max-w-[180px]">{course.nextClass}</span>
                  <button
                    onClick={() => {
                      setActiveLectureTitle(course.title);
                      setActiveTab('lectures');
                    }}
                    className="text-red-700 font-bold hover:underline cursor-pointer"
                  >
                    View Lectures
                  </button>
                </div>
              </div>
            ))}
            </div>
          </div>
        )}

        {/* Tab 2: Lecture Player Simulator */}
        {activeTab === 'lectures' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold text-red-700 uppercase">Live & Recorded Lecture Theater</span>
                <h3 className="text-xl font-bold text-slate-900 mt-0.5">{activeLectureTitle}</h3>
              </div>
              <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-lg border border-emerald-200 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span>HD 1080p Stream Online</span>
              </span>
            </div>

            {/* Video Player Canvas */}
            <div className="aspect-video w-full bg-slate-950 rounded-2xl overflow-hidden relative flex items-center justify-center text-white border border-slate-800 shadow-2xl">
              {isPlayingLecture ? (
                <div className="p-8 text-center space-y-4 max-w-lg">
                  <div className="w-16 h-16 rounded-full bg-red-600/20 border-2 border-red-500 text-red-500 flex items-center justify-center mx-auto animate-pulse">
                    <Play className="w-8 h-8" />
                  </div>
                  <h4 className="text-lg font-bold">Lecture Streaming Active</h4>
                  <p className="text-xs text-slate-400">
                    &ldquo;Attention Mechanisms in Vision Transformers &amp; Generative Multi-Modal Models&rdquo;
                  </p>
                  <button
                    onClick={() => setIsPlayingLecture(false)}
                    className="px-6 py-2.5 bg-red-700 hover:bg-red-800 text-white font-bold text-xs rounded-xl cursor-pointer"
                  >
                    Pause Lecture
                  </button>
                </div>
              ) : (
                <div className="text-center space-y-4">
                  <button
                    onClick={() => setIsPlayingLecture(true)}
                    className="w-20 h-20 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center mx-auto shadow-2xl transition-transform hover:scale-110 cursor-pointer"
                  >
                    <Play className="w-8 h-8 ml-1" />
                  </button>
                  <p className="text-sm font-semibold text-slate-300">Click to Play Interactive Class Recording (52 mins)</p>
                </div>
              )}
            </div>

            {/* Lecture Downloads & Notes */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleDownloadLectureSlides}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Lecture Notes</span>
                </button>
                <button
                  onClick={handleDownloadNotebook}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Python Jupyter Notebook (.ipynb)</span>
                </button>
                {downloadNotice && (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                    {downloadNotice}
                  </span>
                )}
              </div>

              <button
                onClick={() => onNavigate('library')}
                className="text-xs font-bold text-red-700 hover:underline cursor-pointer"
              >
                Access Digital E-Library Book Bank →
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: Assignments & Quizzes */}
        {activeTab === 'assignments' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <h3 className="text-xl font-bold text-slate-900">Current Semester Assignments &amp; Submissions</h3>
            <div className="divide-y divide-slate-100">
              {assignments.map((item) => (
                <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 mr-2">
                      {item.course}
                    </span>
                    <span className="font-bold text-slate-900 text-sm">{item.title}</span>
                    <p className="text-xs text-slate-500 mt-1">{item.deadline}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                      item.status.includes('Graded') || item.status === 'Submitted'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {item.status}
                    </span>
                    <button
                      onClick={() => {
                        setSelectedAssignmentId(item.id);
                        setSolutionNotes('');
                        setSolutionFileName('');
                      }}
                      className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-red-700 text-white font-bold text-xs transition-colors cursor-pointer"
                    >
                      {item.status.includes('Graded') ? 'View Feedback' : item.status === 'Submitted' ? 'View Submission' : 'Submit Solution'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {selectedAssignment && (
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold text-red-700 uppercase">{selectedAssignment.course}</span>
                    <h4 className="text-base font-bold text-slate-900">{selectedAssignment.title}</h4>
                  </div>
                  <button
                    onClick={() => setSelectedAssignmentId(null)}
                    className="text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                {selectedAssignment.status.includes('Graded') ? (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                    <div className="font-bold">Instructor Evaluation ({selectedAssignment.status})</div>
                    <p>{selectedAssignment.feedback}</p>
                  </div>
                ) : selectedAssignment.status === 'Submitted' ? (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                    <strong>Submission Recorded:</strong> {selectedAssignment.feedback || 'Your solution has been queued for grading.'}
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setAssignments((prev) =>
                        prev.map((a) =>
                          a.id === selectedAssignment.id
                            ? {
                                ...a,
                                status: 'Submitted',
                                deadline: `Submitted just now`,
                                feedback: solutionFileName
                                  ? `File "${solutionFileName}" uploaded.`
                                  : solutionNotes || 'Online text solution submitted.'
                              }
                            : a
                        )
                      );
                    }}
                    className="space-y-3"
                  >
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Attach Solution File (PDF / ZIP / IPYNB)</label>
                      <input
                        type="file"
                        onChange={(e) => setSolutionFileName(e.target.files?.[0]?.name || '')}
                        className="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-900 file:text-white file:font-bold file:text-xs cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Submission Notes / Git Repository Link</label>
                      <textarea
                        rows={2}
                        value={solutionNotes}
                        onChange={(e) => setSolutionNotes(e.target.value)}
                        placeholder="Paste solution link or notes for instructor..."
                        className="w-full p-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-red-600"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-xs cursor-pointer"
                    >
                      Confirm Upload &amp; Submit
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: GPA Calculator */}
        {activeTab === 'gpa' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Interactive Semester GPA & CGPA Calculator</h3>
                <p className="text-xs text-slate-500 mt-0.5">Adjust course grade points to simulate your predicted semester CGPA</p>
              </div>
              <div className="bg-red-50 p-3 rounded-2xl border border-red-200 text-center">
                <span className="text-[10px] font-bold text-red-600 uppercase block">Calculated Semester GPA</span>
                <span className="text-2xl font-black text-red-700">{calculatedGPA} / 4.00</span>
              </div>
            </div>

            <div className="space-y-3">
              {gpaCourses.map((c, i) => (
                <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-900 text-sm">{c.name}</h4>
                    <p className="text-xs text-slate-500">{c.credits} Credit Hours</p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-600">Grade:</span>
                      <select
                        value={c.gradePoint}
                        onChange={(e) => {
                          const updated = [...gpaCourses];
                          updated[i].gradePoint = parseFloat(e.target.value);
                          setGpaCourses(updated);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs font-bold focus:outline-none focus:border-red-600"
                      >
                        <option value={4.0}>A+ / A (4.00)</option>
                        <option value={3.7}>A- (3.70)</option>
                        <option value={3.3}>B+ (3.30)</option>
                        <option value={3.0}>B (3.00)</option>
                        <option value={2.7}>B- (2.70)</option>
                        <option value={2.0}>C (2.00)</option>
                      </select>
                    </div>
                    <span className="text-xs font-black text-slate-800 w-12 text-right">
                      {(c.gradePoint * c.credits).toFixed(1)} Pts
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
