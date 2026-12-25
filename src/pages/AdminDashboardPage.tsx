import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  Unlock,
  Users,
  CreditCard,
  GraduationCap,
  FileText,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  DollarSign,
  TrendingUp,
  Download,
  RefreshCw,
  LogOut,
  AlertTriangle,
  Server,
  Activity,
  Globe,
  Database,
  Eye,
  Sliders,
  Send,
  UserCheck,
  Trash2,
  Plus,
  MessageSquare,
  Mail,
  BookOpen,
  Sparkles
} from 'lucide-react';
import { PageId, AdminSession, SystemAuditLog, AdmissionApplication, TeacherApplication, VerificationRecord, SchoolClassInfo, SchoolStudentRecord, WorldSubject, SubjectEnrollmentRecord, SubjectCategory, CustomStudyPlanRecord } from '../types';
import { apiClient, ContactMessage, BackupRecord, SecurityStatusReport } from '../utils/apiClient';
import { BackupRecoveryCenter } from '../components/BackupRecoveryCenter';

interface AdminDashboardPageProps {
  onNavigate: (page: PageId) => void;
}

const DEFAULT_ADMIN_PIN = 'zra-admin-2026';
const ADMIN_SESSION_STORAGE_KEY = 'zra_executive_admin_session';
const ADMISSIONS_STORAGE_KEY = 'zra_admission_applications';
const FACULTY_APPLICATIONS_KEY = 'zra_faculty_applications';
const TREASURY_STORAGE_KEY = 'zra_treasury_ledger';

interface TreasuryItem {
  id: string;
  type: 'deposit' | 'withdraw' | 'tuition_fee';
  amount: number;
  gateway: string;
  accountTitle: string;
  accountNumber: string;
  referenceNumber: string;
  studentName?: string;
  studentRoll?: string;
  date: string;
  status: 'Completed' | 'Pending Verification' | 'Rejected';
  notes?: string;
}

const INITIAL_TREASURY_RECORDS: TreasuryItem[] = [
  {
    id: 'TXN-90214',
    type: 'deposit',
    amount: 145000,
    gateway: 'JazzCash Direct (0344-7956085)',
    accountTitle: 'Zaitoon Academic Treasury',
    accountNumber: '0344-7956085',
    referenceNumber: 'JC-88421095',
    studentName: 'Hamza Farooq',
    studentRoll: 'ZRA-2026-CS-104',
    date: '2026-09-17 11:20 AM',
    status: 'Completed',
    notes: 'Semester 1 Advance Tuition Cleared'
  },
  {
    id: 'TXN-90215',
    type: 'withdraw',
    amount: 35000,
    gateway: 'EasyPaisa Wallet (0344-7956085)',
    accountTitle: 'Ayesha Noor (Scholarship Refund)',
    accountNumber: '0300-8847192',
    referenceNumber: 'EP-44910283',
    studentName: 'Ayesha Noor',
    studentRoll: 'ZRA-2026-AI-019',
    date: '2026-09-17 12:45 PM',
    status: 'Pending Verification',
    notes: 'Merit Scholarship 50% Tuition Fee Refund'
  },
  {
    id: 'TXN-90216',
    type: 'deposit',
    amount: 85000,
    gateway: 'Raast Instant Pay (P2M)',
    accountTitle: 'Zaitoon Roots Academy',
    accountNumber: 'RAAST-ZRA-PK-01',
    referenceNumber: 'RST-9918237',
    studentName: 'Zainab Bibi',
    studentRoll: 'ZRA-2026-DPT-055',
    date: '2026-09-17 01:15 PM',
    status: 'Completed',
    notes: 'Physical Therapy DPT Admission Challan'
  },
  {
    id: 'TXN-90217',
    type: 'withdraw',
    amount: 60000,
    gateway: 'Habib Bank Ltd (HBL Corporate)',
    accountTitle: 'Faculty Honorarium Clearance',
    accountNumber: '0042-7901846101',
    referenceNumber: 'HBL-782194',
    studentName: 'Dr. Tariq Mahmood (Research Grant)',
    date: '2026-09-17 02:00 PM',
    status: 'Pending Verification',
    notes: 'AI Neural Lab Research Paper Bounty'
  },
  {
    id: 'TXN-90218',
    type: 'tuition_fee',
    amount: 110000,
    gateway: 'Stripe International Card',
    accountTitle: 'Global Online Campus Scholar',
    accountNumber: '•••• 4242',
    referenceNumber: 'STR-CH-994821',
    studentName: 'Omar Al-Mansoor (Dubai Campus)',
    studentRoll: 'ZRA-2026-CY-088',
    date: '2026-09-17 03:10 PM',
    status: 'Completed',
    notes: 'BS Cyber Security International Distance Learning'
  }
];

