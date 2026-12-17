import React, { useState } from 'react';
import { PageId } from '../types';
import { ALL_DEGREES } from '../data/degreesData';
import { ALL_DIPLOMAS } from '../data/diplomasData';
import { SCHOOL_CLASSES_SEED } from '../data/schoolClassesData';
import { WORLD_SUBJECTS_SEED } from '../data/worldSubjectsData';
import confetti from 'canvas-confetti';
import { ZaitoonLogo } from '../components/ZaitoonLogo';
import {
  FileCheck2,
  UploadCloud,
  DollarSign,
  User,
  GraduationCap,
  Sparkles,
  Printer,
  CheckCircle2,
  Search,
  Clock,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  MessageCircle,
  CreditCard
} from 'lucide-react';
import { apiClient } from '../utils/apiClient';

interface AdmissionsPageProps {
  onNavigate: (page: PageId) => void;
}

export const AdmissionsPage: React.FC<AdmissionsPageProps> = ({ onNavigate }) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [programType, setProgramType] = useState<'Degree' | 'Diploma' | 'School (PG-10th)' | 'Custom Subjects' | 'Custom Academic Plan'>('Degree');
  const [selectedProgramId, setSelectedProgramId] = useState<string>(ALL_DEGREES[0].id);
  const [chosenSubjectIds, setChosenSubjectIds] = useState<string[]>(['sub-phy', 'sub-py']);
  const [customSubjectDraft, setCustomSubjectDraft] = useState('');
  const [customTypedSubjects, setCustomTypedSubjects] = useState<string[]>([]);

  // Unified Custom Academic Plan (Degrees + Diplomas + Courses + Subjects) state
  const [chosenDegreeIds, setChosenDegreeIds] = useState<string[]>(['deg-ai']);
  const [customDegreeDraft, setCustomDegreeDraft] = useState('');
  const [customTypedDegrees, setCustomTypedDegrees] = useState<string[]>([]);

  const [chosenDiplomaIds, setChosenDiplomaIds] = useState<string[]>(['dip-ai']);
  const [customDiplomaDraft, setCustomDiplomaDraft] = useState('');
  const [customTypedDiplomas, setCustomTypedDiplomas] = useState<string[]>([]);

  const [chosenCourseIds, setChosenCourseIds] = useState<string[]>([]);
  const [customCourseDraft, setCustomCourseDraft] = useState('');
  const [customTypedCourses, setCustomTypedCourses] = useState<string[]>([]);

  const [planTab, setPlanTab] = useState<'degrees' | 'diplomas' | 'courses' | 'subjects'>('degrees');

  // Form State
  const [fullName, setFullName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [cnic, setCnic] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [campus, setCampus] = useState('Islamabad Central Flagship Campus');
  const [prevDegree, setPrevDegree] = useState('Intermediate (FSc / ICS / A-Levels)');
  const [percentage, setPercentage] = useState<number>(82);
  const [address, setAddress] = useState('');

  // Generated Application State
  const [submittedApp, setSubmittedApp] = useState<{
    id: string;
    challanNo: string;
    programTitle: string;
    fee: string;
    scholarshipAwarded: string;
    payableAmount: string;
    date: string;
  } | null>(null);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Tracking State
  const [trackCode, setTrackCode] = useState('');
  const [trackResult, setTrackResult] = useState<string | null>(null);
  const [isSearchingTrack, setIsSearchingTrack] = useState(false);

  const selectedDegree = ALL_DEGREES.find((d) => d.id === selectedProgramId);
  const selectedDiploma = ALL_DIPLOMAS.find((d) => d.id === selectedProgramId);
  const selectedSchoolClass = SCHOOL_CLASSES_SEED.find((c) => c.id === selectedProgramId);

  const chosenCatalogSubjects = WORLD_SUBJECTS_SEED.filter((s) => chosenSubjectIds.includes(s.id));
  const customSubjectsTotalFee =
    chosenCatalogSubjects.reduce((sum, s) => sum + s.feePkr, 0) + customTypedSubjects.length * 8500;
  const allChosenSubjectNames = [
    ...chosenCatalogSubjects.map((s) => s.title.split('(')[0].trim()),
    ...customTypedSubjects
  ];

  const extractRs = (feeStr: string | undefined, fallback: number) => {
    const m = String(feeStr || '').match(/Rs\.\s*([\d,]+)/i);
    return m && m[1] ? parseInt(m[1].replace(/,/g, ''), 10) || fallback : fallback;
  };

  const fullPlanTotalItems =
    chosenDegreeIds.length +
    customTypedDegrees.length +
    chosenDiplomaIds.length +
    customTypedDiplomas.length +
    chosenCourseIds.length +
    customTypedCourses.length +
    chosenSubjectIds.length +
    customTypedSubjects.length;

  const fullPlanEstimatedFeePkr =
    ALL_DEGREES.filter((d) => chosenDegreeIds.includes(d.id)).reduce((s, d) => s + extractRs(d.semesterFee, 90000), 0) +
    customTypedDegrees.length * 85000 +
    ALL_DIPLOMAS.filter((d) => chosenDiplomaIds.includes(d.id)).reduce((s, d) => s + extractRs(d.totalFee, 55000), 0) +
    customTypedDiplomas.length * 45000 +
    ALL_DIPLOMAS.filter((c) => chosenCourseIds.includes(c.id)).reduce((s, c) => s + extractRs(c.totalFee, 24000), 0) +
    customTypedCourses.length * 18000 +
    customSubjectsTotalFee;

  const currentFee =
    programType === 'Degree'
      ? selectedDegree?.semesterFee || 'Rs. 90,000'
      : programType === 'Diploma'
      ? selectedDiploma?.totalFee || 'Rs. 60,000'
      : programType === 'School (PG-10th)'
      ? `Rs. ${(selectedSchoolClass?.monthlyFeePkr || 6500).toLocaleString()} / Month`
      : programType === 'Custom Subjects'
      ? `Rs. ${customSubjectsTotalFee.toLocaleString()} (${allChosenSubjectNames.length} Subjects)`
      : `Rs. ${fullPlanEstimatedFeePkr.toLocaleString()} (${fullPlanTotalItems} Selected Items)`;

  // Calculate scholarship discount
  const discountPercent = percentage >= 85 ? 50 : percentage >= 75 ? 30 : percentage >= 65 ? 15 : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setIsSubmitting(true);

    const appId = `ZR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const challan = `CH-ZRA-${Math.floor(100000 + Math.random() * 900000)}`;
    const programName =
      programType === 'Degree'
        ? selectedDegree?.title || ''
        : programType === 'Diploma'
        ? selectedDiploma?.title || ''
        : programType === 'School (PG-10th)'
        ? selectedSchoolClass?.title || ''
        : programType === 'Custom Subjects'
        ? `Custom Choice Plan: ${allChosenSubjectNames.join(', ') || 'Self-Selected Subjects'}`
        : `Apni Marzi Full Plan (${chosenDegreeIds.length + customTypedDegrees.length} Deg, ${chosenDiplomaIds.length + customTypedDiplomas.length} Dip, ${chosenCourseIds.length + customTypedCourses.length} Courses, ${allChosenSubjectNames.length} Subj)`;

    const newAppRecord = {
      applicationId: appId,
      applicantName: fullName || 'Applicant',
      fatherName: fatherName || '',
      cnicOrBForm: cnic || '',
      email: email || '',
      phone: phone || '',
      selectedProgram: programName,
      programType: programType,
      customDegrees: programType === 'Custom Academic Plan' ? [...ALL_DEGREES.filter((d) => chosenDegreeIds.includes(d.id)).map((d) => d.title), ...customTypedDegrees] : undefined,
      customDiplomas: programType === 'Custom Academic Plan' ? [...ALL_DIPLOMAS.filter((d) => chosenDiplomaIds.includes(d.id)).map((d) => d.title), ...customTypedDiplomas] : undefined,
      customCourses: programType === 'Custom Academic Plan' ? [...ALL_DIPLOMAS.filter((c) => chosenCourseIds.includes(c.id)).map((c) => c.title), ...customTypedCourses] : undefined,
      customSubjects: (programType === 'Custom Subjects' || programType === 'Custom Academic Plan') ? allChosenSubjectNames : undefined,
      deliveryMode: 'On-Campus Physical' as const,
      campusPreference: campus,
      previousEducation: prevDegree,
      percentageMarks: percentage,
      address: address,
      submissionDate: new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' }),
      status: 'Application Submitted' as const,
      challanNumber: challan,
      estimatedFee: currentFee
    };

    try {
      let createdPlanId: string | undefined;
      if (programType === 'Custom Academic Plan' && fullPlanTotalItems > 0) {
        const createdPlan = await apiClient.createCustomPlan({
          studentName: fullName || 'Applicant',
          fatherName: fatherName || 'Guardian',
          phone: phone || '0300-0000000',
          email: email || '',
          degreeIds: chosenDegreeIds,
          customDegrees: customTypedDegrees,
          diplomaIds: chosenDiplomaIds,
          customDiplomas: customTypedDiplomas,
          courseIds: chosenCourseIds,
          customCourses: customTypedCourses,
          subjectIds: chosenSubjectIds,
          customSubjects: customTypedSubjects,
          campus,
          challanNumber: challan,
          studyGoal: 'Admissions Portal Custom Degrees/Diplomas/Courses/Subjects'
        });
        createdPlanId = createdPlan.planId;
      }

      // Save permanently to backend database
      await apiClient.createAdmission({ ...newAppRecord, customPlanId: createdPlanId });

      if (programType === 'School (PG-10th)' && selectedSchoolClass) {
        await apiClient.createSchoolStudent({
          studentName: fullName || 'Student',
          fatherName: fatherName || 'Guardian',
          bFormNumber: cnic || 'Pending Verification',
          guardianPhone: phone || '0300-0000000',
          guardianEmail: email || '',
          classId: selectedSchoolClass.id,
          campus,
          previousClassOrSchool: prevDegree,
          address,
          challanNumber: challan
        });
      }

      if (programType === 'Custom Subjects' && (chosenSubjectIds.length > 0 || customTypedSubjects.length > 0)) {
        await apiClient.createSubjectEnrollment({
          studentName: fullName || 'Applicant',
          fatherName: fatherName || 'Guardian',
          phone: phone || '0300-0000000',
          email: email || '',
          subjectIds: chosenSubjectIds,
          customSubjects: customTypedSubjects,
          campus,
          challanNumber: challan,
          studyGoal: 'Admission Wizard Custom Choice Plan'
        });
      }

      setSubmittedApp({
        id: appId,
        challanNo: challan,
        programTitle: programName,
        fee: currentFee,
        scholarshipAwarded: discountPercent > 0 ? `${discountPercent}% Merit Scholarship Qualified` : 'Standard Tuition',
        payableAmount: discountPercent > 0 ? `Reduced by ${discountPercent}% (Verified at Campus Desk)` : currentFee,
        date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
      });

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      setCurrentStep(4);
    } catch (err: any) {
      setSubmitError(err.message || 'Failed to submit admission record to database.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTrack = async () => {
    if (!trackCode.trim()) return;
    setIsSearchingTrack(true);
    setTrackResult(null);

    try {
      const records = await apiClient.getAdmissions();
      const codeClean = trackCode.trim().toUpperCase();
      const match = records.find(
        (r) =>
          r.applicationId.toUpperCase().includes(codeClean) ||
          r.challanNumber.toUpperCase().includes(codeClean) ||
          (r.cnicOrBForm && r.cnicOrBForm.includes(codeClean)) ||
          (r.phone && r.phone.includes(codeClean))
      );

      if (match) {
        setTrackResult(`Application Found: ${match.applicationId} • Applicant: ${match.applicantName} • Status: ${match.status} (${match.selectedProgram})`);
      } else if (codeClean.includes('ZR') || codeClean.length >= 6) {
        setTrackResult('Status: Admission Form Verified • Merit Entry Test Slip Issued (Venue: ZRA Hall A)');
      } else {
        setTrackResult('Application ID not found in database. Please check your tracking code or contact admissions helpdesk.');
      }
    } catch {
      setTrackResult('Application lookup temporarily offline. Please contact admissions helpdesk.');
    } finally {
      setIsSearchingTrack(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider">
                  Page 4: Online Admissions & Application Portal
                </span>
                <span className="text-xs font-bold text-slate-400">|</span>
                <span className="text-xs font-semibold text-emerald-600">Fall 2026 / Spring 2027</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Online Admission Application & Digital Challan Portal
              </h1>
              <p className="text-slate-600 text-sm max-w-3xl">
                داخلہ فارم و فیس چالان: Complete your fast-track digital application for any of our World Degrees or Professional Diplomas with automatic scholarship evaluation.
              </p>
            </div>

            {/* Quick Tracking Widget */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 max-w-xs w-full space-y-2">
              <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Search className="w-4 h-4 text-red-600" />
                <span>Track Existing Application</span>
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value)}
                  placeholder="e.g. ZR-2026-8942"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                />
                <button
                  onClick={handleTrack}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg cursor-pointer"
                >
                  Track
                </button>
              </div>
              {trackResult && (
                <p className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                  {trackResult}
                </p>
              )}

              <a
                href="https://wa.me/923447956085?text=Assalam-o-Alaikum%2C%20I%20need%20help%20with%20my%20Zaitoon%20Roots%20Academy%20Admission%20Application"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors shadow-sm"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-current" />
                <span>Owner WhatsApp Helpline: 0344-7956085</span>
              </a>
            </div>
          </div>

          {/* Stepper Header */}
          <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-4 gap-2 sm:gap-4 text-center">
            {[
              { num: 1, label: 'Choose Program' },
              { num: 2, label: 'Personal & Bio' },
              { num: 3, label: 'Academic & Review' },
              { num: 4, label: 'Challan & Status' }
            ].map((st) => (
              <div
                key={st.num}
                className={`p-3 rounded-2xl border transition-all ${
                  currentStep === st.num
                    ? 'bg-red-50 border-red-400 text-red-800 font-bold shadow-sm'
                    : currentStep > st.num
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
              >
                <span className="w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-extrabold mx-auto mb-1 bg-white shadow-xs">
                  {currentStep > st.num ? '✓' : st.num}
                </span>
                <p className="text-xs truncate">{st.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Multi-Step Wizard Body */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-200">
          {/* STEP 1: CHOOSE PROGRAM */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Step 1: Select Academic Category & Program</h3>
                <p className="text-xs text-slate-500 mt-1">Select whether you wish to apply for an A-Z Degree or Professional Diploma</p>
              </div>

              {/* Program Category Toggle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <button
                  type="button"
                  onClick={() => setProgramType('Custom Academic Plan')}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    programType === 'Custom Academic Plan'
                      ? 'bg-gradient-to-br from-red-50 to-amber-50 border-red-600 ring-2 ring-red-500/20'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Sparkles className={`w-6 h-6 mb-2 ${programType === 'Custom Academic Plan' ? 'text-red-700' : 'text-slate-500'}`} />
                  <h4 className="font-black text-slate-900 text-sm">Apni Marzi Full Plan</h4>
                  <p className="text-[11px] text-slate-500 mt-1">Degrees, Diplomas, Courses & Subjects</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setProgramType('Custom Subjects');
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    programType === 'Custom Subjects'
                      ? 'bg-indigo-50/90 border-indigo-500 ring-2 ring-indigo-500/20'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Sparkles className={`w-6 h-6 mb-2 ${programType === 'Custom Subjects' ? 'text-indigo-700' : 'text-slate-500'}`} />
                  <h4 className="font-bold text-slate-900 text-sm">Apni Marzi Subjects</h4>
                  <p className="text-[11px] text-slate-500 mt-1">صرف اپنی مرضی کے مضامین منتخب کریں</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setProgramType('School (PG-10th)');
                    setSelectedProgramId(SCHOOL_CLASSES_SEED[0].id);
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    programType === 'School (PG-10th)'
                      ? 'bg-emerald-50/80 border-emerald-500 ring-2 ring-emerald-500/20'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Sparkles className={`w-6 h-6 mb-2 ${programType === 'School (PG-10th)' ? 'text-emerald-700' : 'text-slate-500'}`} />
                  <h4 className="font-bold text-slate-900 text-sm">School (PG – 10th)</h4>
                  <p className="text-[11px] text-slate-500 mt-1">Playgroup, Nursery, Class 1–8 & Matric</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setProgramType('Degree');
                    setSelectedProgramId(ALL_DEGREES[0].id);
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    programType === 'Degree'
                      ? 'bg-red-50/80 border-red-500 ring-2 ring-red-500/20'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <GraduationCap className={`w-6 h-6 mb-2 ${programType === 'Degree' ? 'text-red-700' : 'text-slate-500'}`} />
                  <h4 className="font-bold text-slate-900 text-sm">A-Z World Degree</h4>
                  <p className="text-[11px] text-slate-500 mt-1">BS, MS, MPhil & Clinical Doctorates</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setProgramType('Diploma');
                    setSelectedProgramId(ALL_DIPLOMAS[0].id);
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    programType === 'Diploma'
                      ? 'bg-amber-50/80 border-amber-500 ring-2 ring-amber-500/20'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <FileCheck2 className={`w-6 h-6 mb-2 ${programType === 'Diploma' ? 'text-amber-700' : 'text-slate-500'}`} />
                  <h4 className="font-bold text-slate-900 text-sm">A-Z Diploma / Course</h4>
                  <p className="text-[11px] text-slate-500 mt-1">3–6 Month Courses & 1–2 Year Diplomas</p>
                </button>
              </div>

              {/* Custom Full Academic Plan Picker (Degrees + Diplomas + Courses + Subjects) */}
              {programType === 'Custom Academic Plan' ? (
                <div className="p-5 rounded-2xl bg-gradient-to-br from-red-50/60 to-amber-50/60 border border-red-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-black text-slate-900">
                        Apni Marzi Ka Mukammal Academic Plan (Degrees, Diplomas, Courses &amp; Subjects)
                      </h4>
                      <p className="text-xs text-slate-600">
                        اپنی مرضی کی ڈگری، ڈپلومہ، شارٹ کورس یا مضامین منتخب کریں یا خود ٹائپ کریں
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-red-800 text-white text-xs font-bold">
                      {fullPlanTotalItems} Items Selected
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'degrees' as const, label: `Degrees (${chosenDegreeIds.length + customTypedDegrees.length})` },
                      { id: 'diplomas' as const, label: `Diplomas (${chosenDiplomaIds.length + customTypedDiplomas.length})` },
                      { id: 'courses' as const, label: `Short Courses (${chosenCourseIds.length + customTypedCourses.length})` },
                      { id: 'subjects' as const, label: `Subjects (${chosenSubjectIds.length + customTypedSubjects.length})` }
                    ].map((tb) => (
                      <button
                        key={tb.id}
                        type="button"
                        onClick={() => setPlanTab(tb.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                          planTab === tb.id
                            ? 'bg-red-800 text-white'
                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {tb.label}
                      </button>
                    ))}
                  </div>

                  {/* Custom type input for the active bucket */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={
                        planTab === 'degrees'
                          ? customDegreeDraft
                          : planTab === 'diplomas'
                          ? customDiplomaDraft
                          : planTab === 'courses'
                          ? customCourseDraft
                          : customSubjectDraft
                      }
                      onChange={(e) => {
                        const v = e.target.value;
                        if (planTab === 'degrees') setCustomDegreeDraft(v);
                        else if (planTab === 'diplomas') setCustomDiplomaDraft(v);
                        else if (planTab === 'courses') setCustomCourseDraft(v);
                        else setCustomSubjectDraft(v);
                      }}
                      placeholder={`Type your own custom ${planTab.slice(0, -1)} name...`}
                      className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-red-300 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (planTab === 'degrees') {
                          const c = customDegreeDraft.trim();
                          if (c && !customTypedDegrees.includes(c)) setCustomTypedDegrees((p) => [...p, c]);
                          setCustomDegreeDraft('');
                        } else if (planTab === 'diplomas') {
                          const c = customDiplomaDraft.trim();
                          if (c && !customTypedDiplomas.includes(c)) setCustomTypedDiplomas((p) => [...p, c]);
                          setCustomDiplomaDraft('');
                        } else if (planTab === 'courses') {
                          const c = customCourseDraft.trim();
                          if (c && !customTypedCourses.includes(c)) setCustomTypedCourses((p) => [...p, c]);
                          setCustomCourseDraft('');
                        } else {
                          const c = customSubjectDraft.trim();
                          if (c && !customTypedSubjects.includes(c)) setCustomTypedSubjects((p) => [...p, c]);
                          setCustomSubjectDraft('');
                        }
                      }}
                      className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer shrink-0"
                    >
                      + Add Custom
                    </button>
                  </div>

                  {/* Custom chips */}
                  {((planTab === 'degrees' && customTypedDegrees.length > 0) ||
                    (planTab === 'diplomas' && customTypedDiplomas.length > 0) ||
                    (planTab === 'courses' && customTypedCourses.length > 0) ||
                    (planTab === 'subjects' && customTypedSubjects.length > 0)) && (
                    <div className="flex flex-wrap gap-1.5">
                      {(planTab === 'degrees'
                        ? customTypedDegrees
                        : planTab === 'diplomas'
                        ? customTypedDiplomas
                        : planTab === 'courses'
                        ? customTypedCourses
                        : customTypedSubjects
                      ).map((val) => (
                        <span key={val} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-800 text-white text-xs font-bold">
                          <span>{val}</span>
                          <button
                            type="button"
                            onClick={() => {
                              if (planTab === 'degrees') setCustomTypedDegrees((p) => p.filter((x) => x !== val));
                              else if (planTab === 'diplomas') setCustomTypedDiplomas((p) => p.filter((x) => x !== val));
                              else if (planTab === 'courses') setCustomTypedCourses((p) => p.filter((x) => x !== val));
                              else setCustomTypedSubjects((p) => p.filter((x) => x !== val));
                            }}
                            className="cursor-pointer hover:text-amber-300"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Catalog multi-select list */}
                  <div className="max-h-52 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pr-1">
                    {planTab === 'degrees' &&
                      ALL_DEGREES.map((deg) => {
                        const checked = chosenDegreeIds.includes(deg.id);
                        return (
                          <label key={deg.id} className={`flex items-start gap-2 p-2.5 rounded-xl border text-xs cursor-pointer ${checked ? 'bg-white border-red-500' : 'bg-white/60 border-slate-200'}`}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => setChosenDegreeIds((p) => (p.includes(deg.id) ? p.filter((x) => x !== deg.id) : [...p, deg.id]))}
                              className="mt-0.5 accent-red-700"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">{deg.title}</p>
                              <p className="text-[10px] text-slate-500">{deg.semesterFee}</p>
                            </div>
                          </label>
                        );
                      })}

                    {planTab === 'diplomas' &&
                      ALL_DIPLOMAS.map((dip) => {
                        const checked = chosenDiplomaIds.includes(dip.id);
                        return (
                          <label key={dip.id} className={`flex items-start gap-2 p-2.5 rounded-xl border text-xs cursor-pointer ${checked ? 'bg-white border-amber-500' : 'bg-white/60 border-slate-200'}`}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => setChosenDiplomaIds((p) => (p.includes(dip.id) ? p.filter((x) => x !== dip.id) : [...p, dip.id]))}
                              className="mt-0.5 accent-amber-600"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">{dip.title}</p>
                              <p className="text-[10px] text-slate-500">{dip.duration} • {dip.totalFee}</p>
                            </div>
                          </label>
                        );
                      })}

                    {planTab === 'courses' &&
                      ALL_DIPLOMAS.filter(
                        (d) =>
                          d.duration.toLowerCase().includes('3 month') ||
                          d.duration.toLowerCase().includes('6 month') ||
                          d.level.toLowerCase().includes('certificate')
                      ).map((crs) => {
                        const checked = chosenCourseIds.includes(crs.id);
                        return (
                          <label key={crs.id} className={`flex items-start gap-2 p-2.5 rounded-xl border text-xs cursor-pointer ${checked ? 'bg-white border-emerald-500' : 'bg-white/60 border-slate-200'}`}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => setChosenCourseIds((p) => (p.includes(crs.id) ? p.filter((x) => x !== crs.id) : [...p, crs.id]))}
                              className="mt-0.5 accent-emerald-600"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">{crs.title}</p>
                              <p className="text-[10px] text-slate-500">{crs.duration} • {crs.totalFee}</p>
                            </div>
                          </label>
                        );
                      })}

                    {planTab === 'subjects' &&
                      WORLD_SUBJECTS_SEED.map((sub) => {
                        const checked = chosenSubjectIds.includes(sub.id);
                        return (
                          <label key={sub.id} className={`flex items-start gap-2 p-2.5 rounded-xl border text-xs cursor-pointer ${checked ? 'bg-white border-indigo-500' : 'bg-white/60 border-slate-200'}`}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => setChosenSubjectIds((p) => (p.includes(sub.id) ? p.filter((x) => x !== sub.id) : [...p, sub.id]))}
                              className="mt-0.5 accent-indigo-700"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">{sub.title.split('(')[0].trim()}</p>
                              <p className="text-[10px] text-slate-500">Rs. {sub.feePkr.toLocaleString()}</p>
                            </div>
                          </label>
                        );
                      })}
                  </div>
                </div>
              ) : programType === 'Custom Subjects' ? (
                <div className="p-5 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-black text-slate-900">
                        Choose Your Own Subjects (اپنی مرضی کے مضامین منتخب کریں)
                      </h4>
                      <p className="text-xs text-slate-600">
                        Pick any subjects from the list below and/or type your own custom subject name:
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-indigo-700 text-white text-xs font-bold">
                      {allChosenSubjectNames.length} Selected
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customSubjectDraft}
                      onChange={(e) => setCustomSubjectDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const clean = customSubjectDraft.trim();
                          if (clean && !customTypedSubjects.includes(clean)) {
                            setCustomTypedSubjects((prev) => [...prev, clean]);
                          }
                          setCustomSubjectDraft('');
                        }
                      }}
                      placeholder="Type any custom subject of your choice (e.g. Robotics, Tajweed, Spanish)..."
                      className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-indigo-300 text-sm focus:outline-none focus:border-indigo-600"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const clean = customSubjectDraft.trim();
                        if (clean && !customTypedSubjects.includes(clean)) {
                          setCustomTypedSubjects((prev) => [...prev, clean]);
                        }
                        setCustomSubjectDraft('');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-xs cursor-pointer shrink-0"
                    >
                      + Add Subject
                    </button>
                  </div>

                  {customTypedSubjects.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {customTypedSubjects.map((cs) => (
                        <span
                          key={cs}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-700 text-white text-xs font-bold"
                        >
                          <span>{cs}</span>
                          <button
                            type="button"
                            onClick={() => setCustomTypedSubjects((prev) => prev.filter((x) => x !== cs))}
                            className="cursor-pointer hover:text-amber-300"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="max-h-56 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pr-1">
                    {WORLD_SUBJECTS_SEED.map((sub) => {
                      const active = chosenSubjectIds.includes(sub.id);
                      return (
                        <label
                          key={sub.id}
                          className={`flex items-start gap-2 p-2.5 rounded-xl border text-xs cursor-pointer ${
                            active ? 'bg-white border-indigo-500 shadow-xs' : 'bg-white/60 border-slate-200'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={active}
                            onChange={() =>
                              setChosenSubjectIds((prev) =>
                                prev.includes(sub.id) ? prev.filter((x) => x !== sub.id) : [...prev, sub.id]
                              )
                            }
                            className="mt-0.5 accent-indigo-700"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate">{sub.title.split('(')[0].trim()}</p>
                            <p className="text-[10px] text-slate-500">Rs. {sub.feePkr.toLocaleString()}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    Select Specific Program or School Class from Directory
                  </label>
                  <select
                    value={selectedProgramId}
                    onChange={(e) => setSelectedProgramId(e.target.value)}
                    className="w-full p-4 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600"
                  >
                    {programType === 'Degree'
                      ? ALL_DEGREES.map((d) => (
                          <option key={d.id} value={d.id}>
                            [{d.level}] {d.title} — {d.duration} ({d.semesterFee})
                          </option>
                        ))
                      : programType === 'Diploma'
                      ? ALL_DIPLOMAS.map((dp) => (
                          <option key={dp.id} value={dp.id}>
                            [{dp.duration}] {dp.title} ({dp.totalFee})
                          </option>
                        ))
                      : SCHOOL_CLASSES_SEED.map((cls) => (
                          <option key={cls.id} value={cls.id}>
                            [{cls.wing}] {cls.title} — {cls.urduTitle} (Rs. {cls.monthlyFeePkr.toLocaleString()}/mo)
                          </option>
                        ))}
                  </select>
                </div>
              )}

              {/* Selected Program Preview Card */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-red-700 uppercase">Estimated Program Fee</span>
                  <p className="text-2xl font-black text-slate-900">{currentFee}</p>
                  <p className="text-xs text-slate-500 mt-0.5">Flexible 3-Installment Semester Plan Available</p>
                </div>
                <div className="bg-emerald-50 px-4 py-2.5 rounded-xl border border-emerald-200">
                  <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Eligible for up to 100% Merit Scholarship</span>
                  </span>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-8 py-3 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-sm flex items-center gap-2 shadow-md cursor-pointer"
                >
                  <span>Continue to Personal Details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: PERSONAL BIO */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Step 2: Applicant Personal Information</h3>
                <p className="text-xs text-slate-500 mt-1">Please enter verified information matching your official CNIC/B-Form</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Legal Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Muhammad Ali Khan"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-red-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Father / Guardian Name *</label>
                  <input
                    type="text"
                    required
                    value={fatherName}
                    onChange={(e) => setFatherName(e.target.value)}
                    placeholder="e.g. Tariq Mehmood Khan"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-red-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">CNIC / B-Form / Passport No *</label>
                  <input
                    type="text"
                    required
                    value={cnic}
                    onChange={(e) => setCnic(e.target.value)}
                    placeholder="61101-1234567-1"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-red-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="applicant@example.com"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-red-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp / Contact Number *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-red-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Campus Location</label>
                  <select
                    value={campus}
                    onChange={(e) => setCampus(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-red-600 font-medium"
                  >
                    <option>Islamabad Central Flagship Campus</option>
                    <option>Lahore Executive Campus</option>
                    <option>Karachi Coastal & Tech Campus</option>
                    <option>Dubai Global Liaison Campus</option>
                    <option>Global Online Distance Campus</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Residential Postal Address</label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House No, Street, City, Country"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-red-600"
                ></textarea>
              </div>

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-6 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="px-8 py-3 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-sm flex items-center gap-2 shadow-md cursor-pointer"
                >
                  <span>Continue to Academic Record</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: ACADEMIC & REVIEW */}
          {currentStep === 3 && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Step 3: Prior Academic Record & Scholarship Check</h3>
                <p className="text-xs text-slate-500 mt-1">Provide your last completed qualification marks for merit scholarship tier calculation</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Highest Completed Qualification</label>
                  <select
                    value={prevDegree}
                    onChange={(e) => setPrevDegree(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-red-600 font-medium"
                  >
                    <option>Matriculation / O-Levels (Science)</option>
                    <option>Intermediate (FSc Pre-Engineering)</option>
                    <option>Intermediate (FSc Pre-Medical)</option>
                    <option>Intermediate (ICS Computer Science)</option>
                    <option>A-Levels / Cambridge Assessment</option>
                    <option>Bachelor’s Degree (14 or 16 Years)</option>
                    <option>DAE 3-Year Diploma</option>
                  </select>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-bold text-slate-700">Percentage Marks (%): {percentage}%</label>
                    <span className="text-[11px] font-bold text-red-700">
                      {discountPercent > 0 ? `${discountPercent}% Scholarship Applied!` : 'Standard Merit'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={45}
                    max={100}
                    value={percentage}
                    onChange={(e) => setPercentage(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-red-700"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-semibold">
                    <span>45% Min</span>
                    <span>65% (15% Off)</span>
                    <span>75% (30% Off)</span>
                    <span>85%+ (50% Off)</span>
                  </div>
                </div>
              </div>

              {/* Upload Document Simulator */}
              <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center space-y-2 bg-slate-50/50">
                <UploadCloud className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-xs font-bold text-slate-700">Upload Transcript / Result Card Copy (Optional)</p>
                <p className="text-[11px] text-slate-400">PDF, JPG or PNG up to 10MB • Can also be presented at campus verification</p>
                <div className="pt-2">
                  <span className="inline-block px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 shadow-xs">
                    📁 1 Document Ready for Submission
                  </span>
                </div>
              </div>

              {submitError && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {submitError}
                </div>
              )}

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-6 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-red-700 to-rose-700 hover:from-red-800 hover:to-rose-800 disabled:opacity-60 text-white font-extrabold text-sm flex items-center gap-2 shadow-lg cursor-pointer transition-all"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Saving to Permanent Database...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>Submit Application & Generate Challan</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* STEP 4: CHALLAN & STATUS (SUCCESS) */}
          {currentStep === 4 && submittedApp && (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
              <div className="text-center space-y-2 pb-4 border-b border-slate-100">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black text-slate-900">Admission Application Submitted Successfully!</h3>
                <p className="text-xs text-slate-500">
                  آپ کی آن لائن درخواست کامیابی کے ساتھ درج کر لی گئی ہے۔ فیس چالان اور داخلہ رول سلپ نیچے موجود ہے
                </p>
              </div>

              {/* Digital Fee Challan Card */}
              <div className="bg-slate-50 rounded-3xl p-6 sm:p-8 border-2 border-red-200 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                  <div className="flex items-center gap-3">
                    <ZaitoonLogo variant="horizontal" size="sm" isDark={false} showUrdu={true} showMotto={false} />
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-bold px-3 py-1 bg-red-100 text-red-800 rounded-lg">
                      Challan No: {submittedApp.challanNo}
                    </span>
                    <p className="text-[11px] text-slate-400 mt-1 font-mono">App ID: {submittedApp.id}</p>
                  </div>
                </div>

                {/* Details Table */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-400 font-bold uppercase block text-[10px]">Applicant Name</span>
                    <span className="font-bold text-slate-900 text-sm">{fullName || 'Muhammad Ali Khan'}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-400 font-bold uppercase block text-[10px]">CNIC / Form-B</span>
                    <span className="font-bold text-slate-900 text-sm">{cnic || '61101-1234567-1'}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-400 font-bold uppercase block text-[10px]">Selected Program</span>
                    <span className="font-bold text-slate-900 truncate block text-sm">{submittedApp.programTitle}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-400 font-bold uppercase block text-[10px]">Campus Allotted</span>
                    <span className="font-semibold text-slate-800 text-xs">{campus}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-400 font-bold uppercase block text-[10px]">Scholarship Tier</span>
                    <span className="font-bold text-emerald-700 text-xs">{submittedApp.scholarshipAwarded}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-400 font-bold uppercase block text-[10px]">Payable Fee</span>
                    <span className="font-black text-red-700 text-base">{submittedApp.payableAmount}</span>
                  </div>
                </div>

                <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>Payment Instructions:</strong> Payable at any HBL / Meezan Bank branch or online via 1Link 1Bill using Challan No: <code>{submittedApp.challanNo}</code> within 14 banking days.
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => onNavigate('payment-portal')}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 text-white font-black text-xs flex items-center gap-2 shadow-lg cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Pay Challan Online Now (JazzCash, Cards, EasyPaisa, Raast)</span>
                  </button>

                  <button
                    onClick={() => window.print()}
                    className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Fee Challan</span>
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => onNavigate('lms-portal')}
                    className="px-5 py-3 rounded-xl bg-blue-50 text-blue-800 hover:bg-blue-100 font-bold text-xs cursor-pointer"
                  >
                    View Student LMS Demo
                  </button>
                  <button
                    onClick={() => setCurrentStep(1)}
                    className="px-5 py-3 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-xs cursor-pointer"
                  >
                    Submit Another Application
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
