import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Sparkles,
  GraduationCap,
  Award,
  Zap,
  BookOpen,
  PlusCircle,
  CheckCircle2,
  Loader2,
  Search,
  Sliders,
  Trash2
} from 'lucide-react';
import { ALL_DEGREES } from '../data/degreesData';
import { ALL_DIPLOMAS } from '../data/diplomasData';
import { WORLD_SUBJECTS_SEED } from '../data/worldSubjectsData';
import { CustomStudyPlanRecord } from '../types';
import { apiClient } from '../utils/apiClient';
import { useCustomPlanDraft, CustomPlanDraft } from '../utils/customPlanDraft';

interface CustomAcademicPlanModalProps {
  isOpen: boolean;
  initialMode?: 'build' | 'modify';
  initialCategory?: 'degrees' | 'diplomas' | 'courses' | 'subjects';
  onClose: () => void;
}

type ItemBucket = 'degrees' | 'diplomas' | 'courses' | 'subjects';

function parseFee(feeStr: string | undefined, fallback: number): number {
  if (!feeStr) return fallback;
  const match = String(feeStr).match(/Rs\.\s*([\d,]+)/i);
  if (match && match[1]) {
    const num = parseInt(match[1].replace(/,/g, ''), 10);
    if (!Number.isNaN(num) && num > 0) return num;
  }
  return fallback;
}