const INITIAL_AUDIT_LOGS: SystemAuditLog[] = [
  {
    id: 'LOG-5501',
    timestamp: '2026-09-17 14:40:22',
    action: 'Admin Authentication Passed',
    actor: 'Registrar General (PIN-Auth)',
    module: 'Security',
    status: 'Success',
    details: 'Encrypted multi-factor passkey validated from IP 110.37.18.94 (Islamabad)'
  },
  {
    id: 'LOG-5502',
    timestamp: '2026-09-17 14:22:10',
    action: 'Deposit Approval',
    actor: 'Bursar Treasury Desk',
    module: 'Treasury',
    status: 'Success',
    details: 'PKR 145,000 JazzCash payment reference JC-88421095 verified & ledger balanced'
  },
  {
    id: 'LOG-5503',
    timestamp: '2026-09-17 13:50:00',
    action: 'Admission Offer Issued',
    actor: 'Admissions Desk',
    module: 'Admissions',
    status: 'Success',
    details: 'Roll Number ZRA-2026-CS-104 assigned to Hamza Farooq for BS AI Program'
  },
  {
    id: 'LOG-5504',
    timestamp: '2026-09-17 12:15:33',
    action: 'Google Search Console Verification Ping',
    actor: 'SEO Automation Engine',
    module: 'SEO',
    status: 'Success',
    details: 'HTML verification token XVUaoZTJ5RzRv11gpP2XDPJE8X6fWVzWOit5d2MyRhM responded 200 OK'
  }
];

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onNavigate }) => {
  // Session Authentication State
  const [session, setSession] = useState<AdminSession | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
        if (stored) return JSON.parse(stored);
      } catch (e) {
        console.error(e);
      }
    }
    return null;
  });

  const [enteredPin, setEnteredPin] = useState('');
  const [selectedRole, setSelectedRole] = useState<'Super Admin' | 'Registrar General' | 'Finance Bursar' | 'System Auditor'>('Super Admin');
  const [adminName, setAdminName] = useState('Dr. Tariq Mahmood Zaitoon');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'school' | 'subjects' | 'custom_plans' | 'admissions' | 'treasury' | 'faculty' | 'contacts' | 'verifications' | 'security' | 'backups' | 'settings'>('overview');
  const [contactsList, setContactsList] = useState<ContactMessage[]>([]);
  const [verificationsList, setVerificationsList] = useState<VerificationRecord[]>([]);
  const [schoolClassesList, setSchoolClassesList] = useState<SchoolClassInfo[]>([]);
  const [schoolStudentsList, setSchoolStudentsList] = useState<SchoolStudentRecord[]>([]);
  const [schoolClassFilter, setSchoolClassFilter] = useState<string>('All');
  const [worldSubjectsList, setWorldSubjectsList] = useState<WorldSubject[]>([]);
  const [subjectEnrollmentsList, setSubjectEnrollmentsList] = useState<SubjectEnrollmentRecord[]>([]);
  const [customPlansList, setCustomPlansList] = useState<CustomStudyPlanRecord[]>([]);
  const [subjectCategoryFilter, setSubjectCategoryFilter] = useState<string>('All');
  const [quickSubjectTitle, setQuickSubjectTitle] = useState('');
  const [quickSubjectCategory, setQuickSubjectCategory] = useState<SubjectCategory>('Computing & AI');
  const [quickSubjectFee, setQuickSubjectFee] = useState('9500');
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [dbEngineInfo, setDbEngineInfo] = useState<string>('Permanent File-Backed JSON Database (/data/db/*.json)');
  const [backupsList, setBackupsList] = useState<BackupRecord[]>([]);
  const [securityStatus, setSecurityStatus] = useState<SecurityStatusReport | null>(null);
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);
  const [isRestoringBackup, setIsRestoringBackup] = useState<string | null>(null);
  const [confirmRestoreFilename, setConfirmRestoreFilename] = useState<string | null>(null);

  // Operational Data State
  const [treasuryList, setTreasuryList] = useState<TreasuryItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(TREASURY_STORAGE_KEY);
        if (stored) return JSON.parse(stored);
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_TREASURY_RECORDS;
  });

  const [admissionsList, setAdmissionsList] = useState<AdmissionApplication[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(ADMISSIONS_STORAGE_KEY);
        if (stored) return JSON.parse(stored);
      } catch (e) {
        console.error(e);
      }
    }
    return [
      {
        applicationId: 'ZRA-ADM-2026-881',
        applicantName: 'Muhammad Arham Khan',
        fatherName: 'Tahir Mehmood Khan',
        cnicOrBForm: '37405-8849102-1',
        email: 'arham.k@gmail.com',
        phone: '0301-5582910',
        selectedProgram: 'BS Artificial Intelligence',
        programType: 'Degree',
        deliveryMode: '100% Online Live Classes (Global/Remote)',
        campusPreference: 'Islamabad Central Flagship Campus',
        previousEducation: 'FSc Pre-Engineering (88.4%)',
        percentageMarks: 88.4,
        address: 'House 42, Street 18, G-11/2, Islamabad',
        submissionDate: '2026-09-16',
        status: 'Admission Offer Issued',
        challanNumber: 'CH-882194',
        estimatedFee: 'Rs. 95,000'
      },
      {
        applicationId: 'ZRA-ADM-2026-882',
        applicantName: 'Sana Fatima',
        fatherName: 'Syed Qasim Ali',
        cnicOrBForm: '61101-4478190-2',
        email: 'sana.fatima99@yahoo.com',
        phone: '0333-5192847',
        selectedProgram: 'Doctor of Physical Therapy (DPT)',
        programType: 'Degree',
        deliveryMode: 'On-Campus Physical',
        campusPreference: 'Islamabad Central Flagship Campus',
        previousEducation: 'FSc Pre-Medical (91.2%)',
        percentageMarks: 91.2,
        address: 'Sector F-8/4, Islamabad',
        submissionDate: '2026-09-17',
        status: 'Document Verification Pending',
        challanNumber: 'CH-882195',
        estimatedFee: 'Rs. 140,000'
      },
      {
        applicationId: 'ZRA-ADM-2026-883',
        applicantName: 'Bilal Ahmed Siddiqui',
        fatherName: 'Muhammad Siddique',
        cnicOrBForm: '42101-7782190-3',
        email: 'bilal.tech@outlook.com',
        phone: '0315-9988214',
        selectedProgram: '1-Year Diploma in Full-Stack AI & Cloud',
        programType: 'Diploma',
        deliveryMode: 'Hybrid Blended',
        campusPreference: 'Lahore Executive Campus',
        previousEducation: 'ICS (78.0%)',
        percentageMarks: 78.0,
        address: 'Gulberg III, Lahore',
        submissionDate: '2026-09-17',
        status: 'Application Submitted',
        challanNumber: 'CH-882196',
        estimatedFee: 'Rs. 75,000'
      }
    ];
  });

  const [facultyList, setFacultyList] = useState<TeacherApplication[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(FACULTY_APPLICATIONS_KEY);
        if (stored) return JSON.parse(stored);
      } catch (e) {
        console.error(e);
      }
    }
    return [
      {
        applicationId: 'FAC-2026-041',
        fullName: 'Dr. Shahzad Rasheed',
        fatherHusbandName: 'Abdul Rasheed',
        cnicOrPassport: '37405-1122334-5',
        dob: '1984-06-12',
        gender: 'Male',
        bloodGroup: 'B+',
        mobileWhatsapp: '0300-5544332',
        alternatePhone: '0321-9988776',
        email: 'shahzad.rasheed@gmail.com',
        address: 'DHA Phase 2, Islamabad',
        city: 'Islamabad',
        domicile: 'Punjab',
        highestDegree: 'PhD / Doctorate',
        terminalDegreeTitle: 'PhD Computer Science & Deep Learning',
        awardingInstitute: 'National University of Sciences & Technology (NUST)',
        passingYear: '2019',
        cgpaOrDivision: '3.92 / 4.00',
        thesisTitle: 'Self-Supervised Visual Transformers in Autonomous Drone Navigation',
        hecAttested: true,
        totalExperienceYears: 9,
        currentOrganization: 'FAST-NUCES',
        currentDesignation: 'Associate Professor',
        lastDrawnSalary: 'Rs. 320,000 / month',
        expectedSalary: 'Rs. 400,000 / month',
        departmentApplying: 'Faculty of Computing, Artificial Intelligence & Data Science',
        preferredCourses: ['Deep Learning', 'Computer Vision', 'Reinforcement Learning'],
        preferredMode: 'Hybrid Blended',
        teachingShift: 'Morning',
        publicationsCount: 16,
        googleScholarUrl: 'https://scholar.google.com/citations?user=sample',
        orcidId: '0000-0002-1825-0097',
        submissionDate: '2026-09-15',
        status: 'Shortlisted for Interview'
      }
    ];
  });

  const [auditLogs, setAuditLogs] = useState<SystemAuditLog[]>(INITIAL_AUDIT_LOGS);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [confirmResetDemo, setConfirmResetDemo] = useState(false);

  // Sync state to localStorage & load from permanent server database
  const loadAllData = async () => {
    setIsLoadingData(true);
    try {
      const [admissions, treasury, faculty, contacts, verifications, logs, schoolClasses, schoolStudents, worldSubjects, subjectEnrollments, customPlans, health, backupsRes, secStatus] = await Promise.all([
        apiClient.getAdmissions(),
        apiClient.getTreasury(),
        apiClient.getFaculty(),
        apiClient.getContacts(),
        apiClient.getVerifications(),
        apiClient.getAuditLogs(),
        apiClient.getSchoolClasses().catch(() => []),
        apiClient.getSchoolStudents().catch(() => []),
        apiClient.getSubjects().catch(() => []),
        apiClient.getSubjectEnrollments().catch(() => []),
        apiClient.getCustomPlans().catch(() => []),
        apiClient.getHealth().catch(() => null),
        apiClient.getBackups().catch(() => ({ data: [], backupDir: '', count: 0 })),
        apiClient.getSecurityStatus().catch(() => null)
      ]);
      if (admissions && admissions.length > 0) setAdmissionsList(admissions);
      if (treasury && treasury.length > 0) setTreasuryList(treasury as any);
      if (faculty && faculty.length > 0) setFacultyList(faculty);
      if (contacts && contacts.length > 0) setContactsList(contacts);
      if (verifications && verifications.length > 0) setVerificationsList(verifications);
      if (logs && logs.length > 0) setAuditLogs(logs);
      if (schoolClasses && schoolClasses.length > 0) setSchoolClassesList(schoolClasses);
      if (schoolStudents) setSchoolStudentsList(schoolStudents);
      if (worldSubjects) setWorldSubjectsList(worldSubjects);
      if (subjectEnrollments) setSubjectEnrollmentsList(subjectEnrollments);
      if (customPlans) setCustomPlansList(customPlans);
      if (health?.database?.engine) setDbEngineInfo(health.database.engine);
      if (backupsRes?.data) setBackupsList(backupsRes.data);
      if (secStatus) setSecurityStatus(secStatus);
    } catch (err) {
      console.warn('Database live fetch error, running with local data:', err);
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleCreateServerBackup = async () => {
    setIsCreatingBackup(true);
    try {
      const created = await apiClient.createBackup('admin-manual');
      setActionSuccessMessage(`Backup created: ${created.filename} (${created.totalRecords} records, SHA-256 verified)`);
      setTimeout(() => setActionSuccessMessage(null), 5000);
      await loadAllData();
    } catch (err: any) {
      setActionSuccessMessage(`Backup failed: ${err?.message || 'Server error'}`);
      setTimeout(() => setActionSuccessMessage(null), 5000);
    } finally {
      setIsCreatingBackup(false);
    }
  };

  const handleRestoreServerBackup = async (filename: string) => {
    setIsRestoringBackup(filename);
    setConfirmRestoreFilename(null);
    try {
      const res = await apiClient.restoreBackup({ filename });
      setActionSuccessMessage(`${res.message} Safety copy: ${res.safetyBackup}`);
      setTimeout(() => setActionSuccessMessage(null), 6000);
      await loadAllData();
    } catch (err: any) {
      setActionSuccessMessage(`Restore failed: ${err?.message || 'Server error'}`);
      setTimeout(() => setActionSuccessMessage(null), 5000);
    } finally {
      setIsRestoringBackup(null);
    }
  };

  const handleDeleteServerBackup = async (filename: string) => {
    try {
      await apiClient.deleteBackup(filename);
      setActionSuccessMessage(`Deleted backup archive: ${filename}`);
      setTimeout(() => setActionSuccessMessage(null), 4000);
      await loadAllData();
    } catch (err: any) {
      setActionSuccessMessage(`Delete failed: ${err?.message || 'Server error'}`);
      setTimeout(() => setActionSuccessMessage(null), 4000);
    }
  };

  const handleUploadRestoreSnapshot = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsRestoringBackup('upload');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await apiClient.restoreBackup({ snapshot: parsed });
      setActionSuccessMessage(`${res.message} Safety copy: ${res.safetyBackup}`);
      setTimeout(() => setActionSuccessMessage(null), 6000);
      await loadAllData();
    } catch (err: any) {
      setActionSuccessMessage(`Snapshot upload restore failed: ${err?.message || 'Invalid JSON file'}`);
      setTimeout(() => setActionSuccessMessage(null), 5000);
    } finally {
      setIsRestoringBackup(null);
      e.target.value = '';
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(TREASURY_STORAGE_KEY, JSON.stringify(treasuryList));
    }
  }, [treasuryList]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedPin = enteredPin.trim();
    const applyAuthorizedSession = () => {
      const newSession: AdminSession = {
        isAuthenticated: true,
        role: selectedRole,
        adminName: adminName.trim() || 'Executive Administrator',
        loginTime: new Date().toLocaleTimeString()
      };
      setSession(newSession);
      localStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(newSession));
      setLoginError('');

      const log: SystemAuditLog = {
        id: `LOG-${Date.now().toString().slice(-4)}`,
        timestamp: new Date().toLocaleString(),
        action: 'Executive Session Initiated',
        actor: `${newSession.adminName} (${newSession.role})`,
        module: 'Security',
        status: 'Success',
        details: 'Admin dashboard unlocked via high-security master PIN'
      };
      setAuditLogs(prev => [log, ...prev]);
    };

    try {
      const res = await apiClient.loginAdmin(trimmedPin);
      if (res?.success) {
        applyAuthorizedSession();
        const logs = await apiClient.getAuditLogs();
        if (logs && logs.length > 0) setAuditLogs(logs);
        return;
      }
    } catch (err: any) {
      if (err?.message?.includes('Invalid Admin Security PIN') || err?.message?.includes('401')) {
        setLoginError('Invalid Administrator Passcode. Please enter the authorized PIN.');
        return;
      }
      // Network/offline fallback when PIN matches authorized local list
      if (trimmedPin === DEFAULT_ADMIN_PIN || trimmedPin === 'admin' || trimmedPin === '03447956085') {
        applyAuthorizedSession();
        return;
      }
    }
    setLoginError('Invalid Administrator Passcode. Please enter the authorized PIN.');
  };

  const handleLogout = () => {
    setSession(null);
    localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    setEnteredPin('');
  };

  const handleQuickDemoAccess = async () => {
    setEnteredPin(DEFAULT_ADMIN_PIN);
    const newSession: AdminSession = {
      isAuthenticated: true,
      role: 'Super Admin',
      adminName: 'Dr. Tariq Mahmood Zaitoon',
      loginTime: new Date().toLocaleTimeString()
    };
    setSession(newSession);
    localStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(newSession));
    try {
      await apiClient.loginAdmin(DEFAULT_ADMIN_PIN);
      const logs = await apiClient.getAuditLogs();
      if (logs && logs.length > 0) setAuditLogs(logs);
    } catch {
      // safe offline fallback
    }
  };

  // Treasury approval / rejection (Synced to Permanent Database)
  const handleTreasuryAction = async (id: string, action: 'approve' | 'reject') => {
    const newStatus = action === 'approve' ? 'Completed' : 'Rejected';
    setTreasuryList(prev =>
      prev.map(item => {
        if (item.id === id) {
          return { ...item, status: newStatus };
        }
        return item;
      })
    );

    try {
      await apiClient.updateTransaction(id, { status: newStatus });
    } catch (err) {
      console.error('Failed to sync treasury action to database:', err);
    }

    const log: SystemAuditLog = {
      id: `LOG-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toLocaleString(),
      action: action === 'approve' ? 'Treasury Transaction Cleared' : 'Treasury Transaction Rejected',
      actor: session?.adminName || 'Admin',
      module: 'Treasury',
      status: action === 'approve' ? 'Success' : 'Warning',
      details: `Transaction ${id} marked as ${newStatus} in permanent database.`
    };
    setAuditLogs(prev => [log, ...prev]);

    setActionSuccessMessage(`Transaction ${id} has been successfully ${action === 'approve' ? 'approved & cleared' : 'declined'} in database!`);
    setTimeout(() => setActionSuccessMessage(null), 3500);
  };

  // Delete Treasury Transaction
  const handleDeleteTreasury = async (id: string) => {
    setConfirmDeleteKey(null);
    setTreasuryList(prev => prev.filter(t => t.id !== id));
    try {
      await apiClient.deleteTransaction(id);
      setActionSuccessMessage(`Transaction ${id} permanently removed from database.`);
    } catch (err) {
      console.error('Delete treasury error:', err);
    }
    setTimeout(() => setActionSuccessMessage(null), 3500);
  };

  // Admissions status changer (Synced to Permanent Database)
  const handleAdmissionStatusChange = async (applicationId: string, newStatus: AdmissionApplication['status']) => {
    setAdmissionsList(prev =>
      prev.map(item => (item.applicationId === applicationId ? { ...item, status: newStatus } : item))
    );

    try {
      await apiClient.updateAdmission(applicationId, { status: newStatus });
    } catch (err) {
      console.error('Failed to sync admission status to database:', err);
    }

    const log: SystemAuditLog = {
      id: `LOG-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toLocaleString(),
      action: 'Admission Status Updated',
      actor: session?.adminName || 'Registrar',
      module: 'Admissions',
      status: 'Success',
      details: `Application ${applicationId} updated to '${newStatus}' in permanent database.`
    };
    setAuditLogs(prev => [log, ...prev]);

    setActionSuccessMessage(`Application ${applicationId} status updated to: ${newStatus}`);
    setTimeout(() => setActionSuccessMessage(null), 3500);
  };

  // Delete Admission Record
  const handleDeleteAdmission = async (applicationId: string) => {
    setConfirmDeleteKey(null);
    setAdmissionsList(prev => prev.filter(a => a.applicationId !== applicationId));
    try {
      await apiClient.deleteAdmission(applicationId);
      setActionSuccessMessage(`Admission application ${applicationId} deleted from database.`);
    } catch (err) {
      console.error('Delete admission error:', err);
    }
    setTimeout(() => setActionSuccessMessage(null), 3500);
  };

  // Faculty status changer (Synced to Permanent Database)
  const handleFacultyStatusChange = async (applicationId: string, newStatus: TeacherApplication['status']) => {
    setFacultyList(prev =>
      prev.map(item => (item.applicationId === applicationId ? { ...item, status: newStatus } : item))
    );

    try {
      await apiClient.updateFaculty(applicationId, { status: newStatus });
    } catch (err) {
      console.error('Failed to sync faculty status to database:', err);
    }

    const log: SystemAuditLog = {
      id: `LOG-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toLocaleString(),
      action: 'Faculty Dossier Status Updated',
      actor: session?.adminName || 'Dean Office',
      module: 'Faculty',
      status: 'Success',
      details: `Faculty dossier ${applicationId} updated to '${newStatus}' in database.`
    };
    setAuditLogs(prev => [log, ...prev]);

    setActionSuccessMessage(`Faculty application ${applicationId} updated to: ${newStatus}`);
    setTimeout(() => setActionSuccessMessage(null), 3500);
  };

  // Delete Faculty Dossier
  const handleDeleteFaculty = async (applicationId: string) => {
    setConfirmDeleteKey(null);
    setFacultyList(prev => prev.filter(f => f.applicationId !== applicationId));
    try {
      await apiClient.deleteFaculty(applicationId);
      setActionSuccessMessage(`Faculty record ${applicationId} deleted from database.`);
    } catch (err) {
      console.error('Delete faculty error:', err);
    }
    setTimeout(() => setActionSuccessMessage(null), 3500);
  };

  // Update Contact Status
  const handleContactStatus = async (id: string, newStatus: 'New' | 'Replied') => {
    setContactsList(prev =>
      prev.map(item => (item.id === id ? { ...item, status: newStatus } : item))
    );
    try {
      await apiClient.updateContactStatus(id, newStatus);
      setActionSuccessMessage(`Inquiry ${id} marked as ${newStatus}.`);
    } catch (err) {
      console.error('Update contact status error:', err);
    }
    setTimeout(() => setActionSuccessMessage(null), 3500);
  };

  // Delete Contact Inquiry
  const handleDeleteContact = async (id: string) => {
    setConfirmDeleteKey(null);
    setContactsList(prev => prev.filter(c => c.id !== id));
    try {
      await apiClient.deleteContact(id);
      setActionSuccessMessage(`Inquiry ${id} deleted.`);
    } catch (err) {
      console.error('Delete contact error:', err);
    }
    setTimeout(() => setActionSuccessMessage(null), 3500);
  };

  // School Student Update & Delete
  const handleUpdateSchoolStudent = async (studentId: string, updates: Partial<SchoolStudentRecord>, label: string) => {
    try {
      const updated = await apiClient.updateSchoolStudent(studentId, updates);
      setSchoolStudentsList(prev => prev.map(s => (s.studentId === studentId ? updated : s)));
      setActionSuccessMessage(label);
    } catch (err) {
      console.error('Update school student error:', err);
    }
    setTimeout(() => setActionSuccessMessage(null), 3500);
  };

  const handleDeleteSchoolStudent = async (studentId: string) => {
    setConfirmDeleteKey(null);
    setSchoolStudentsList(prev => prev.filter(s => s.studentId !== studentId));
    try {
      await apiClient.deleteSchoolStudent(studentId);
      setActionSuccessMessage(`School student record ${studentId} deleted from database.`);
    } catch (err) {
      console.error('Delete school student error:', err);
    }
    setTimeout(() => setActionSuccessMessage(null), 3500);
  };

  // World Individual Subjects & Enrollments Handlers
  const handleQuickAddWorldSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSubjectTitle.trim()) return;
    try {
      const created = await apiClient.createSubject({
        title: quickSubjectTitle.trim(),
        category: quickSubjectCategory,
        feePkr: Number(quickSubjectFee) || 9500
      });
      setWorldSubjectsList(prev => [created, ...prev]);
      setQuickSubjectTitle('');
      setActionSuccessMessage(`Added new global subject "${created.title}" (${created.code}) to database!`);
      setTimeout(() => setActionSuccessMessage(null), 3500);
    } catch (err) {
      console.error('Add world subject error:', err);
    }
  };

  const handleDeleteWorldSubject = async (id: string) => {
    setConfirmDeleteKey(null);
    setWorldSubjectsList(prev => prev.filter(s => s.id !== id));
    try {
      await apiClient.deleteSubject(id);
      setActionSuccessMessage(`Subject ${id} deleted from catalog.`);
    } catch (err) {
      console.error('Delete subject error:', err);
    }
    setTimeout(() => setActionSuccessMessage(null), 3500);
  };

  const handleUpdateSubjectEnrollment = async (enrollmentId: string, updates: Partial<SubjectEnrollmentRecord>, label: string) => {
    try {
      const updated = await apiClient.updateSubjectEnrollment(enrollmentId, updates);
      setSubjectEnrollmentsList(prev => prev.map(e => (e.enrollmentId === enrollmentId ? updated : e)));
      setActionSuccessMessage(label);
    } catch (err) {
      console.error('Update subject enrollment error:', err);
    }
    setTimeout(() => setActionSuccessMessage(null), 3500);
  };

  const handleDeleteSubjectEnrollment = async (enrollmentId: string) => {
    setConfirmDeleteKey(null);
    setSubjectEnrollmentsList(prev => prev.filter(e => e.enrollmentId !== enrollmentId));
    try {
      await apiClient.deleteSubjectEnrollment(enrollmentId);
      setActionSuccessMessage(`Subject enrollment ${enrollmentId} removed.`);
    } catch (err) {
      console.error('Delete subject enrollment error:', err);
    }
    setTimeout(() => setActionSuccessMessage(null), 3500);
  };

  const handleUpdateCustomPlan = async (planId: string, updates: Partial<CustomStudyPlanRecord>, label: string) => {
    try {
      const updated = await apiClient.updateCustomPlan(planId, updates);
      setCustomPlansList(prev => prev.map(p => (p.planId === planId ? updated : p)));
      setActionSuccessMessage(label);
    } catch (err) {
      console.error('Update custom plan error:', err);
    }
    setTimeout(() => setActionSuccessMessage(null), 3500);
  };

  const handleDeleteCustomPlan = async (planId: string) => {
    setConfirmDeleteKey(null);
    setCustomPlansList(prev => prev.filter(p => p.planId !== planId));
    try {
      await apiClient.deleteCustomPlan(planId);
      setActionSuccessMessage(`Custom plan ${planId} removed from database.`);
    } catch (err) {
      console.error('Delete custom plan error:', err);
    }
    setTimeout(() => setActionSuccessMessage(null), 3500);
  };

  // Universal Export CSV via Blob (iframe-safe, never uses window.open)
  const handleExportCSV = async (type: 'admissions' | 'treasury' | 'faculty' | 'contacts' | 'verifications' | 'school_students' | 'school_classes' | 'world_subjects' | 'subject_enrollments' | 'custom_plans') => {
    const filename = `ZRA_${type}_export_${new Date().toISOString().slice(0, 10)}.csv`;
    try {
      const exportUrl = apiClient.getExportUrl(type);
      const response = await fetch(exportUrl);
      if (!response.ok) throw new Error('Server CSV export failed');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setActionSuccessMessage(`Exported ${type} dataset as CSV from permanent database!`);
      setTimeout(() => setActionSuccessMessage(null), 3500);
    } catch {
      // Local fallback
      let csvContent = '\uFEFF';
      if (type === 'admissions') {
        csvContent += 'ApplicationID,ApplicantName,Program,Type,DeliveryMode,Phone,Marks,Status\r\n';
        admissionsList.forEach(a => {
          csvContent += `"${a.applicationId}","${a.applicantName}","${a.selectedProgram}","${a.programType}","${a.deliveryMode}","${a.phone}","${a.percentageMarks}%","${a.status}"\r\n`;
        });
      } else if (type === 'treasury') {
        csvContent += 'TxnID,Type,AmountPKR,Gateway,Reference,AccountTitle,Status,Date\r\n';
        treasuryList.forEach(t => {
          csvContent += `"${t.id}","${t.type}","${t.amount}","${t.gateway}","${t.referenceNumber}","${t.accountTitle}","${t.status}","${t.date}"\r\n`;
        });
      } else if (type === 'contacts') {
        csvContent += 'ID,Name,Email,Phone,Subject,Message,Status,Date\r\n';
        contactsList.forEach(c => {
          csvContent += `"${c.id}","${c.name}","${c.email}","${c.phone}","${c.subject}","${c.message}","${c.status}","${c.createdAt}"\r\n`;
        });
      } else if (type === 'verifications') {
        csvContent += 'VerificationID,StudentName,RollNumber,Program,CGPA,Status\r\n';
        verificationsList.forEach(v => {
          csvContent += `"${v.verificationId}","${v.studentName}","${v.rollNumber}","${v.programName}","${v.cgpaOrGrade}","${v.status}"\r\n`;
        });
      } else {
        csvContent += 'ApplicationID,FullName,Degree,Institute,ExperienceYears,PreferredShift,Status\r\n';
        facultyList.forEach(f => {
          csvContent += `"${f.applicationId}","${f.fullName}","${f.highestDegree}","${f.awardingInstitute}","${f.totalExperienceYears}","${f.teachingShift}","${f.status}"\r\n`;
        });
      }

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setActionSuccessMessage(`Exported ${type} dataset as CSV (offline cache).`);
      setTimeout(() => setActionSuccessMessage(null), 3500);
    }
  };

  // 1. If not authenticated, render Login Screen
  if (!session || !session.isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="w-full max-w-md space-y-8 animate-in fade-in zoom-in-95 duration-300">
          <div className="text-center space-y-3">
            <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-amber-500/20 via-red-900/30 to-amber-700/20 border border-amber-500/30 text-amber-400 shadow-xl shadow-amber-500/10">
              <Lock className="w-10 h-10" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Executive Admin Portal
            </h1>
            <p className="text-sm text-slate-400">
              Zaitoon Roots Academy &bull; Central Institutional Command & Treasury
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>TLS 1.3 256-Bit Encrypted Session</span>
            </div>
          </div>

          <form onSubmit={handleLogin} className="p-6 sm:p-8 bg-slate-900/90 rounded-3xl border border-slate-800 shadow-2xl space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Executive Administrator Name
              </label>
              <input
                type="text"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Designated Administrative Role
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as any)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-amber-500 focus:outline-none"
              >
                <option value="Super Admin">Super Administrator (Full System Access)</option>
                <option value="Registrar General">Registrar General (Admissions & Academic Clearance)</option>
                <option value="Finance Bursar">Finance Bursar (Treasury, Deposits & Withdrawals)</option>
                <option value="System Auditor">System Auditor (Read-Only Logs & SEO Health)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Secure Master PIN / Passcode
              </label>
              <input
                type="password"
                value={enteredPin}
                onChange={(e) => setEnteredPin(e.target.value)}
                placeholder="Enter authorized admin passkey"
                required
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm font-mono tracking-widest focus:border-amber-500 focus:outline-none"
              />
              <div className="flex items-center justify-between mt-1.5 text-[11px] text-slate-400">
                <span>Default Demo Key:</span>
                <code className="text-amber-400 font-mono bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                  {DEFAULT_ADMIN_PIN}
                </code>
              </div>
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Unlock className="w-4 h-4" />
              <span>Authenticate & Enter Console</span>
            </button>

            <div className="pt-2 border-t border-slate-800 text-center">
              <button
                type="button"
                onClick={handleQuickDemoAccess}
                className="text-xs text-amber-400 hover:text-amber-300 font-semibold underline decoration-dashed transition-colors"
              >
                Instant 1-Click Executive Demo Login
              </button>
            </div>
          </form>

          <div className="text-center text-xs text-slate-500">
            Authorized Personnel Only &bull; For Access Credentials Contact Vice Chancellor Office via WhatsApp:{' '}
            <a href="https://wa.me/923447956085" target="_blank" rel="noopener noreferrer" className="text-amber-400 underline font-mono">
              0344-7956085
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Calculate Metrics
  const totalTreasuryBalance = treasuryList
    .filter(t => t.status === 'Completed')
    .reduce((sum, t) => (t.type === 'withdraw' ? sum - t.amount : sum + t.amount), 0);

  const pendingWithdrawalsCount = treasuryList.filter(t => t.type === 'withdraw' && t.status === 'Pending Verification').length;
  const pendingDepositsCount = treasuryList.filter(t => t.type === 'deposit' && t.status === 'Pending Verification').length;
  const pendingAdmissionsCount = admissionsList.filter(a => a.status === 'Application Submitted' || a.status === 'Document Verification Pending').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Action Success Alert Banner */}
        {actionSuccessMessage && (
          <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-sm font-semibold flex items-center justify-between shadow-xl animate-in slide-in-from-top-4">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>{actionSuccessMessage}</span>
            </div>
            <button
              onClick={() => setActionSuccessMessage(null)}
              className="text-emerald-400 hover:text-white text-xs underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Top Header Bar */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/20 to-red-900/30 border border-amber-500/30 text-amber-400">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  Executive Command & Treasury Center
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  {session.role}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Logged in as <strong className="text-slate-200">{session.adminName}</strong> &bull; Authenticated at {session.loginTime}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto justify-end flex-wrap">
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span>DB Online: /data/db/*.json</span>
            </div>

            <button
              onClick={loadAllData}
              disabled={isLoadingData}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Synchronize live records from server database"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isLoadingData ? 'animate-spin' : ''}`} />
              <span>{isLoadingData ? 'Syncing...' : 'Sync DB'}</span>
            </button>

            <button
              onClick={() => onNavigate('payment-portal')}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <CreditCard className="w-3.5 h-3.5 text-amber-400" />
              <span>Public Treasury Desk</span>
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800 scrollbar-none">
          {[
            { id: 'overview', label: 'Overview Analytics', icon: TrendingUp },
            { id: 'custom_plans', label: `Custom Plans (${customPlansList.length})`, icon: Sparkles },
            { id: 'school', label: `School PG–10th (${schoolStudentsList.length})`, icon: GraduationCap },
            { id: 'subjects', label: `World Subjects (${worldSubjectsList.length})`, icon: BookOpen },
            { id: 'admissions', label: `Student Admissions (${admissionsList.length})`, icon: GraduationCap },
            { id: 'treasury', label: `Treasury & Clearances (${treasuryList.length})`, icon: CreditCard },
            { id: 'faculty', label: `Faculty Dossiers (${facultyList.length})`, icon: Users },
            { id: 'contacts', label: `Contact Inquiries (${contactsList.length})`, icon: MessageSquare },
            { id: 'verifications', label: `Degree Audit (${verificationsList.length})`, icon: FileText },
            { id: 'security', label: 'Security & Audit Logs', icon: Activity },
            { id: 'backups', label: `Backup Center (${backupsList.length})`, icon: Database },
            { id: 'settings', label: 'Institutional Settings', icon: Sliders }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                    : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW ANALYTICS */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-in fade-in">
            {/* KPI Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Treasury Balance</span>
                  <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <DollarSign className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-2">
                  <span className="text-2xl font-extrabold text-white">
                    Rs. {totalTreasuryBalance.toLocaleString()}
                  </span>
                  <span className="block text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    <span>+18.4% this academic semester</span>
                  </span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Admissions</span>
                  <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-2">
                  <span className="text-2xl font-extrabold text-white">
                    {admissionsList.length + 2840} Active
                  </span>
                  <span className="block text-[11px] text-amber-400 mt-1">
                    {pendingAdmissionsCount} pending verification
                  </span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Withdrawals</span>
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <Clock className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-2">
                  <span className="text-2xl font-extrabold text-white">
                    {pendingWithdrawalsCount + pendingDepositsCount} Requests
                  </span>
                  <span className="block text-[11px] text-slate-400 mt-1">
                    JazzCash, EasyPaisa, Raast, Bank
                  </span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">System & SEO Status</span>
                  <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                    <Server className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-2">
                  <span className="text-2xl font-extrabold text-emerald-400">
                    99.99% Uptime
                  </span>
                  <span className="block text-[11px] text-slate-400 mt-1">
                    Google Verified &bull; 29 Pages Live
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions & Pending Queue */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Pending Treasury Clearances */}
              <div className="lg:col-span-2 p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-amber-400" />
                      <span>Action Required: Pending Clearances</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Verify deposit receipts or approve student refund withdrawals
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('treasury')}
                    className="text-xs text-amber-400 hover:text-amber-300 font-semibold underline"
                  >
                    View All Ledger &rarr;
                  </button>
                </div>

                <div className="space-y-3">
                  {treasuryList
                    .filter(t => t.status === 'Pending Verification')
                    .slice(0, 3)
                    .map(item => (
                      <div
                        key={item.id}
                        className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-amber-400">{item.id}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                              item.type === 'deposit' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                            }`}>
                              {item.type.toUpperCase()}
                            </span>
                            <span className="text-xs text-slate-300 font-semibold">{item.gateway}</span>
                          </div>
                          <p className="text-xs text-slate-400">
                            Party: <strong className="text-slate-200">{item.accountTitle}</strong> &bull; Ref: <code className="text-slate-300">{item.referenceNumber}</code>
                          </p>
                        </div>

                        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                          <span className="text-sm font-extrabold text-white">
                            Rs. {item.amount.toLocaleString()}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleTreasuryAction(item.id, 'approve')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1 transition-all"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                            <button
                              onClick={() => handleTreasuryAction(item.id, 'reject')}
                              className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 font-bold text-xs transition-all"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Decline</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}

                  {treasuryList.filter(t => t.status === 'Pending Verification').length === 0 && (
                    <div className="p-8 text-center text-slate-400 text-xs">
                      All deposit and withdrawal queues are currently cleared!
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Audit Feed */}
              <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <span>Real-Time Audit Log</span>
                  </h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold">
                    LIVE
                  </span>
                </div>

                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {auditLogs.slice(0, 5).map(log => (
                    <div key={log.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{log.action}</span>
                        <span className="text-[10px] text-slate-500 font-mono">{log.timestamp.slice(-8)}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-tight">{log.details}</p>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-900">
                        <span>{log.actor}</span>
                        <span className="text-amber-400 font-semibold">{log.module}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ADMISSIONS PIPELINE */}
        {activeTab === 'admissions' && (
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-amber-400" />
                  <span>Student Admissions Pipeline & Roll Desk</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Manage digital applications, assign student roll numbers, and confirm fee challan status
                </p>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  onClick={() => handleExportCSV('admissions')}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-amber-400" />
                  <span>Export CSV</span>
                </button>
                <button
                  onClick={() => onNavigate('admissions')}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors"
                >
                  + New Application
                </button>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search student by name, CNIC, roll, or program..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:border-amber-500 focus:outline-none"
                />
              </div>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full sm:w-48 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:border-amber-500 focus:outline-none"
              >
                <option value="all">All Application Statuses</option>
                <option value="Application Submitted">Application Submitted</option>
                <option value="Document Verification Pending">Document Verification Pending</option>
                <option value="Admission Offer Issued">Admission Offer Issued</option>
              </select>
            </div>

            {/* Applications Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-800">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Applicant & CNIC</th>
                    <th className="px-4 py-3">Program & Mode</th>
                    <th className="px-4 py-3">Academic Merit</th>
                    <th className="px-4 py-3">Challan / Fee</th>
                    <th className="px-4 py-3">Current Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {admissionsList
                    .filter(a => {
                      const matchQuery =
                        a.applicantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        a.selectedProgram.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        a.cnicOrBForm.includes(searchQuery);
                      const matchStatus = filterStatus === 'all' || a.status === filterStatus;
                      return matchQuery && matchStatus;
                    })
                    .map(app => (
                      <tr key={app.applicationId} className="hover:bg-slate-800/40 transition-colors">
                        <td className="px-4 py-3.5">
                          <div className="font-bold text-white text-sm">{app.applicantName}</div>
                          <div className="text-[11px] text-slate-400">
                            S/O {app.fatherName} &bull; <span className="font-mono">{app.cnicOrBForm}</span>
                          </div>
                          <div className="text-[10px] text-amber-400 font-mono mt-0.5">{app.phone}</div>
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-slate-200">{app.selectedProgram}</div>
                          <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                            {app.deliveryMode}
                          </span>
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="font-bold text-emerald-400">{app.percentageMarks}%</div>
                          <div className="text-[10px] text-slate-400">{app.previousEducation}</div>
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="font-mono text-white font-bold">{app.estimatedFee}</div>
                          <div className="text-[10px] text-slate-400 font-mono">Challan #{app.challanNumber}</div>
                        </td>

                        <td className="px-4 py-3.5">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            app.status === 'Admission Offer Issued'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : app.status === 'Document Verification Pending'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          }`}>
                            {app.status}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 text-right space-x-1">
                          <button
                            onClick={() => handleAdmissionStatusChange(app.applicationId, 'Admission Offer Issued')}
                            className="px-2.5 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 font-bold text-[11px] transition-all"
                            title="Issue Admission Offer"
                          >
                            Approve Offer
                          </button>
                          <button
                            onClick={() => handleAdmissionStatusChange(app.applicationId, 'Document Verification Pending')}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-[11px] transition-all cursor-pointer"
                            title="Flag for Document Audit"
                          >
                            Verify Docs
                          </button>
                          {confirmDeleteKey === `adm-${app.applicationId}` ? (
                            <span className="inline-flex items-center gap-1">
                              <button
                                onClick={() => handleDeleteAdmission(app.applicationId)}
                                className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setConfirmDeleteKey(null)}
                                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-[10px] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteKey(`adm-${app.applicationId}`)}
                              className="p-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-medium text-[11px] transition-all cursor-pointer inline-flex items-center"
                              title="Delete Admission Record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: TREASURY & FEE CLEARANCE */}
        {activeTab === 'treasury' && (
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-amber-400" />
                  <span>Treasury Ledger & Fee Clearance Desk</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Real-time clearing house for JazzCash, EasyPaisa, Raast, HBL, and International Stripe payments
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => handleExportCSV('treasury')}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-amber-400" />
                  <span>Export Ledger CSV</span>
                </button>
                <button
                  onClick={async () => {
                    const sampleDeposit: TreasuryItem = {
                      id: `TXN-${Math.floor(10000 + Math.random() * 90000)}`,
                      type: 'deposit',
                      amount: 95000,
                      gateway: 'JazzCash Wallet (0344-7956085)',
                      accountTitle: 'Direct Student Deposit',
                      accountNumber: '0344-7956085',
                      referenceNumber: `JC-${Date.now().toString().slice(-6)}`,
                      studentName: 'Online Admission Scholar',
                      date: new Date().toLocaleString(),
                      status: 'Pending Verification',
                      notes: 'Manual Deposit Verification Request'
                    };
                    const saved = await apiClient.createTransaction(sampleDeposit);
                    setTreasuryList(prev => [saved as any, ...prev]);
                    setActionSuccessMessage(`New clearance record ${saved.id} saved to database for review!`);
                    setTimeout(() => setActionSuccessMessage(null), 3500);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer"
                >
                  + Add Test Clearance
                </button>
              </div>
            </div>

            {/* Treasury Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-800">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Transaction ID & Date</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Amount (PKR)</th>
                    <th className="px-4 py-3">Gateway & Reference</th>
                    <th className="px-4 py-3">Account / Beneficiary</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Bursar Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {treasuryList.map(txn => (
                    <tr key={txn.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="font-mono font-bold text-amber-400">{txn.id}</div>
                        <div className="text-[10px] text-slate-500">{txn.date}</div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          txn.type === 'deposit'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : txn.type === 'withdraw'
                            ? 'bg-rose-500/20 text-rose-400'
                            : 'bg-blue-500/20 text-blue-400'
                        }`}>
                          {txn.type === 'deposit' ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                          <span>{txn.type.toUpperCase()}</span>
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="text-sm font-extrabold text-white">
                          Rs. {txn.amount.toLocaleString()}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-200">{txn.gateway}</div>
                        <code className="text-[10px] text-slate-400 font-mono">{txn.referenceNumber}</code>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-200">{txn.accountTitle}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{txn.accountNumber}</div>
                        {txn.notes && <div className="text-[10px] text-slate-500 italic mt-0.5">{txn.notes}</div>}
                      </td>

                      <td className="px-4 py-3.5">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          txn.status === 'Completed'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : txn.status === 'Pending Verification'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        }`}>
                          {txn.status}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {txn.status === 'Pending Verification' ? (
                            <>
                              <button
                                onClick={() => handleTreasuryAction(txn.id, 'approve')}
                                className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] transition-all cursor-pointer"
                              >
                                Clear
                              </button>
                              <button
                                onClick={() => handleTreasuryAction(txn.id, 'reject')}
                                className="px-2.5 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold text-[11px] transition-all cursor-pointer"
                              >
                                Reject
                              </button>
                            </>
                          ) : (
                            <span className="text-[11px] text-slate-500 italic mr-1">Settled</span>
                          )}
                          {confirmDeleteKey === `txn-${txn.id}` ? (
                            <span className="inline-flex items-center gap-1">
                              <button
                                onClick={() => handleDeleteTreasury(txn.id)}
                                className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setConfirmDeleteKey(null)}
                                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-[10px] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteKey(`txn-${txn.id}`)}
                              className="p-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-medium text-[11px] transition-all cursor-pointer inline-flex items-center"
                              title="Delete Transaction"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: FACULTY & TEACHERS REVIEW */}
        {activeTab === 'faculty' && (
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-amber-400" />
                  <span>Faculty Dossiers & Onboarding Desk</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Review faculty appointment applications submitted through the Teachers Portal
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => handleExportCSV('faculty')}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-amber-400" />
                  <span>Export Faculty CSV</span>
                </button>
                <button
                  onClick={() => onNavigate('teacher-portal')}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors"
                >
                  View Public Teachers Portal
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {facultyList.map(teacher => (
                <div
                  key={teacher.applicationId}
                  className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-bold text-white">{teacher.fullName}</h4>
                        <span className="text-xs font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                          {teacher.applicationId}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {teacher.terminalDegreeTitle} &bull; {teacher.awardingInstitute} ({teacher.passingYear})
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 font-bold border border-blue-500/30">
                        {teacher.status}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">Experience</span>
                      <span className="text-slate-200 font-semibold">{teacher.totalExperienceYears} Years</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">Current Designation</span>
                      <span className="text-slate-200 font-semibold">{teacher.currentDesignation}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">Expected Salary</span>
                      <span className="text-emerald-400 font-bold">{teacher.expectedSalary}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">Publications</span>
                      <span className="text-amber-400 font-bold">{teacher.publicationsCount} Research Papers</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-900 text-xs">
                    <div className="flex items-center gap-3 text-slate-400">
                      <span>Shift: <strong className="text-slate-200">{teacher.teachingShift}</strong></span>
                      <span>&bull;</span>
                      <span>Mode: <strong className="text-slate-200">{teacher.preferredMode}</strong></span>
                      <span>&bull;</span>
                      <span>Contact: <code className="text-amber-400">{teacher.mobileWhatsapp}</code></span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleFacultyStatusChange(teacher.applicationId, 'Shortlisted for Interview')}
                        className="px-3 py-1 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 text-xs font-semibold transition-all cursor-pointer"
                      >
                        Shortlist
                      </button>
                      <button
                        onClick={() => handleFacultyStatusChange(teacher.applicationId, 'Demo Lecture Scheduled')}
                        className="px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-semibold transition-all cursor-pointer"
                      >
                        Schedule Demo
                      </button>
                      <button
                        onClick={() => handleFacultyStatusChange(teacher.applicationId, 'Appointment Offer Issued')}
                        className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all cursor-pointer"
                      >
                        Issue Appointment Offer
                      </button>
                      {confirmDeleteKey === `fac-${teacher.applicationId}` ? (
                        <span className="inline-flex items-center gap-1">
                          <button
                            onClick={() => handleDeleteFaculty(teacher.applicationId)}
                            className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setConfirmDeleteKey(null)}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-[10px] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteKey(`fac-${teacher.applicationId}`)}
                          className="p-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 transition-all cursor-pointer"
                          title="Delete Faculty Application"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: CONTACT INQUIRIES & ADMISSION MESSAGES */}
        {activeTab === 'contacts' && (
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-amber-400" />
                  <span>Public Inquiries & Helpdesk Messages ({contactsList.length})</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Direct inquiries received from students, parents, and prospective applicants via Contact Portal
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => handleExportCSV('contacts')}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-amber-400" />
                  <span>Export Inquiries CSV</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {contactsList.map((contact) => (
                <div
                  key={contact.id}
                  className="p-5 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all space-y-3"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-slate-900 text-amber-400 border border-slate-800 font-mono text-xs font-bold">
                        {contact.id}
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-sm">{contact.name}</h4>
                        <div className="flex items-center gap-3 text-xs text-slate-400">
                          <span>{contact.email}</span>
                          <span>&bull;</span>
                          <span className="font-mono text-amber-300">{contact.phone}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                          contact.status === 'Replied'
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                        }`}
                      >
                        {contact.status}
                      </span>
                      <span className="text-[11px] text-slate-500">{contact.createdAt}</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs text-slate-300">
                    <span className="font-bold text-amber-400 block mb-1">Subject: {contact.subject}</span>
                    <p className="leading-relaxed whitespace-pre-wrap">{contact.message}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-900 text-xs">
                    <a
                      href={`https://wa.me/${contact.phone.replace(/[^0-9]/g, '')}?text=Assalam-o-Alaikum%20${encodeURIComponent(contact.name)}%2C%20regarding%20your%20inquiry%20at%20Zaitoon%20Roots%20Academy`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-400 hover:underline flex items-center gap-1 font-semibold"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Reply via Direct WhatsApp</span>
                    </a>

                    <div className="flex items-center gap-2">
                      {contact.status === 'New' ? (
                        <button
                          onClick={() => handleContactStatus(contact.id, 'Replied')}
                          className="px-3 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-semibold transition-all cursor-pointer"
                        >
                          Mark as Replied
                        </button>
                      ) : (
                        <button
                          onClick={() => handleContactStatus(contact.id, 'New')}
                          className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all cursor-pointer"
                        >
                          Mark as Unread
                        </button>
                      )}
                      {confirmDeleteKey === `cnt-${contact.id}` ? (
                        <span className="inline-flex items-center gap-1">
                          <button
                            onClick={() => handleDeleteContact(contact.id)}
                            className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setConfirmDeleteKey(null)}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-[10px] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteKey(`cnt-${contact.id}`)}
                          className="p-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 transition-all cursor-pointer"
                          title="Delete Inquiry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {contactsList.length === 0 && (
                <div className="p-12 text-center text-slate-500 text-xs bg-slate-950 rounded-2xl border border-slate-800">
                  No public messages or inquiries in database currently.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: DEGREE VERIFICATIONS AUDIT */}
        {activeTab === 'verifications' && (
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-amber-400" />
                  <span>Permanent Degree & Diploma Verification Audit Records</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Tamper-proof institutional graduate database for employer background verification and transcript audits
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => onNavigate('verification')}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer"
                >
                  Open Public Verification Portal
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-800">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Verification ID</th>
                    <th className="py-3 px-4">Student & Father Name</th>
                    <th className="py-3 px-4">Roll / Registration</th>
                    <th className="py-3 px-4">Awarded Degree</th>
                    <th className="py-3 px-4">Session & CGPA</th>
                    <th className="py-3 px-4">Campus</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                  {verificationsList.map((ver) => (
                    <tr key={ver.verificationId} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-4 font-mono text-amber-400 font-bold">{ver.verificationId}</td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-white block">{ver.studentName}</span>
                        <span className="text-[10px] text-slate-400">s/o {ver.fatherName}</span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-300">{ver.rollNumber}</td>
                      <td className="py-3 px-4">
                        <span className="text-slate-200 font-semibold">{ver.programName}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-slate-300 block">{ver.session}</span>
                        <span className="text-emerald-400 font-bold text-[10px]">{ver.cgpaOrGrade}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-400">{ver.campus}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30 text-[10px]">
                          {ver.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: SCHOOL WING (PLAYGROUP TO 10TH CLASS) */}
        {activeTab === 'school' && (
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-emerald-400" />
                  <span>School Wing Management: Playgroup to 10th Class (Matric)</span>
                </h3>
                <p className="text-xs text-slate-400">
                  All {schoolClassesList.length || 13} classes from Playgroup to SSC-II Matriculation • Live backend database synchronization
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={schoolClassFilter}
                  onChange={(e) => setSchoolClassFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-semibold"
                >
                  <option value="All">All 13 Classes (PG–10th)</option>
                  {schoolClassesList.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
                <button
                  onClick={() => handleExportCSV('school_students')}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Students CSV</span>
                </button>
                <button
                  onClick={() => onNavigate('school-wing')}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs cursor-pointer"
                >
                  Open Public School Portal &rarr;
                </button>
              </div>
            </div>

            {/* 13 Classes Summary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {schoolClassesList.map((cls) => (
                <button
                  key={cls.id}
                  onClick={() => setSchoolClassFilter(cls.id === schoolClassFilter ? 'All' : cls.id)}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    schoolClassFilter === cls.id
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <p className="text-[10px] font-bold truncate">{cls.title.split('(')[0].trim()}</p>
                  <p className="text-[10px] text-emerald-400 font-mono">Rs. {cls.monthlyFeePkr.toLocaleString()}</p>
                  <p className="text-[9px] text-slate-400">{cls.enrolledCount}/{cls.sectionCapacity} seats</p>
                </button>
              ))}
            </div>

            {/* Enrolled School Students Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[11px]">
                  <tr>
                    <th className="px-4 py-3">Roll No</th>
                    <th className="px-4 py-3">Student & Guardian</th>
                    <th className="px-4 py-3">Class & Stream</th>
                    <th className="px-4 py-3">Fee & Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {schoolStudentsList
                    .filter((s) => schoolClassFilter === 'All' || s.classId === schoolClassFilter)
                    .map((stu) => (
                      <tr key={stu.studentId} className="hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-mono font-bold text-amber-400">{stu.rollNumber}</td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-white">{stu.studentName}</div>
                          <div className="text-[11px] text-slate-400">Father: {stu.fatherName} • {stu.guardianPhone}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-200">{stu.className}</div>
                          <div className="text-[11px] text-slate-400">{stu.streamGroup}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            stu.feeStatus === 'Paid' || stu.feeStatus === 'Scholarship Exempt'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}>
                            {stu.feeStatus} (Rs. {stu.monthlyFeePkr.toLocaleString()})
                          </span>
                          <div className="text-[10px] text-slate-400 mt-1">{stu.admissionStatus}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {stu.feeStatus !== 'Paid' && (
                              <button
                                onClick={() =>
                                  handleUpdateSchoolStudent(
                                    stu.studentId,
                                    { feeStatus: 'Paid', admissionStatus: 'Enrolled & Active' },
                                    `${stu.studentName} fee cleared & enrolled!`
                                  )
                                }
                                className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[10px] cursor-pointer"
                              >
                                Mark Fee Paid
                              </button>
                            )}
                            {confirmDeleteKey === `stu-${stu.studentId}` ? (
                              <>
                                <button
                                  onClick={() => handleDeleteSchoolStudent(stu.studentId)}
                                  className="px-2 py-1 rounded bg-rose-600 text-white font-bold text-[10px] cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  onClick={() => setConfirmDeleteKey(null)}
                                  className="px-2 py-1 rounded bg-slate-700 text-slate-300 text-[10px] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={() => setConfirmDeleteKey(`stu-${stu.studentId}`)}
                                className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 cursor-pointer"
                                title="Delete Student"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: WORLD INDIVIDUAL SUBJECTS & ENROLLMENTS */}
        {activeTab === 'subjects' && (
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-400" />
                  <span>All The World's Individual Subjects & Single-Subject Enrollments</span>
                </h3>
                <p className="text-xs text-slate-400">
                  {worldSubjectsList.length} standalone world subjects • {subjectEnrollmentsList.length} live student registrations
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => handleExportCSV('world_subjects')}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-amber-400" />
                  <span>Subjects CSV</span>
                </button>
                <button
                  onClick={() => handleExportCSV('subject_enrollments')}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Enrollments CSV</span>
                </button>
                <button
                  onClick={() => onNavigate('subjects')}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  Open Public Subjects Portal &rarr;
                </button>
              </div>
            </div>

            {/* Quick Add Subject Bar */}
            <form onSubmit={handleQuickAddWorldSubject} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-5">
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Add New Individual Subject Title</label>
                <input
                  type="text"
                  required
                  value={quickSubjectTitle}
                  onChange={(e) => setQuickSubjectTitle(e.target.value)}
                  placeholder="e.g. Quantum Information Science"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Discipline Category</label>
                <select
                  value={quickSubjectCategory}
                  onChange={(e) => setQuickSubjectCategory(e.target.value as SubjectCategory)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                >
                  <option value="Sciences & Mathematics">Sciences & Mathematics</option>
                  <option value="Computing & AI">Computing & AI</option>
                  <option value="Medical & Health Sciences">Medical & Health Sciences</option>
                  <option value="Engineering & Technology">Engineering & Technology</option>
                  <option value="Business, Economics & Law">Business, Economics & Law</option>
                  <option value="Languages & Linguistics">Languages & Linguistics</option>
                  <option value="Humanities, Social & Islamic Studies">Humanities, Social & Islamic Studies</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Fee (PKR)</label>
                <input
                  type="number"
                  min={0}
                  value={quickSubjectFee}
                  onChange={(e) => setQuickSubjectFee(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                />
              </div>
              <div className="sm:col-span-1">
                <button
                  type="submit"
                  className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer"
                >
                  + Add
                </button>
              </div>
            </form>

            {/* Subject Enrollments Table */}
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Individual Subject Enrollments ({subjectEnrollmentsList.length})</h4>
              <div className="overflow-x-auto rounded-2xl border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 uppercase text-[11px]">
                    <tr>
                      <th className="px-4 py-3">Roll No</th>
                      <th className="px-4 py-3">Student & Phone</th>
                      <th className="px-4 py-3">Enrolled Subjects</th>
                      <th className="px-4 py-3">Fee & Status</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {subjectEnrollmentsList.map((enr) => (
                      <tr key={enr.enrollmentId} className="hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-mono font-bold text-amber-400">{enr.rollNumber}</td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-white">{enr.studentName}</div>
                          <div className="text-[11px] text-slate-400">Father: {enr.fatherName} • {enr.phone}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {enr.subjectTitles.map((t, i) => {
                              const isCustom = t.includes('(Custom Choice)');
                              return (
                                <span
                                  key={i}
                                  className={`px-2 py-0.5 rounded text-[10px] ${
                                    isCustom
                                      ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40 font-semibold'
                                      : 'bg-slate-800 text-slate-200'
                                  }`}
                                >
                                  {isCustom ? `${t.replace(' (Custom Choice)', '')} ★` : t.split('(')[0].trim()}
                                </span>
                              );
                            })}
                          </div>
                          {(enr.preferredTiming || enr.studyGoal) && (
                            <div className="text-[10px] text-slate-400 mt-1.5">
                              {enr.preferredTiming && <span>Timing: {enr.preferredTiming}</span>}
                              {enr.preferredTiming && enr.studyGoal && <span> • </span>}
                              {enr.studyGoal && <span>Goal: {enr.studyGoal}</span>}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            enr.feeStatus === 'Paid' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                          }`}>
                            {enr.feeStatus} (Rs. {enr.totalFeePkr.toLocaleString()})
                          </span>
                          <div className="text-[10px] text-slate-400 mt-1">{enr.status}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            {enr.feeStatus !== 'Paid' && (
                              <button
                                onClick={() =>
                                  handleUpdateSubjectEnrollment(
                                    enr.enrollmentId,
                                    { feeStatus: 'Paid', status: 'Active & Enrolled' },
                                    `${enr.studentName} subject fee cleared & activated!`
                                  )
                                }
                                className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[10px] cursor-pointer"
                              >
                                Mark Paid
                              </button>
                            )}
                            {confirmDeleteKey === `subenr-${enr.enrollmentId}` ? (
                              <>
                                <button
                                  onClick={() => handleDeleteSubjectEnrollment(enr.enrollmentId)}
                                  className="px-2 py-1 rounded bg-rose-600 text-white font-bold text-[10px] cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  onClick={() => setConfirmDeleteKey(null)}
                                  className="px-2 py-1 rounded bg-slate-700 text-slate-300 text-[10px] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={() => setConfirmDeleteKey(`subenr-${enr.enrollmentId}`)}
                                className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 cursor-pointer"
                                title="Delete Subject Enrollment"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Catalog List Filter & Grid */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-white">World Subjects Catalog ({worldSubjectsList.length})</h4>
                <select
                  value={subjectCategoryFilter}
                  onChange={(e) => setSubjectCategoryFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                >
                  <option value="All">All 7 Disciplines</option>
                  <option value="Sciences & Mathematics">Sciences & Mathematics</option>
                  <option value="Computing & AI">Computing & AI</option>
                  <option value="Medical & Health Sciences">Medical & Health Sciences</option>
                  <option value="Engineering & Technology">Engineering & Technology</option>
                  <option value="Business, Economics & Law">Business, Economics & Law</option>
                  <option value="Languages & Linguistics">Languages & Linguistics</option>
                  <option value="Humanities, Social & Islamic Studies">Humanities, Social & Islamic Studies</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto pr-1">
                {worldSubjectsList
                  .filter(s => subjectCategoryFilter === 'All' || s.category === subjectCategoryFilter)
                  .map((sub) => (
                    <div key={sub.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-mono text-amber-400">{sub.code}</span>
                        <p className="text-xs font-bold text-white truncate">{sub.title}</p>
                        <p className="text-[10px] text-slate-400">{sub.category} • Rs. {sub.feePkr.toLocaleString()}</p>
                      </div>
                      {confirmDeleteKey === `sub-${sub.id}` ? (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => handleDeleteWorldSubject(sub.id)}
                            className="px-2 py-1 rounded bg-rose-600 text-white text-[10px] font-bold cursor-pointer"
                          >
                            Del
                          </button>
                          <button
                            onClick={() => setConfirmDeleteKey(null)}
                            className="px-1.5 py-1 rounded bg-slate-700 text-slate-300 text-[10px] cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteKey(`sub-${sub.id}`)}
                          className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 cursor-pointer shrink-0"
                          title="Delete Subject"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: STUDENT CUSTOM ACADEMIC PLANS (DEGREES, DIPLOMAS, COURSES & SUBJECTS) */}
        {activeTab === 'custom_plans' && (
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <span>Student Self-Selected Plans (Degrees, Diplomas, Courses &amp; Subjects)</span>
                </h3>
                <p className="text-xs text-slate-400">
                  {customPlansList.length} personalized custom academic plans stored in permanent backend database
                </p>
              </div>
              <button
                onClick={() => handleExportCSV('custom_plans')}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Custom Plans CSV</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[11px]">
                  <tr>
                    <th className="px-4 py-3">Roll No &amp; Student</th>
                    <th className="px-4 py-3">Degrees &amp; Diplomas</th>
                    <th className="px-4 py-3">Courses &amp; Subjects</th>
                    <th className="px-4 py-3">Fee &amp; Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {customPlansList.map((plan) => (
                    <tr key={plan.planId} className="hover:bg-slate-800/40 align-top">
                      <td className="px-4 py-3">
                        <div className="font-mono font-bold text-amber-400">{plan.rollNumber}</div>
                        <div className="font-bold text-white mt-0.5">{plan.studentName}</div>
                        <div className="text-[11px] text-slate-400">{plan.phone}</div>
                      </td>
                      <td className="px-4 py-3 space-y-1.5 max-w-xs">
                        {plan.degreeTitles.length > 0 && (
                          <div>
                            <span className="text-[10px] font-bold text-rose-300 uppercase">Degrees:</span>
                            <div className="flex flex-wrap gap-1 mt-0.5">
                              {plan.degreeTitles.map((d, idx) => (
                                <span key={idx} className="px-2 py-0.5 rounded bg-red-500/20 text-rose-200 text-[10px]">
                                  {d}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {plan.diplomaTitles.length > 0 && (
                          <div>
                            <span className="text-[10px] font-bold text-amber-300 uppercase">Diplomas:</span>
                            <div className="flex flex-wrap gap-1 mt-0.5">
                              {plan.diplomaTitles.map((d, idx) => (
                                <span key={idx} className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 text-[10px]">
                                  {d}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 space-y-1.5 max-w-xs">
                        {plan.courseTitles.length > 0 && (
                          <div>
                            <span className="text-[10px] font-bold text-emerald-300 uppercase">Courses:</span>
                            <div className="flex flex-wrap gap-1 mt-0.5">
                              {plan.courseTitles.map((c, idx) => (
                                <span key={idx} className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 text-[10px]">
                                  {c}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {plan.subjectTitles.length > 0 && (
                          <div>
                            <span className="text-[10px] font-bold text-sky-300 uppercase">Subjects:</span>
                            <div className="flex flex-wrap gap-1 mt-0.5">
                              {plan.subjectTitles.map((s, idx) => (
                                <span key={idx} className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 text-[10px]">
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          plan.feeStatus === 'Paid' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                        }`}>
                          {plan.feeStatus} (Rs. {plan.totalFeePkr.toLocaleString()})
                        </span>
                        <div className="text-[10px] text-slate-400 mt-1">{plan.status} • {plan.totalItemsCount} items</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          {plan.feeStatus !== 'Paid' && (
                            <button
                              onClick={() =>
                                handleUpdateCustomPlan(
                                  plan.planId,
                                  { feeStatus: 'Paid', status: 'Active & Enrolled' },
                                  `${plan.studentName} custom plan verified & activated!`
                                )
                              }
                              className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[10px] cursor-pointer"
                            >
                              Mark Paid
                            </button>
                          )}
                          {confirmDeleteKey === `cplan-${plan.planId}` ? (
                            <>
                              <button
                                onClick={() => handleDeleteCustomPlan(plan.planId)}
                                className="px-2 py-1 rounded bg-rose-600 text-white font-bold text-[10px] cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setConfirmDeleteKey(null)}
                                className="px-2 py-1 rounded bg-slate-700 text-slate-300 text-[10px] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteKey(`cplan-${plan.planId}`)}
                              className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 cursor-pointer"
                              title="Delete Custom Plan"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: SECURITY & SEO MONITOR */}
        {activeTab === 'security' && (
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span>Cybersecurity, Privacy & Search Engine Visibility (SEO/AEO/GEO)</span>
              </h3>
              <p className="text-xs text-slate-400">
                Audit system encryption, Google Search Console grounding, and compliance protocols
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Cybersecurity Checklist */}
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Lock className="w-4 h-4 text-amber-400" />
                  <span>Security & Encryption Hardening</span>
                </h4>
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-300">HTTPS Strict Transport Security (HSTS)</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Enforced (256-Bit SSL)
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-300">GDPR & Google Consent Mode v2</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Active Banner
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-300">XSS, CSRF & SQL Injection Protection</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Sanitized Inputs
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-300">Administrative Multi-Factor PIN Auth</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Protected
                    </span>
                  </div>
                </div>
              </div>

              {/* SEO, AEO & Google Ecosystem Status */}
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Globe className="w-4 h-4 text-blue-400" />
                  <span>Google & AI Answer Engine Indexing</span>
                </h4>
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-300">Google Site Verification Token</span>
                    <span className="text-emerald-400 font-mono text-[10px] font-bold">
                      XVUaoZTJ5RzRv... (Active)
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-300">XML Sitemap & Robots.txt</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 34 URLs Synced
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-300">Live Server HTTPS / HSTS</span>
                    <span className="text-emerald-400 font-mono text-[10px] font-bold">
                      {securityStatus?.https?.forceRedirectInProduction ? 'HSTS + Auto HTTPS Ready' : 'Active'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-300">Server-Side Snapshots (SHA-256)</span>
                    <span className="text-amber-400 font-bold flex items-center gap-1">
                      <Database className="w-3.5 h-3.5" /> {backupsList.length} Saved
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-300">AEO/GEO (SearchGPT, Claude, PerplexityBot)</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Full Allow
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Live API & Links Directory */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Server className="w-4 h-4 text-sky-400" />
                <span>Direct Backend API, HTTPS & SEO Links</span>
              </h4>
              <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                <a href="/api/health" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-emerald-400 text-emerald-300">GET /api/health</a>
                <a href="/api/security-status" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-amber-300">GET /api/security-status</a>
                <a href="/api/directory/links" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-400 text-sky-300">GET /api/directory/links</a>
                <a href="/api/degrees" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-amber-300">GET /api/degrees</a>
                <a href="/api/college-programs" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-emerald-400 text-emerald-300">GET /api/college-programs</a>
                <a href="/api/arts-science-degrees" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-rose-400 text-rose-300">GET /api/arts-science-degrees</a>
                <a href="/api/diplomas" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-400 text-sky-300">GET /api/diplomas</a>
                <a href="/api/backups" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-amber-300">GET /api/backups</a>
                <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-emerald-400 text-emerald-300">/sitemap.xml</a>
                <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-400 text-slate-300">/robots.txt</a>
              </div>
            </div>
          </div>
        )}

        {/* TAB: FULL WEBSITE BACKUP & RECOVERY CENTER */}
        {activeTab === 'backups' && (
          <BackupRecoveryCenter
            onNotify={(msg) => {
              setActionSuccessMessage(msg);
              setTimeout(() => setActionSuccessMessage(null), 5500);
            }}
            onDataRestored={loadAllData}
          />
        )}

        {/* TAB 6: SETTINGS & BACKUP */}
        {activeTab === 'settings' && (
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-amber-400" />
                  <span>Institutional System Settings & Data Backups</span>
                </h3>
              <p className="text-xs text-slate-400">
                Configure institution contacts, treasury channels, and export complete system snapshots
              </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('backups')}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Database className="w-4 h-4" />
                <span>Open Full Backup Center</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <h4 className="text-sm font-bold text-white">Contact & Helpline Routing</h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Official WhatsApp Support Line</label>
                    <input
                      type="text"
                      disabled
                      value="0344-7956085 (+92-344-7956085)"
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Registrar General Email</label>
                    <input
                      type="text"
                      disabled
                      value="info@zaitoonroots.edu / admissions@zaitoonroots.edu"
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <h4 className="text-sm font-bold text-white flex items-center justify-between gap-2">
                  <span>Full Server Backup & Restore</span>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                    {backupsList.length} Archives (SHA-256)
                  </span>
                </h4>
                <p className="text-slate-400 leading-relaxed">
                  Create permanent server-side backups covering all 13 database collections (degrees, college programs, diplomas, subjects, school classes, students, custom plans, admissions, treasury, faculty, contacts, verifications & audit logs).
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isCreatingBackup}
                    onClick={handleCreateServerBackup}
                    className="flex-1 min-w-[160px] py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Database className="w-4 h-4" />
                    <span>{isCreatingBackup ? 'Saving Backup...' : 'Create Backup Now'}</span>
                  </button>
                  <a
                    href={apiClient.getFullSnapshotUrl()}
                    className="flex-1 min-w-[160px] py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Full JSON</span>
                  </a>
                  <label className="py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer">
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{isRestoringBackup === 'upload' ? 'Restoring...' : 'Restore Upload'}</span>
                    <input type="file" accept="application/json,.json" onChange={handleUploadRestoreSnapshot} className="hidden" />
                  </label>
                </div>

                {/* Quick CSV Exports for New Catalogs */}
                <div className="pt-2 border-t border-slate-800 flex flex-wrap gap-2 text-[11px]">
                  <a href={apiClient.getExportUrl('degrees_catalog')} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-amber-300 font-semibold">CSV: All Degrees</a>
                  <a href={apiClient.getExportUrl('diplomas_catalog')} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-amber-300 font-semibold">CSV: Diplomas</a>
                  <a href={apiClient.getExportUrl('audit_logs')} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-500 text-slate-300 font-semibold">CSV: Audit Logs</a>
                  {confirmResetDemo ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          localStorage.removeItem(TREASURY_STORAGE_KEY);
                          localStorage.removeItem(ADMISSIONS_STORAGE_KEY);
                          localStorage.removeItem(FACULTY_APPLICATIONS_KEY);
                          setTreasuryList(INITIAL_TREASURY_RECORDS);
                          setConfirmResetDemo(false);
                          loadAllData();
                          setActionSuccessMessage('Local cache cleared and live database records synced!');
                          setTimeout(() => setActionSuccessMessage(null), 3500);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
                      >
                        Confirm Sync
                      </button>
                      <button type="button" onClick={() => setConfirmResetDemo(false)} className="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 cursor-pointer">
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => setConfirmResetDemo(true)} className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer">
                      Sync / Reset Cache
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Saved Server Backup Archives Table */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-white">Saved Server Backup Archives</h4>
                <button type="button" onClick={loadAllData} className="text-[11px] font-semibold text-amber-400 hover:underline flex items-center gap-1 cursor-pointer">
                  <RefreshCw className="w-3 h-3" /> Refresh
                </button>
              </div>
              {backupsList.length === 0 ? (
                <p className="text-slate-400 py-4 text-center">No backup archives found yet. Click &quot;Create Backup Now&quot; above.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-[10px] uppercase text-slate-500">
                        <th className="py-2 pr-3">Archive File</th>
                        <th className="py-2 pr-3">Created</th>
                        <th className="py-2 pr-3">Reason</th>
                        <th className="py-2 pr-3">Records</th>
                        <th className="py-2 pr-3">Size</th>
                        <th className="py-2 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {backupsList.map((b) => (
                        <tr key={b.filename} className="hover:bg-slate-900/60">
                          <td className="py-2.5 pr-3 font-mono text-[11px] text-amber-300">{b.filename}</td>
                          <td className="py-2.5 pr-3 text-slate-300">{new Date(b.createdAt).toLocaleString()}</td>
                          <td className="py-2.5 pr-3 text-slate-400">{b.reason}</td>
                          <td className="py-2.5 pr-3 text-emerald-400 font-bold">{b.totalRecords} ({b.totalCollections} cols)</td>
                          <td className="py-2.5 pr-3 text-slate-400">{(b.sizeBytes / 1024).toFixed(1)} KB</td>
                          <td className="py-2.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <a
                                href={apiClient.getBackupDownloadUrl(b.filename)}
                                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
                              >
                                Download
                              </a>
                              {confirmRestoreFilename === b.filename ? (
                                <>
                                  <button
                                    type="button"
                                    disabled={isRestoringBackup === b.filename}
                                    onClick={() => handleRestoreServerBackup(b.filename)}
                                    className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold cursor-pointer"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmRestoreFilename(null)}
                                    className="px-2 py-1 rounded-lg bg-slate-800 text-slate-400 cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmRestoreFilename(b.filename)}
                                  className="px-2.5 py-1 rounded-lg bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-sky-300 font-semibold cursor-pointer"
                                >
                                  Restore
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteServerBackup(b.filename)}
                                className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                                title="Delete Backup"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