export const CustomAcademicPlanModal: React.FC<CustomAcademicPlanModalProps> = ({
  isOpen,
  initialMode = 'build',
  initialCategory = 'degrees',
  onClose
}) => {
  const { draft, updateDraft, clearDraft } = useCustomPlanDraft();
  const [mode, setMode] = useState<'build' | 'modify'>(initialMode);
  const [activeBucket, setActiveBucket] = useState<ItemBucket>(initialCategory);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [customDraftText, setCustomDraftText] = useState('');

  // Student info for Build mode
  const [studentName, setStudentName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [campus, setCampus] = useState('Global Online Distance Campus');
  const [deliveryMode, setDeliveryMode] = useState<'100% Online Live Classes' | 'On-Campus Physical' | 'Hybrid Blended'>('100% Online Live Classes');
  const [preferredTiming, setPreferredTiming] = useState('Flexible Morning / Evening');
  const [studyGoal, setStudyGoal] = useState('My Custom Degrees, Diplomas, Courses & Subjects Plan');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [savedReceipt, setSavedReceipt] = useState<CustomStudyPlanRecord | null>(null);

  // Modify mode state
  const [lookupQuery, setLookupQuery] = useState('ZRA-PLAN-2026-101');
  const [loadedPlan, setLoadedPlan] = useState<CustomStudyPlanRecord | null>(null);
  const [editDraft, setEditDraft] = useState<CustomPlanDraft>({
    degreeIds: [],
    customDegrees: [],
    diplomaIds: [],
    customDiplomas: [],
    courseIds: [],
    customCourses: [],
    subjectIds: [],
    customSubjects: []
  });
  const [editTiming, setEditTiming] = useState('Flexible Morning / Evening');
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [modifyMessage, setModifyMessage] = useState<string | null>(null);
  const [modifyError, setModifyError] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, isOpen]);

  useEffect(() => {
    if (initialCategory) setActiveBucket(initialCategory);
  }, [initialCategory, isOpen]);

  useEffect(() => {
    setCatalogSearch('');
    setCustomDraftText('');
  }, [activeBucket, mode]);

  const shortCoursesCatalog = useMemo(
    () =>
      ALL_DIPLOMAS.filter(
        (d) =>
          d.duration.toLowerCase().includes('3 month') ||
          d.duration.toLowerCase().includes('6 month') ||
          d.level.toLowerCase().includes('certificate') ||
          d.level.toLowerCase().includes('fast-track')
      ),
    []
  );

  const diplomasCatalog = useMemo(() => ALL_DIPLOMAS, []);

  const currentWorkingDraft = mode === 'build' ? draft : editDraft;
  const setWorkingDraft = (updater: (prev: CustomPlanDraft) => CustomPlanDraft) => {
    if (mode === 'build') {
      updateDraft(updater(draft));
    } else {
      setEditDraft((prev) => updater(prev));
    }
  };

  const estimatedTotalFee = useMemo(() => {
    const d = currentWorkingDraft;
    const degFee =
      ALL_DEGREES.filter((x) => d.degreeIds.includes(x.id)).reduce((s, x) => s + parseFee(x.semesterFee, 90000), 0) +
      d.customDegrees.length * 85000;
    const dipFee =
      ALL_DIPLOMAS.filter((x) => d.diplomaIds.includes(x.id)).reduce((s, x) => s + parseFee(x.totalFee, 55000), 0) +
      d.customDiplomas.length * 45000;
    const courseFee =
      ALL_DIPLOMAS.filter((x) => d.courseIds.includes(x.id)).reduce((s, x) => s + parseFee(x.totalFee, 24000), 0) +
      d.customCourses.length * 18000;
    const subjFee =
      WORLD_SUBJECTS_SEED.filter((x) => d.subjectIds.includes(x.id)).reduce((s, x) => s + x.feePkr, 0) +
      d.customSubjects.length * 8500;
    return degFee + dipFee + courseFee + subjFee;
  }, [currentWorkingDraft]);

  const totalItemsSelected = useMemo(() => {
    const d = currentWorkingDraft;
    return (
      d.degreeIds.length +
      d.customDegrees.length +
      d.diplomaIds.length +
      d.customDiplomas.length +
      d.courseIds.length +
      d.customCourses.length +
      d.subjectIds.length +
      d.customSubjects.length
    );
  }, [currentWorkingDraft]);

  const handleAddCustomTyped = () => {
    const clean = customDraftText.trim();
    if (!clean) return;
    const customField =
      activeBucket === 'degrees'
        ? 'customDegrees'
        : activeBucket === 'diplomas'
        ? 'customDiplomas'
        : activeBucket === 'courses'
        ? 'customCourses'
        : 'customSubjects';

    setWorkingDraft((prev) => {
      if (prev[customField].includes(clean)) return prev;
      return { ...prev, [customField]: [...prev[customField], clean] };
    });
    setCustomDraftText('');
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (totalItemsSelected === 0) {
      setFormError('Please select or type at least one Degree, Diploma, Course, or Subject.');
      return;
    }
    if (!studentName.trim() || !phone.trim()) {
      setFormError('Student Name and WhatsApp / Phone Number are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await apiClient.createCustomPlan({
        studentName: studentName.trim(),
        fatherName: fatherName.trim() || 'Guardian',
        phone: phone.trim(),
        email: email.trim(),
        ...draft,
        campus,
        deliveryMode,
        preferredTiming,
        studyGoal
      });
      setSavedReceipt(created);
      setLookupQuery(created.rollNumber);
      clearDraft();
    } catch (err: any) {
      setFormError(err.message || 'Could not save your custom plan to backend.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoadPlan = async () => {
    const q = lookupQuery.trim();
    if (!q) return;
    setIsLookingUp(true);
    setModifyError(null);
    setModifyMessage(null);
    try {
      const list = await apiClient.getCustomPlans({ q });
      const exact = list.find((p) => p.rollNumber.toLowerCase() === q.toLowerCase() || p.planId.toLowerCase() === q.toLowerCase());
      const found = exact || list[0];
      if (!found) {
        setLoadedPlan(null);
        setModifyError('No custom plan found with this Roll Number, Plan ID, or Phone.');
        return;
      }
      setLoadedPlan(found);
      setEditDraft({
        degreeIds: found.degreeIds || [],
        customDegrees: found.customDegrees || [],
        diplomaIds: found.diplomaIds || [],
        customDiplomas: found.customDiplomas || [],
        courseIds: found.courseIds || [],
        customCourses: found.customCourses || [],
        subjectIds: found.subjectIds || [],
        customSubjects: found.customSubjects || []
      });
      setEditTiming(found.preferredTiming || 'Flexible Morning / Evening');
    } catch (err: any) {
      setModifyError(err.message || 'Failed to load custom plan.');
    } finally {
      setIsLookingUp(false);
    }
  };

  useEffect(() => {
    if (isOpen && mode === 'modify' && !loadedPlan) {
      handleLoadPlan();
    }
  }, [isOpen, mode]);

  const handleSaveModifiedPlan = async () => {
    if (!loadedPlan) return;
    if (totalItemsSelected === 0) {
      setModifyError('Please keep at least one Degree, Diploma, Course, or Subject.');
      return;
    }
    setIsUpdating(true);
    setModifyError(null);
    setModifyMessage(null);
    try {
      const updated = await apiClient.updateCustomPlan(loadedPlan.planId, {
        ...editDraft,
        preferredTiming: editTiming
      });
      setLoadedPlan(updated);
      setModifyMessage(
        `Saved! Updated plan now has ${updated.totalItemsCount} items (Fee: Rs. ${updated.totalFeePkr.toLocaleString()}) in backend database.`
      );
    } catch (err: any) {
      setModifyError(err.message || 'Failed to update plan.');
    } finally {
      setIsUpdating(false);
    }
  };

  if (!isOpen) return null;

  const q = catalogSearch.trim().toLowerCase();
  const filteredDegrees = ALL_DEGREES.filter(
    (d) => !q || d.title.toLowerCase().includes(q) || d.faculty.toLowerCase().includes(q) || d.code.toLowerCase().includes(q)
  );
  const filteredDiplomas = diplomasCatalog.filter(
    (d) => !q || d.title.toLowerCase().includes(q) || d.category.toLowerCase().includes(q) || d.code.toLowerCase().includes(q)
  );
  const filteredCourses = shortCoursesCatalog.filter(
    (c) => !q || c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q) || c.duration.toLowerCase().includes(q)
  );
  const filteredSubjects = WORLD_SUBJECTS_SEED.filter(
    (s) => !q || s.title.toLowerCase().includes(q) || s.urduTitle.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
  );

  const customPlaceholder =
    activeBucket === 'degrees'
      ? 'Type any custom degree name (e.g. BS Robotics & Drone Engineering)...'
      : activeBucket === 'diplomas'
      ? 'Type any custom diploma name (e.g. Diploma in Solar Microgrids)...'
      : activeBucket === 'courses'
      ? 'Type any custom short course (e.g. 3-Month Video Editing & AI Reels)...'
      : 'Type any custom subject name (e.g. Urdu Literature, Tajweed, Astrophysics)...';

  const currentCustomArray =
    activeBucket === 'degrees'
      ? currentWorkingDraft.customDegrees
      : activeBucket === 'diplomas'
      ? currentWorkingDraft.customDiplomas
      : activeBucket === 'courses'
      ? currentWorkingDraft.customCourses
      : currentWorkingDraft.customSubjects;

  const removeCustomItem = (item: string) => {
    const field =
      activeBucket === 'degrees'
        ? 'customDegrees'
        : activeBucket === 'diplomas'
        ? 'customDiplomas'
        : activeBucket === 'courses'
        ? 'customCourses'
        : 'customSubjects';
    setWorkingDraft((prev) => ({
      ...prev,
      [field]: prev[field].filter((x) => x !== item)
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 flex flex-col">
        {/* Top Modal Header */}
        <div className="sticky top-0 z-20 bg-gradient-to-r from-[#8B0000] via-[#6e0410] to-slate-900 text-white px-6 py-5 rounded-t-3xl flex items-start justify-between gap-4 border-b border-red-900">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Apni Marzi Ka Mukammal Plan • Backend Database</span>
            </span>
            <h2 className="text-xl sm:text-2xl font-black mt-1.5">
              Choose Your Own Degrees, Diplomas, Courses & Subjects
            </h2>
            <p className="text-xs text-rose-200 mt-0.5">
              اپنی مرضی سے کوئی بھی ڈگری، ڈپلومہ، شارٹ کورس یا مضمون منتخب کریں یا نیا ٹائپ کر کے بیک اینڈ میں محفوظ کریں
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
            aria-label="Close Custom Plan Builder"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Mode Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode('build');
                  setSavedReceipt(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1.5 ${
                  mode === 'build'
                    ? 'bg-red-800 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <PlusCircle className="w-4 h-4" />
                <span>Build New Custom Plan</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('modify')}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1.5 ${
                  mode === 'modify'
                    ? 'bg-red-800 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Sliders className="w-4 h-4" />
                <span>Modify Saved Plan (Edit Roll No)</span>
              </button>
            </div>

            <div className="text-xs font-bold text-slate-700 bg-amber-50 border border-amber-200 px-3.5 py-2 rounded-xl">
              Selected: <span className="text-red-800 font-black">{totalItemsSelected} Items</span> • Est. Fee:{' '}
              <span className="text-red-800 font-black">Rs. {estimatedTotalFee.toLocaleString()}</span>
            </div>
          </div>

          {mode === 'modify' && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="Enter Roll No (e.g. ZRA-PLAN-2026-101) or Phone..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={handleLoadPlan}
                  disabled={isLookingUp}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
                >
                  {isLookingUp ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                  <span>Load My Saved Plan</span>
                </button>
              </div>
              {modifyError && <p className="text-xs font-bold text-rose-700">{modifyError}</p>}
              {modifyMessage && <p className="text-xs font-bold text-emerald-700">{modifyMessage}</p>}
              {loadedPlan && (
                <div className="text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span>
                    Loaded: <strong className="text-red-800 font-mono">{loadedPlan.rollNumber}</strong> •{' '}
                    <strong>{loadedPlan.studentName}</strong> ({loadedPlan.status})
                  </span>
                  <span className="text-slate-500">Last Updated: {loadedPlan.updatedDate}</span>
                </div>
              )}
            </div>
          )}

          {savedReceipt && mode === 'build' ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 space-y-4 text-slate-900">
              <div className="flex items-center gap-2 text-emerald-800 font-black text-lg">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                <span>Custom Academic Plan Permanently Saved to Backend!</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white border border-emerald-200">
                  <span className="text-slate-500 block">Roll Number</span>
                  <strong className="text-sm font-mono text-red-800">{savedReceipt.rollNumber}</strong>
                </div>
                <div className="p-3 rounded-xl bg-white border border-emerald-200">
                  <span className="text-slate-500 block">Challan Number</span>
                  <strong className="text-sm font-mono">{savedReceipt.challanNumber}</strong>
                </div>
                <div className="p-3 rounded-xl bg-white border border-emerald-200">
                  <span className="text-slate-500 block">Total Plan Fee</span>
                  <strong className="text-sm text-emerald-800">Rs. {savedReceipt.totalFeePkr.toLocaleString()}</strong>
                </div>
              </div>
              <div className="text-xs space-y-1.5 bg-white p-4 rounded-xl border border-emerald-200">
                {savedReceipt.degreeTitles.length > 0 && (
                  <p><strong>Degrees:</strong> {savedReceipt.degreeTitles.join(', ')}</p>
                )}
                {savedReceipt.diplomaTitles.length > 0 && (
                  <p><strong>Diplomas:</strong> {savedReceipt.diplomaTitles.join(', ')}</p>
                )}
                {savedReceipt.courseTitles.length > 0 && (
                  <p><strong>Courses:</strong> {savedReceipt.courseTitles.join(', ')}</p>
                )}
                {savedReceipt.subjectTitles.length > 0 && (
                  <p><strong>Subjects:</strong> {savedReceipt.subjectTitles.join(', ')}</p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('modify');
                    setLookupQuery(savedReceipt.rollNumber);
                    handleLoadPlan();
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  Edit This Plan Anytime
                </button>
                <button
                  type="button"
                  onClick={() => setSavedReceipt(null)}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Create Another Plan
                </button>
              </div>
            </div>
          ) : (
            (mode === 'build' || loadedPlan) && (
              <>
                {/* 4 Category Picker Tabs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    {
                      id: 'degrees' as ItemBucket,
                      label: 'Degrees',
                      icon: GraduationCap,
                      count: currentWorkingDraft.degreeIds.length + currentWorkingDraft.customDegrees.length
                    },
                    {
                      id: 'diplomas' as ItemBucket,
                      label: 'Diplomas',
                      icon: Award,
                      count: currentWorkingDraft.diplomaIds.length + currentWorkingDraft.customDiplomas.length
                    },
                    {
                      id: 'courses' as ItemBucket,
                      label: 'Short Courses',
                      icon: Zap,
                      count: currentWorkingDraft.courseIds.length + currentWorkingDraft.customCourses.length
                    },
                    {
                      id: 'subjects' as ItemBucket,
                      label: 'Subjects',
                      icon: BookOpen,
                      count: currentWorkingDraft.subjectIds.length + currentWorkingDraft.customSubjects.length
                    }
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = activeBucket === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveBucket(tab.id)}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                          active
                            ? 'bg-red-50 border-red-600 ring-2 ring-red-500/20 text-red-950'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <span className="flex items-center gap-2 text-xs font-extrabold">
                          <Icon className={`w-4 h-4 ${active ? 'text-red-700' : 'text-slate-500'}`} />
                          <span>{tab.label}</span>
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                            tab.count > 0 ? 'bg-red-700 text-white' : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {tab.count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Type-Your-Own Input + Catalog Search */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                    <div className="md:col-span-7 flex gap-2">
                      <input
                        type="text"
                        value={customDraftText}
                        onChange={(e) => setCustomDraftText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCustomTyped();
                          }
                        }}
                        placeholder={customPlaceholder}
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-amber-300 text-xs focus:outline-none focus:border-red-700"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomTyped}
                        className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer shrink-0"
                      >
                        + Add Own
                      </button>
                    </div>
                    <div className="md:col-span-5 relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        value={catalogSearch}
                        onChange={(e) => setCatalogSearch(e.target.value)}
                        placeholder={`Filter ${activeBucket} catalog...`}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs focus:outline-none focus:border-red-700"
                      />
                    </div>
                  </div>

                  {currentCustomArray.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {currentCustomArray.map((item) => (
                        <span
                          key={item}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-800 text-white text-xs font-bold"
                        >
                          <span>{item} (Custom)</span>
                          <button
                            type="button"
                            onClick={() => removeCustomItem(item)}
                            className="hover:text-amber-300 cursor-pointer"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Catalog Multi-Select Checklist */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
                    {activeBucket === 'degrees' &&
                      filteredDegrees.map((deg) => {
                        const checked = currentWorkingDraft.degreeIds.includes(deg.id);
                        return (
                          <label
                            key={deg.id}
                            className={`flex items-start gap-2 p-2.5 rounded-xl border text-xs cursor-pointer ${
                              checked ? 'bg-red-50 border-red-500 shadow-xs' : 'bg-white border-slate-200'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setWorkingDraft((prev) => ({
                                  ...prev,
                                  degreeIds: checked
                                    ? prev.degreeIds.filter((x) => x !== deg.id)
                                    : [...prev.degreeIds, deg.id]
                                }))
                              }
                              className="mt-0.5 accent-red-700"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">{deg.title}</p>
                              <p className="text-[10px] text-slate-500">{deg.level} • {deg.semesterFee}</p>
                            </div>
                          </label>
                        );
                      })}

                    {activeBucket === 'diplomas' &&
                      filteredDiplomas.map((dip) => {
                        const checked = currentWorkingDraft.diplomaIds.includes(dip.id);
                        return (
                          <label
                            key={dip.id}
                            className={`flex items-start gap-2 p-2.5 rounded-xl border text-xs cursor-pointer ${
                              checked ? 'bg-amber-50 border-amber-500 shadow-xs' : 'bg-white border-slate-200'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setWorkingDraft((prev) => ({
                                  ...prev,
                                  diplomaIds: checked
                                    ? prev.diplomaIds.filter((x) => x !== dip.id)
                                    : [...prev.diplomaIds, dip.id]
                                }))
                              }
                              className="mt-0.5 accent-amber-600"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">{dip.title}</p>
                              <p className="text-[10px] text-slate-500">{dip.duration} • {dip.totalFee}</p>
                            </div>
                          </label>
                        );
                      })}

                    {activeBucket === 'courses' &&
                      filteredCourses.map((course) => {
                        const checked = currentWorkingDraft.courseIds.includes(course.id);
                        return (
                          <label
                            key={course.id}
                            className={`flex items-start gap-2 p-2.5 rounded-xl border text-xs cursor-pointer ${
                              checked ? 'bg-emerald-50 border-emerald-500 shadow-xs' : 'bg-white border-slate-200'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setWorkingDraft((prev) => ({
                                  ...prev,
                                  courseIds: checked
                                    ? prev.courseIds.filter((x) => x !== course.id)
                                    : [...prev.courseIds, course.id]
                                }))
                              }
                              className="mt-0.5 accent-emerald-600"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">{course.title}</p>
                              <p className="text-[10px] text-slate-500">{course.duration} • {course.totalFee}</p>
                            </div>
                          </label>
                        );
                      })}

                    {activeBucket === 'subjects' &&
                      filteredSubjects.map((sub) => {
                        const checked = currentWorkingDraft.subjectIds.includes(sub.id);
                        return (
                          <label
                            key={sub.id}
                            className={`flex items-start gap-2 p-2.5 rounded-xl border text-xs cursor-pointer ${
                              checked ? 'bg-indigo-50 border-indigo-500 shadow-xs' : 'bg-white border-slate-200'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setWorkingDraft((prev) => ({
                                  ...prev,
                                  subjectIds: checked
                                    ? prev.subjectIds.filter((x) => x !== sub.id)
                                    : [...prev.subjectIds, sub.id]
                                }))
                              }
                              className="mt-0.5 accent-indigo-700"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">{sub.title.split('(')[0].trim()}</p>
                              <p className="text-[10px] text-slate-500">{sub.urduTitle} • Rs. {sub.feePkr.toLocaleString()}</p>
                            </div>
                          </label>
                        );
                      })}
                  </div>
                </div>

                {/* Footer / Submit */}
                {mode === 'build' ? (
                  <form onSubmit={handleCreateSubmit} className="space-y-4 border-t border-slate-200 pt-4">
                    {formError && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                        {formError}
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <input
                        type="text"
                        required
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="Student Full Name *"
                        className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs"
                      />
                      <input
                        type="text"
                        value={fatherName}
                        onChange={(e) => setFatherName(e.target.value)}
                        placeholder="Father / Guardian Name"
                        className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs"
                      />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="WhatsApp / Phone *"
                        className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs"
                      />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email Address"
                        className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <select
                        value={deliveryMode}
                        onChange={(e) => setDeliveryMode(e.target.value as any)}
                        className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-semibold"
                      >
                        <option value="100% Online Live Classes">100% Online Live Classes</option>
                        <option value="On-Campus Physical">On-Campus Physical</option>
                        <option value="Hybrid Blended">Hybrid Blended</option>
                      </select>
                      <select
                        value={campus}
                        onChange={(e) => setCampus(e.target.value)}
                        className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-semibold"
                      >
                        <option value="Global Online Distance Campus">Global Online Distance Campus</option>
                        <option value="Islamabad Central Flagship Campus">Islamabad Central Flagship Campus</option>
                        <option value="Lahore Executive Campus">Lahore Executive Campus</option>
                        <option value="Karachi Waterfront Campus">Karachi Waterfront Campus</option>
                      </select>
                      <input
                        type="text"
                        value={preferredTiming}
                        onChange={(e) => setPreferredTiming(e.target.value)}
                        placeholder="Preferred Class Timing"
                        className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={clearDraft}
                        className="px-3.5 py-2 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear Selection</span>
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#8B0000] to-red-700 hover:from-red-800 hover:to-red-700 text-white font-black text-xs shadow-lg cursor-pointer flex items-center gap-2"
                      >
                        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                        <span>Save My Custom Plan to Backend ({totalItemsSelected} Items)</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                    <input
                      type="text"
                      value={editTiming}
                      onChange={(e) => setEditTiming(e.target.value)}
                      placeholder="Update Preferred Timing"
                      className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs w-64"
                    />
                    <button
                      type="button"
                      onClick={handleSaveModifiedPlan}
                      disabled={isUpdating}
                      className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-lg cursor-pointer flex items-center gap-2"
                    >
                      {isUpdating && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>Save Updated Choices to Backend</span>
                    </button>
                  </div>
                )}
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
};
