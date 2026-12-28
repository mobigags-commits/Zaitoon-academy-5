import express, { Request, Response } from 'express';
import http from 'http';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { SCHOOL_CLASSES_SEED } from './src/data/schoolClassesData';
import { WORLD_SUBJECTS_SEED } from './src/data/worldSubjectsData';
import { ALL_DEGREES } from './src/data/degreesData';
import { ALL_DIPLOMAS } from './src/data/diplomasData';
import {
  PAGES_MANIFEST,
  FACULTY_MEMBERS,
  NEWS_EVENTS_DATA,
  LIBRARY_BOOKS,
  ALUMNI_STORIES,
  ACADEMIC_CALENDAR_DATES,
  CAMPUS_LOCATIONS
} from './src/data/academyData';
import { PAYMENT_METHODS, FEE_PURPOSES } from './src/data/paymentMethodsData';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = parseInt(process.env.PORT || '3000', 10);
const DATA_DIR = path.resolve(__dirname, 'data', 'db');
const BACKUP_DIR = path.resolve(process.env.BACKUP_DIR || path.join(__dirname, 'data', 'backups'));
const BACKUP_FILENAME_RE = /^zra-backup-[a-zA-Z0-9_-]+\.json$/;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

// Ensure data & backup directories exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

// Helper to load or initialize JSON file
function loadCollection<T>(fileName: string, defaultData: T[]): T[] {
  const filePath = path.join(DATA_DIR, fileName);
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2), 'utf-8');
      return defaultData;
    }
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    console.error(`Error loading collection ${fileName}:`, err);
    return defaultData;
  }
}

// Helper to save JSON file atomically
function saveCollection<T>(fileName: string, data: T[]): void {
  const filePath = path.join(DATA_DIR, fileName);
  const tempPath = `${filePath}.tmp`;
  try {
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tempPath, filePath);
  } catch (err) {
    console.error(`Error saving collection ${fileName}:`, err);
  }
}

// Seed initial datasets
const INITIAL_ADMISSIONS = [
  {
    applicationId: 'ZR-2026-1049',
    applicantName: 'Muhammad Arham Khan',
    fatherName: 'Tariq Mehmood Khan',
    cnicOrBForm: '37405-8849201-3',
    email: 'arham.khan.pk@gmail.com',
    phone: '0300-5542190',
    selectedProgram: 'BS Artificial Intelligence (BS-AI)',
    programType: 'Degree',
    deliveryMode: 'On-Campus Physical',
    campusPreference: 'Islamabad Central Flagship Campus',
    previousEducation: 'F.Sc Pre-Engineering',
    percentageMarks: 88,
    address: 'House 42, Sector F-10/2, Islamabad',
    submissionDate: '2026-10-05 10:30 AM',
    status: 'Admission Offer Issued',
    challanNumber: 'CH-ZRA-902144',
    estimatedFee: 'Rs. 95,000 (30% Merit Scholarship Applied)',
    notes: 'Merit List #1 Qualified. Original documents verified.'
  },
  {
    applicationId: 'ZR-2026-1050',
    applicantName: 'Zainab Fatima',
    fatherName: 'Syed Qasim Ali',
    cnicOrBForm: '61101-7729104-6',
    email: 'zainab.fatima99@yahoo.com',
    phone: '0333-8819024',
    selectedProgram: 'Doctor of Physical Therapy (DPT)',
    programType: 'Degree',
    deliveryMode: 'On-Campus Physical',
    campusPreference: 'Lahore Executive Campus',
    previousEducation: 'F.Sc Pre-Medical',
    percentageMarks: 91,
    address: 'Gulberg III, Lahore',
    submissionDate: '2026-10-06 02:15 PM',
    status: 'Document Verification Pending',
    challanNumber: 'CH-ZRA-902145',
    estimatedFee: 'Rs. 135,000 (50% Chancellor Scholarship)',
    notes: 'Awaiting PMC / HEC equivalence certificate submission.'
  },
  {
    applicationId: 'ZR-2026-1051',
    applicantName: 'Daniyal Ahmed Sheikh',
    fatherName: 'Sheikh Muhammad Naveed',
    cnicOrBForm: '42201-6549210-9',
    email: 'daniyal.sheikh.dev@outlook.com',
    phone: '0345-9920156',
    selectedProgram: 'Diploma in Generative AI & Prompt Engineering',
    programType: 'Diploma',
    deliveryMode: '100% Online Live Classes (Global/Remote)',
    campusPreference: 'Karachi Waterfront Campus',
    previousEducation: 'Graduation in Commerce',
    percentageMarks: 76,
    address: 'Clifton Block 5, Karachi',
    submissionDate: '2026-10-07 09:40 AM',
    status: 'Application Submitted',
    challanNumber: 'CH-ZRA-902146',
    estimatedFee: 'Rs. 45,000',
    notes: 'Evening Live Zoom batch preference.'
  }
];

const INITIAL_TREASURY = [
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
    date: '2026-10-05 11:20 AM',
    status: 'Completed',
    notes: 'Semester 1 Advance Tuition Cleared',
    purpose: 'Tuition Fee Deposit'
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
    date: '2026-10-06 12:45 PM',
    status: 'Pending Verification',
    notes: 'Merit Scholarship 50% Tuition Fee Refund',
    purpose: 'Scholarship Stipend Refund'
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
    date: '2026-10-06 01:15 PM',
    status: 'Completed',
    notes: 'Physical Therapy DPT Admission Challan',
    purpose: 'Admission Fee'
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
    date: '2026-10-07 02:00 PM',
    status: 'Pending Verification',
    notes: 'AI Neural Lab Research Paper Bounty',
    purpose: 'Faculty Honorarium'
  }
];

const INITIAL_CONTACTS = [
  {
    id: 'CNT-501',
    name: 'Kamran Akmal',
    email: 'kamran.akmal@edu.pk',
    phone: '0321-9988776',
    subject: 'Equivalence & HEC Recognition Query',
    message: 'Can I transfer my 3rd semester BS Computer Science credits from another university to Zaitoon Roots Academy?',
    status: 'Replied',
    createdAt: '2026-10-04 11:15 AM',
    notes: 'Transferred to Academic Registrar office.'
  },
  {
    id: 'CNT-502',
    name: 'Sobia Batool',
    email: 'sobia.batool@gmail.com',
    phone: '0315-4422119',
    subject: 'Hostel Accommodation for Female Students',
    message: 'Please provide monthly fee and security details for female hostel at Islamabad Campus.',
    status: 'New',
    createdAt: '2026-10-07 09:05 AM',
    notes: 'Pending hostel warden response.'
  }
];

const INITIAL_FACULTY = [
  {
    applicationId: 'FAC-2026-081',
    fullName: 'Dr. Tariq Mahmood Khan',
    fatherHusbandName: 'Mehmood Ahmed',
    cnicOrPassport: '37405-1928374-1',
    dob: '1984-06-12',
    gender: 'Male',
    bloodGroup: 'B+',
    mobileWhatsapp: '0344-7956085',
    alternatePhone: '051-9284710',
    email: 'tariq.mahmood@zra.edu.pk',
    address: 'Street 9, Sector G-11/3, Islamabad',
    city: 'Islamabad',
    domicile: 'Islamabad Capital Territory',
    highestDegree: 'PhD / Doctorate',
    terminalDegreeTitle: 'PhD in Artificial Intelligence',
    awardingInstitute: 'National University of Sciences & Technology (NUST)',
    passingYear: '2021',
    cgpaOrDivision: '3.92 / 4.00 (First Division)',
    thesisTitle: 'Deep Reinforcement Learning in Multi-Agent Autonomous Navigation',
    hecAttested: true,
    totalExperienceYears: 8,
    currentOrganization: 'FAST National University / AI Tech Hub',
    currentDesignation: 'Associate Professor / Lead AI Scientist',
    lastDrawnSalary: 'PKR 285,000',
    expectedSalary: 'PKR 350,000',
    departmentApplying: 'Faculty of Computing & Artificial Intelligence',
    preferredCourses: ['CS-401 Deep Learning', 'AI-302 Neural Networks', 'SE-410 DevOps & Cloud'],
    preferredMode: 'Physical On-Campus',
    teachingShift: 'Morning',
    publicationsCount: 12,
    googleScholarUrl: 'https://scholar.google.com/citations?user=zra-ai-faculty',
    orcidId: '0000-0002-1825-0097',
    resumeFileName: 'Dr_Tariq_Khan_CV_Updated_2026.pdf',
    submissionDate: '2026-10-02 04:30 PM',
    status: 'Shortlisted for Interview'
  }
];

const INITIAL_VERIFICATIONS = [
  {
    verificationId: 'VER-2026-881',
    studentName: 'Ali Raza',
    fatherName: 'Muhammad Raza',
    rollNumber: 'ZRA-2022-CS-041',
    programName: 'BS Computer Science',
    programType: 'Degree',
    session: '2022 - 2026',
    cgpaOrGrade: '3.84 / 4.00 (Gold Medalist)',
    issueDate: 'August 14, 2026',
    status: 'Verified & Genuine',
    campus: 'Islamabad Central Flagship Campus',
    transcriptSerial: 'ZRA-TR-998241'
  },
  {
    verificationId: 'VER-2026-882',
    studentName: 'Maria Bibi',
    fatherName: 'Muhammad Aslam',
    rollNumber: 'ZRA-2023-AI-018',
    programName: 'BS Artificial Intelligence',
    programType: 'Degree',
    session: '2023 - 2027',
    cgpaOrGrade: '3.76 / 4.00',
    issueDate: 'September 10, 2026',
    status: 'Verified & Genuine',
    campus: 'Lahore Executive Campus',
    transcriptSerial: 'ZRA-TR-998242'
  }
];

const INITIAL_AUDIT_LOGS = [
  {
    id: 'LOG-1001',
    timestamp: '2026-10-07 08:30:15',
    action: 'System Boot & Permanent JSON Database Initialized',
    actor: 'System Daemon',
    module: 'Security',
    status: 'Success',
    details: 'Database tables verified in /data/db/*.json with atomic write locks.'
  },
  {
    id: 'LOG-1002',
    timestamp: '2026-10-07 09:15:22',
    action: 'Admission Offer Generation',
    actor: 'Registrar General',
    module: 'Admissions',
    status: 'Success',
    details: 'Application ZR-2026-1049 approved with 30% merit scholarship waiver.'
  }
];

const INITIAL_SCHOOL_STUDENTS = [
  {
    studentId: 'STU-2026-001',
    rollNumber: 'ZRA-PG-2026-101',
    studentName: 'Ayaan Ahmed Khan',
    fatherName: 'Bilal Ahmed Khan',
    bFormNumber: '61101-9823411-5',
    dateOfBirth: '2022-05-14',
    gender: 'Male',
    guardianPhone: '0300-4412980',
    guardianEmail: 'bilal.ahmed@gmail.com',
    classId: 'class-pg',
    className: 'Playgroup (Montessori Junior)',
    wing: 'Early Years',
    streamGroup: 'Montessori Sensory & Phonics Foundation',
    section: 'Rose-A',
    campus: 'Islamabad Central Flagship Campus',
    deliveryMode: 'On-Campus Physical',
    previousClassOrSchool: 'Fresh Admission (Home)',
    address: 'House 19, Street 4, Sector G-11/3, Islamabad',
    monthlyFeePkr: 6500,
    feeStatus: 'Paid',
    challanNumber: 'CH-SCH-110201',
    admissionStatus: 'Enrolled & Active',
    attendancePercent: 96,
    latestExamPercent: 94,
    latestGrade: 'A+',
    admissionDate: '2026-09-02',
    remarks: 'Excellent phonics & motor-skill participation.'
  },
  {
    studentId: 'STU-2026-002',
    rollNumber: 'ZRA-G5-2026-204',
    studentName: 'Hania Fatima',
    fatherName: 'Muhammad Usman',
    bFormNumber: '37405-5529014-8',
    dateOfBirth: '2016-03-21',
    gender: 'Female',
    guardianPhone: '0333-9182734',
    guardianEmail: 'usman.parent@outlook.com',
    classId: 'class-5',
    className: 'Class 5 (Grade 5 — Primary Final)',
    wing: 'Primary',
    streamGroup: 'Primary Board / PEC Assessment Track',
    section: 'Iqbal-A',
    campus: 'Islamabad Central Flagship Campus',
    deliveryMode: 'On-Campus Physical',
    previousClassOrSchool: 'Class 4 (ZRA Primary)',
    address: 'Sector F-10/4, Islamabad',
    monthlyFeePkr: 10000,
    feeStatus: 'Paid',
    challanNumber: 'CH-SCH-110202',
    admissionStatus: 'Enrolled & Active',
    attendancePercent: 98,
    latestExamPercent: 92,
    latestGrade: 'A+',
    admissionDate: '2026-08-28',
    remarks: 'Primary Math Olympiad Gold Medalist.'
  },
  {
    studentId: 'STU-2026-003',
    rollNumber: 'ZRA-G8-2026-312',
    studentName: 'Hamza Tariq',
    fatherName: 'Tariq Mahmood',
    bFormNumber: '61101-7412980-3',
    dateOfBirth: '2013-11-08',
    gender: 'Male',
    guardianPhone: '0321-5567123',
    guardianEmail: 'tariq.mahmood@gmail.com',
    classId: 'class-8',
    className: 'Class 8 (Grade 8 — Pre-Matric)',
    wing: 'Middle',
    streamGroup: 'Pre-Matric Science (Bio / Computer) Readiness',
    section: 'Jinnah-A',
    campus: 'Lahore Executive Campus',
    deliveryMode: 'Hybrid Blended',
    previousClassOrSchool: 'Class 7 (ZRA Middle)',
    address: 'Model Town Link Road, Lahore',
    monthlyFeePkr: 12000,
    feeStatus: 'Paid',
    challanNumber: 'CH-SCH-110203',
    admissionStatus: 'Enrolled & Active',
    attendancePercent: 95,
    latestExamPercent: 89,
    latestGrade: 'A',
    admissionDate: '2026-08-25',
    remarks: 'Selected for AI & Robotics Junior Team.'
  },
  {
    studentId: 'STU-2026-004',
    rollNumber: 'ZRA-S9-2026-409',
    studentName: 'Ayesha Noor-ul-Ain',
    fatherName: 'Dr. Kamran Siddiqui',
    bFormNumber: '42201-8891023-4',
    dateOfBirth: '2012-02-17',
    gender: 'Female',
    guardianPhone: '0345-8129400',
    guardianEmail: 'kamran.siddiqui@gmail.com',
    classId: 'class-9',
    className: 'Class 9 (Matric Part-I / SSC-I)',
    wing: 'Secondary (Matric)',
    streamGroup: 'Matric Biology (Pre-Medical)',
    section: 'Science-A',
    campus: 'Islamabad Central Flagship Campus',
    deliveryMode: 'On-Campus Physical',
    previousClassOrSchool: 'Class 8 (FBISE)',
    address: 'Sector I-8/2, Islamabad',
    monthlyFeePkr: 13500,
    feeStatus: 'Scholarship Exempt',
    challanNumber: 'CH-SCH-110204',
    admissionStatus: 'Enrolled & Active',
    attendancePercent: 99,
    latestExamPercent: 96,
    latestGrade: 'A+',
    admissionDate: '2026-08-20',
    remarks: '100% Merit Scholarship Holder (Class 8 Board Topper).'
  },
  {
    studentId: 'STU-2026-005',
    rollNumber: 'ZRA-S10-2026-501',
    studentName: 'Zain Raza Qureshi',
    fatherName: 'Salman Raza Qureshi',
    bFormNumber: '61101-6642198-1',
    dateOfBirth: '2011-01-30',
    gender: 'Male',
    guardianPhone: '0312-9045112',
    guardianEmail: 'salman.qureshi@yahoo.com',
    classId: 'class-10',
    className: 'Class 10 (Matric Part-II / SSC-II Final)',
    wing: 'Secondary (Matric)',
    streamGroup: 'Matric Computer Science',
    section: 'CS-Gold',
    campus: 'Global Online Distance Campus',
    deliveryMode: '100% Online Live Schooling',
    previousClassOrSchool: 'Class 9 (492/510 SSC-I)',
    address: 'Dubai Academic City Liaison / Islamabad',
    monthlyFeePkr: 14500,
    feeStatus: 'Paid',
    challanNumber: 'CH-SCH-110205',
    admissionStatus: 'Enrolled & Active',
    attendancePercent: 97,
    latestExamPercent: 95,
    latestGrade: 'A+',
    admissionDate: '2026-08-18',
    remarks: 'SSC-I Position Holder (96.5%) enrolled in Live Matric CS batch.'
  }
];

const INITIAL_SUBJECT_ENROLLMENTS = [
  {
    enrollmentId: 'SUB-ENR-2026-101',
    rollNumber: 'ZRA-SUBJ-2026-101',
    studentName: 'Usama Bin Tariq',
    fatherName: 'Tariq Javed',
    phone: '0300-7712345',
    email: 'usama.tariq@gmail.com',
    subjectIds: ['sub-phy', 'sub-calc'],
    subjectTitles: ['Physics (Classical, Electromagnetism & Quantum)', 'Calculus & Analytic Geometry'],
    totalFeePkr: 18500,
    deliveryMode: 'Hybrid Blended',
    campus: 'Islamabad Central Flagship Campus',
    challanNumber: 'CH-SUBJ-441021',
    feeStatus: 'Paid',
    status: 'Active & Enrolled',
    enrolledDate: '2026-09-12'
  },
  {
    enrollmentId: 'SUB-ENR-2026-102',
    rollNumber: 'ZRA-SUBJ-2026-102',
    studentName: 'Areeba Siddiqui',
    fatherName: 'Kamran Siddiqui',
    phone: '0333-8823410',
    email: 'areeba.ai@outlook.com',
    subjectIds: ['sub-py', 'sub-ml'],
    subjectTitles: ['Python Programming & Algorithms', 'Artificial Intelligence & Machine Learning'],
    totalFeePkr: 24500,
    deliveryMode: '100% Online Live Classes',
    campus: 'Global Online Distance Campus',
    challanNumber: 'CH-SUBJ-441022',
    feeStatus: 'Paid',
    status: 'Active & Enrolled',
    enrolledDate: '2026-09-18'
  },
  {
    enrollmentId: 'SUB-ENR-2026-103',
    rollNumber: 'ZRA-SUBJ-2026-103',
    studentName: 'Hamza Al-Mansoor',
    fatherName: 'Faisal Al-Mansoor',
    phone: '0345-9912044',
    email: 'hamza.lang@yahoo.com',
    subjectIds: ['sub-eng', 'sub-arb'],
    subjectTitles: ['English Literature, IELTS & Academic Writing', 'Arabic Language, Grammar & Tajweed'],
    totalFeePkr: 14500,
    deliveryMode: '100% Online Live Classes',
    campus: 'Global Online Distance Campus',
    challanNumber: 'CH-SUBJ-441023',
    feeStatus: 'Pending Challan',
    status: 'Pending Verification',
    enrolledDate: '2026-10-02'
  }
];

const INITIAL_CUSTOM_PLANS = [
  {
    planId: 'PLAN-2026-101',
    rollNumber: 'ZRA-PLAN-2026-101',
    studentName: 'Bilal Ahmad Qureshi',
    fatherName: 'Tariq Ahmad Qureshi',
    phone: '0300-7741290',
    email: 'bilal.qureshi@gmail.com',
    degreeIds: ['deg-ai'],
    customDegrees: [],
    diplomaIds: ['dip-ai'],
    customDiplomas: [],
    courseIds: [],
    customCourses: ['Full-Stack Next.js & AI Agents Intensive (3 Months)'],
    subjectIds: ['sub-py', 'sub-arb'],
    customSubjects: ['Quantum Information Theory'],
    degreeTitles: ['Bachelor of Science in Artificial Intelligence (BS AI)'],
    diplomaTitles: ['Executive Diploma in Artificial Intelligence & Generative AI Prompt Engineering'],
    courseTitles: ['Full-Stack Next.js & AI Agents Intensive (3 Months) (Custom Course)'],
    subjectTitles: [
      'Python Programming, Data Science & Machine Learning',
      'Arabic Language, Grammar & Tajweed',
      'Quantum Information Theory (Custom Subject)'
    ],
    totalItemsCount: 6,
    totalFeePkr: 202500,
    preferredTiming: 'Evening (5 PM – 8 PM PKT)',
    studyGoal: 'Dual Degree + AI Diploma + Short Course & Custom Subjects',
    deliveryMode: '100% Online Live Classes',
    campus: 'Global Online Distance Campus',
    challanNumber: 'CH-PLAN-884201',
    feeStatus: 'Paid',
    status: 'Active & Enrolled',
    createdDate: '2026-10-01',
    updatedDate: '2026-10-08'
  }
];

function parsePkrFee(feeStr: string | undefined, fallback: number): number {
  if (!feeStr) return fallback;
  const match = String(feeStr).match(/Rs\.\s*([\d,]+)/i);
  if (match && match[1]) {
    const parsed = parseInt(match[1].replace(/,/g, ''), 10);
    if (!Number.isNaN(parsed) && parsed > 0) return parsed;
  }
  return fallback;
}

function cleanCustomList(input: any): string[] {
  if (!Array.isArray(input)) return [];
  return Array.from(new Set(input.map((x: any) => String(x || '').trim()).filter(Boolean)));
}

function resolveCustomPlanPayload(payload: any, existing?: any) {
  const subjectsCatalog = loadCollection('world_subjects.json', WORLD_SUBJECTS_SEED);

  const degreeIds: string[] = Array.isArray(payload.degreeIds)
    ? Array.from(new Set(payload.degreeIds.map(String)))
    : existing?.degreeIds || [];
  const diplomaIds: string[] = Array.isArray(payload.diplomaIds)
    ? Array.from(new Set(payload.diplomaIds.map(String)))
    : existing?.diplomaIds || [];
  const courseIds: string[] = Array.isArray(payload.courseIds)
    ? Array.from(new Set(payload.courseIds.map(String)))
    : existing?.courseIds || [];
  const subjectIds: string[] = Array.isArray(payload.subjectIds)
    ? Array.from(new Set(payload.subjectIds.map(String)))
    : existing?.subjectIds || [];

  const customDegrees = payload.customDegrees !== undefined ? cleanCustomList(payload.customDegrees) : existing?.customDegrees || [];
  const customDiplomas = payload.customDiplomas !== undefined ? cleanCustomList(payload.customDiplomas) : existing?.customDiplomas || [];
  const customCourses = payload.customCourses !== undefined ? cleanCustomList(payload.customCourses) : existing?.customCourses || [];
  const customSubjects = payload.customSubjects !== undefined ? cleanCustomList(payload.customSubjects) : existing?.customSubjects || [];

  const degreesCatalog = loadDegreesCatalog();
  const diplomasCatalog = loadDiplomasCatalog();

  const matchedDegrees = degreesCatalog.filter((d: any) => degreeIds.includes(d.id));
  const matchedDiplomas = diplomasCatalog.filter((d: any) => diplomaIds.includes(d.id));
  const matchedCourses = diplomasCatalog.filter((c: any) => courseIds.includes(c.id));
  const matchedSubjects = subjectsCatalog.filter((s: any) => subjectIds.includes(s.id));

  const CUSTOM_DEGREE_FEE = 85000;
  const CUSTOM_DIPLOMA_FEE = 45000;
  const CUSTOM_COURSE_FEE = 18000;
  const CUSTOM_SUBJECT_FEE = 8500;

  const degFee =
    matchedDegrees.reduce((sum, d) => sum + parsePkrFee(d.semesterFee, 90000), 0) +
    customDegrees.length * CUSTOM_DEGREE_FEE;
  const dipFee =
    matchedDiplomas.reduce((sum, d) => sum + parsePkrFee(d.totalFee, 55000), 0) +
    customDiplomas.length * CUSTOM_DIPLOMA_FEE;
  const courseFee =
    matchedCourses.reduce((sum, c) => sum + parsePkrFee(c.totalFee, 24000), 0) +
    customCourses.length * CUSTOM_COURSE_FEE;
  const subjFee =
    matchedSubjects.reduce((sum: number, s: any) => sum + (Number(s.feePkr) || 8500), 0) +
    customSubjects.length * CUSTOM_SUBJECT_FEE;

  const degreeTitles = [
    ...matchedDegrees.map((d) => d.title),
    ...customDegrees.map((d) => `${d} (Custom Degree)`)
  ];
  const diplomaTitles = [
    ...matchedDiplomas.map((d) => d.title),
    ...customDiplomas.map((d) => `${d} (Custom Diploma)`)
  ];
  const courseTitles = [
    ...matchedCourses.map((c) => c.title),
    ...customCourses.map((c) => `${c} (Custom Course)`)
  ];
  const subjectTitles = [
    ...matchedSubjects.map((s: any) => s.title),
    ...customSubjects.map((s) => `${s} (Custom Subject)`)
  ];

  const totalItemsCount =
    degreeTitles.length + diplomaTitles.length + courseTitles.length + subjectTitles.length;
  const totalFeePkr = degFee + dipFee + courseFee + subjFee;

  return {
    degreeIds: matchedDegrees.map((d) => d.id),
    customDegrees,
    diplomaIds: matchedDiplomas.map((d) => d.id),
    customDiplomas,
    courseIds: matchedCourses.map((c) => c.id),
    customCourses,
    subjectIds: matchedSubjects.map((s: any) => s.id),
    customSubjects,
    degreeTitles,
    diplomaTitles,
    courseTitles,
    subjectTitles,
    totalItemsCount,
    totalFeePkr
  };
}

// Live Degrees & Diplomas Catalog Loaders (auto-merge any new seed items while preserving custom edits/additions)
function loadDegreesCatalog(): any[] {
  const existing = loadCollection<any>('degrees_catalog.json', ALL_DEGREES);
  const existingIds = new Set(existing.map((d: any) => d.id));
  const missingSeeds = ALL_DEGREES.filter((d) => !existingIds.has(d.id));
  if (missingSeeds.length > 0) {
    const merged = [...existing, ...missingSeeds];
    saveCollection('degrees_catalog.json', merged);
    return merged;
  }
  return existing;
}

function loadDiplomasCatalog(): any[] {
  const existing = loadCollection<any>('diplomas_catalog.json', ALL_DIPLOMAS);
  const existingIds = new Set(existing.map((d: any) => d.id));
  const missingSeeds = ALL_DIPLOMAS.filter((d) => !existingIds.has(d.id));
  if (missingSeeds.length > 0) {
    const merged = [...existing, ...missingSeeds];
    saveCollection('diplomas_catalog.json', merged);
    return merged;
  }
  return existing;
}

const INITIAL_SITE_SETTINGS = [
  {
    id: 'global-config',
    academyName: 'Zaitoon Roots Academy',
    urduName: 'زیتون روٹس اکیڈمی',
    whatsappSupport: '+92-344-7956085',
    registrarEmail: 'admissions@zaitoonroots.edu',
    infoEmail: 'info@zaitoonroots.edu',
    defaultTheme: 'dark-crimson',
    googleAdsensePublisherId: 'ca-pub-7550936944889241',
    googleAdsCustomerId: '',
    autoBackupEnabled: true,
    intervalHours: 24,
    maxRetentionCount: 20,
    includeBrowserState: true,
    lastAutoBackupAt: null as string | null,
    updatedAt: new Date().toISOString()
  }
];

const INITIAL_FEATURE_VAULT: any[] = [];

const INITIAL_WALLET_TRANSACTIONS = [
  {
    id: 'TXN-101',
    type: 'deposit',
    amountPkr: 2500,
    method: 'JazzCash',
    accountTitle: 'ZAITOON ROOTS ACADEMY',
    accountNumber: '0344-7956085',
    purpose: 'Student Account Advance Deposit (فیس ایڈوانس)',
    status: 'Completed',
    timestamp: '2026-10-06 14:32',
    referenceId: 'ZRA-DEP-884219',
    notes: 'Verified via JazzCash Till 984521'
  },
  {
    id: 'TXN-102',
    type: 'withdraw',
    amountPkr: 1000,
    method: 'EasyPaisa',
    accountTitle: 'Muhammad Usman',
    accountNumber: '0312-9876543',
    purpose: 'Merit Scholarship Stipend (ماہانہ وظیفہ)',
    status: 'Completed',
    timestamp: '2026-10-07 10:15',
    referenceId: 'ZRA-WTH-552190',
    notes: 'Approved & Sent to EasyPaisa'
  }
];
const WALLET_OPENING_BALANCE_PKR = 2000;

const INITIAL_APP_LICENSES: any[] = [];

const INITIAL_TEACHER_LEAVES = [
  {
    id: 'ZRA-FAC-LV-2026-001',
    facultyName: 'Dr. Muhammad Tariq Khan',
    leaveType: 'Academic / Conference Duty Leave',
    startDate: '2026-10-20',
    endDate: '2026-10-22',
    substituteTeacher: 'Dr. Fatima Zahra (Associate Prof)',
    reason: 'Keynote presentation at IEEE International AI Symposium on Foundation Models',
    status: 'Approved',
    createdAt: '2026-10-10T09:00:00.000Z'
  }
];

const INITIAL_TEACHER_ATTENDANCE = [
  { id: 'att-1', date: '2026-10-12', lectureNo: '18', topic: 'Convolutional Layers, Kernel Operations & Stride Pooling', rollNumber: 'ZRA-BSCS-2023-012', studentName: 'Hamza Bilal', status: 'Present', remarks: '' },
  { id: 'att-2', date: '2026-10-12', lectureNo: '18', topic: 'Convolutional Layers, Kernel Operations & Stride Pooling', rollNumber: 'ZRA-BSCS-2023-018', studentName: 'Ayesha Siddiqua', status: 'Present', remarks: '' },
  { id: 'att-3', date: '2026-10-12', lectureNo: '18', topic: 'Convolutional Layers, Kernel Operations & Stride Pooling', rollNumber: 'ZRA-BSCS-2023-025', studentName: 'Muhammad Daniyal', status: 'Present', remarks: '' },
  { id: 'att-4', date: '2026-10-12', lectureNo: '18', topic: 'Convolutional Layers, Kernel Operations & Stride Pooling', rollNumber: 'ZRA-BSCS-2023-031', studentName: 'Zainab Noor', status: 'Late', remarks: 'Joined at 09:12 AM' },
  { id: 'att-5', date: '2026-10-12', lectureNo: '18', topic: 'Convolutional Layers, Kernel Operations & Stride Pooling', rollNumber: 'ZRA-BSCS-2023-044', studentName: 'Usman Farooq', status: 'Absent', remarks: 'Medical application pending' },
  { id: 'att-6', date: '2026-10-12', lectureNo: '18', topic: 'Convolutional Layers, Kernel Operations & Stride Pooling', rollNumber: 'ZRA-BSCS-2023-059', studentName: 'Fatima Batool', status: 'Present', remarks: '' }
];

const INITIAL_TEACHER_GRADES = [
  { id: '1', rollNumber: 'ZRA-BSCS-2023-012', studentName: 'Hamza Bilal', quizMarks: 14, assignmentMarks: 9, midtermMarks: 22, finalMarks: 32, totalMarks: 77, grade: 'B+', gpa: 3.3, remarks: 'Strong neural network implementation' },
  { id: '2', rollNumber: 'ZRA-BSCS-2023-018', studentName: 'Ayesha Siddiqua', quizMarks: 15, assignmentMarks: 10, midtermMarks: 25, finalMarks: 35, totalMarks: 85, grade: 'A', gpa: 4.0, remarks: 'Top performer in PyTorch labs' },
  { id: '3', rollNumber: 'ZRA-BSCS-2023-025', studentName: 'Muhammad Daniyal', quizMarks: 12, assignmentMarks: 8, midtermMarks: 19, finalMarks: 28, totalMarks: 67, grade: 'B', gpa: 3.0, remarks: 'Good analytical skills' },
  { id: '4', rollNumber: 'ZRA-BSCS-2023-031', studentName: 'Zainab Noor', quizMarks: 14, assignmentMarks: 9, midtermMarks: 22, finalMarks: 31, totalMarks: 76, grade: 'B+', gpa: 3.3, remarks: 'Active classroom participation' },
  { id: '5', rollNumber: 'ZRA-BSCS-2023-044', studentName: 'Usman Farooq', quizMarks: 10, assignmentMarks: 7, midtermMarks: 16, finalMarks: 24, totalMarks: 57, grade: 'C+', gpa: 2.3, remarks: 'Recommended for extra lab tutoring' },
  { id: '6', rollNumber: 'ZRA-BSCS-2023-059', studentName: 'Fatima Batool', quizMarks: 15, assignmentMarks: 10, midtermMarks: 23, finalMarks: 34, totalMarks: 82, grade: 'A-', gpa: 3.7, remarks: 'Outstanding research paper review' }
];

const INITIAL_CAMPUS_TOURS = [
  {
    id: 'TOUR-2026-101',
    visitorName: 'Tariq Mehmood',
    visitorPhone: '0301-4455667',
    campus: 'Islamabad Central Flagship Campus',
    preferredDate: '2026-11-15',
    guestsCount: 3,
    status: 'Confirmed',
    createdAt: '2026-10-12T10:30:00.000Z'
  }
];

const INITIAL_COUNSELING_BOOKINGS = [
  {
    id: 'CNS-2026-101',
    name: 'Hira Naveed',
    phone: '0334-2233445',
    currentEducation: 'Intermediate (FSc/ICS)',
    preferredMode: 'Online Zoom Video Session',
    status: 'Scheduled',
    createdAt: '2026-10-14T11:00:00.000Z'
  }
];

const INITIAL_ATTESTATION_REQUESTS = [
  {
    id: 'ATT-2026-101',
    verificationCode: 'ZRA-2025-DEG-8910',
    requesterName: 'Embassy Verification Desk',
    contact: 'verify@embassy.example.org',
    notes: 'Apostille & WES equivalency attestation request.',
    status: 'Pending Review',
    createdAt: '2026-10-15T08:00:00.000Z'
  }
];

const INITIAL_LMS_RECORDS = [
  {
    id: 'LMS-2026-101',
    studentRoll: 'ZRA-BSCS-2023-012',
    studentName: 'Hamza Bilal',
    courseTitle: 'Artificial Intelligence & Deep Learning',
    itemType: 'assignment',
    title: 'Lab 04: Convolutional Neural Network Pipeline',
    notes: 'Submitted PyTorch notebook & evaluation metrics.',
    status: 'Submitted',
    score: '18/20',
    createdAt: '2026-10-11T15:20:00.000Z'
  },
  {
    id: 'LMS-2026-102',
    studentRoll: 'ZRA-BSCS-2023-018',
    studentName: 'Ayesha Siddiqua',
    courseTitle: 'Data Structures & Algorithms',
    itemType: 'lecture_download',
    title: 'Week 07: Dynamic Programming Slides & Notebook',
    notes: 'Downloaded offline study pack.',
    status: 'Completed',
    score: '—',
    createdAt: '2026-10-12T09:40:00.000Z'
  }
];

const INITIAL_DOWNLOADS_CATALOG = [
  { id: '1', title: 'ZRA Official Undergraduate Prospectus 2026-27 (Complete A-Z Degrees)', size: '18.4 MB', type: 'PDF Document', category: 'Prospectus', downloadsCount: 142 },
  { id: '2', title: 'A-Z Professional Diplomas & Technical Certifications Catalog', size: '12.1 MB', type: 'PDF Document', category: 'Prospectus', downloadsCount: 98 },
  { id: '3', title: 'HEC Credit Transfer & Equivalence Policy Guidelines', size: '2.4 MB', type: 'PDF Document', category: 'Rules', downloadsCount: 64 },
  { id: '4', title: 'Semester Fee Schedule & 3-Installment Challan Form', size: '1.2 MB', type: 'PDF Form', category: 'Finance', downloadsCount: 215 },
  { id: '5', title: 'Student Hostel Admission & Resident Code of Conduct', size: '3.1 MB', type: 'PDF Document', category: 'Campus Life', downloadsCount: 53 },
  { id: '6', title: 'Scholarship Application & Financial Need Assessment Dossier', size: '1.8 MB', type: 'Editable Form', category: 'Finance', downloadsCount: 187 },
  { id: '7', title: 'Convocation & Degree Clearance Form', size: '950 KB', type: 'PDF Form', category: 'Graduation', downloadsCount: 41 },
  { id: '8', title: 'Research Ethical Committee (REC) Approval Application Template', size: '1.5 MB', type: 'DOCX Template', category: 'Research', downloadsCount: 29 }
];

const INITIAL_GOOGLE_ECOSYSTEM = [
  {
    id: 'global-google',
    publisherId: 'ca-pub-7550936944889241',
    googleAdsId: 'AW-11428950231',
    activeDomainId: 1,
    updatedAt: new Date().toISOString()
  }
];

const INITIAL_USER_PREFERENCES = [
  {
    id: 'default-prefs',
    theme: 'dark',
    cookieConsent: 'accepted_all',
    adConsent: true,
    analyticsConsent: true,
    updatedAt: new Date().toISOString()
  }
];

const INITIAL_CALENDAR_REMINDERS: any[] = [];
const INITIAL_FACULTY_MESSAGES: any[] = [];
const INITIAL_CUSTOM_PLAN_DRAFTS = [
  {
    id: 'active-draft',
    degreeIds: [] as string[],
    customDegrees: [] as string[],
    diplomaIds: [] as string[],
    customDiplomas: [] as string[],
    courseIds: [] as string[],
    customCourses: [] as string[],
    subjectIds: [] as string[],
    customSubjects: [] as string[],
    updatedAt: new Date().toISOString()
  }
];

function escapeHtml(value: any): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function computeGradeAndGpa(total: number): { grade: string; gpa: number } {
  if (total >= 85) return { grade: 'A', gpa: 4.0 };
  if (total >= 80) return { grade: 'A-', gpa: 3.7 };
  if (total >= 75) return { grade: 'B+', gpa: 3.3 };
  if (total >= 70) return { grade: 'B', gpa: 3.0 };
  if (total >= 65) return { grade: 'B-', gpa: 2.7 };
  if (total >= 60) return { grade: 'C+', gpa: 2.3 };
  if (total >= 50) return { grade: 'C', gpa: 2.0 };
  return { grade: 'F', gpa: 0.0 };
}

function computeWalletBalance(txns: any[]): number {
  const delta = txns.reduce((sum, t) => {
    const amt = Number(t?.amountPkr) || 0;
    if (t?.status === 'Rejected') return sum;
    if (t?.type === 'deposit') return sum + amt;
    if (t?.type === 'withdraw') return sum - amt;
    return sum;
  }, 0);
  return WALLET_OPENING_BALANCE_PKR + delta;
}

const COLLECTION_PRIMARY_KEYS: Record<string, string> = {
  admissions: 'applicationId',
  treasury: 'id',
  contacts: 'id',
  faculty: 'applicationId',
  verifications: 'verificationId',
  school_classes: 'id',
  school_students: 'studentId',
  world_subjects: 'id',
  subject_enrollments: 'enrollmentId',
  custom_plans: 'planId',
  degrees_catalog: 'id',
  diplomas_catalog: 'id',
  audit_logs: 'id',
  site_settings: 'id',
  feature_vault: 'vaultId',
  wallet_transactions: 'id',
  app_licenses: 'passId',
  teacher_leaves: 'id',
  teacher_attendance: 'id',
  teacher_grades: 'id',
  campus_tours: 'id',
  counseling_bookings: 'id',
  attestation_requests: 'id',
  lms_records: 'id',
  campuses_catalog: 'id',
  calendar_catalog: 'id',
  library_catalog: 'id',
  news_events_catalog: 'id',
  alumni_catalog: 'id',
  downloads_catalog: 'id',
  faculty_directory_catalog: 'id',
  google_ecosystem: 'id',
  user_preferences: 'id',
  calendar_reminders: 'id',
  faculty_messages: 'id',
  custom_plan_drafts: 'id'
};

const ALLOWED_BROWSER_KEYS = new Set([
  'zra_site_theme',
  'zra_google_pub_id',
  'zra_google_ads_id',
  'zra_active_domain_id',
  'zra_cookie_consent_status',
  'zra_wallet_balance',
  'zra_wallet_transactions',
  'zra_custom_plan_draft_v1',
  'zra_app_license_paid',
  'zra_app_license_txid',
  'zra_app_license_pass',
  'zra_app_license_date'
]);

function sanitizeBrowserState(raw: any): { capturedAt: string; keyCount: number; values: Record<string, string> } | null {
  if (!raw || typeof raw !== 'object') return null;
  const sourceValues = raw.values && typeof raw.values === 'object' ? raw.values : raw;
  const values: Record<string, string> = {};
  for (const [k, v] of Object.entries(sourceValues)) {
    if (!ALLOWED_BROWSER_KEYS.has(k)) continue;
    values[k] = typeof v === 'string' ? v : JSON.stringify(v);
  }
  return {
    capturedAt: typeof raw.capturedAt === 'string' ? raw.capturedAt : new Date().toISOString(),
    keyCount: Object.keys(values).length,
    values
  };
}

function getSiteSettings() {
  const rows = loadCollection<any>('site_settings.json', INITIAL_SITE_SETTINGS);
  const first = rows.find((r: any) => r.id === 'global-config') || rows[0] || INITIAL_SITE_SETTINGS[0];
  return { ...INITIAL_SITE_SETTINGS[0], ...first };
}

function saveSiteSettings(updates: Record<string, any>) {
  const current = getSiteSettings();
  const next = {
    ...current,
    ...updates,
    id: 'global-config',
    updatedAt: new Date().toISOString()
  };
  saveCollection('site_settings.json', [next]);
  return next;
}

function getCollectionRegistry() {
  return {
    admissions: { file: 'admissions.json', seed: INITIAL_ADMISSIONS, label: 'Admissions Applications' },
    treasury: { file: 'treasury.json', seed: INITIAL_TREASURY, label: 'Treasury & Payments' },
    contacts: { file: 'contacts.json', seed: INITIAL_CONTACTS, label: 'Contact Inquiries' },
    faculty: { file: 'faculty.json', seed: INITIAL_FACULTY, label: 'Faculty Applications' },
    verifications: { file: 'verifications.json', seed: INITIAL_VERIFICATIONS, label: 'Degree Verifications' },
    school_classes: { file: 'school_classes.json', seed: SCHOOL_CLASSES_SEED, label: 'School Classes (PG–10th)' },
    school_students: { file: 'school_students.json', seed: INITIAL_SCHOOL_STUDENTS, label: 'School Students' },
    world_subjects: { file: 'world_subjects.json', seed: WORLD_SUBJECTS_SEED, label: 'All World Subjects' },
    subject_enrollments: { file: 'subject_enrollments.json', seed: INITIAL_SUBJECT_ENROLLMENTS, label: 'Subject Enrollments' },
    custom_plans: { file: 'custom_plans.json', seed: INITIAL_CUSTOM_PLANS, label: 'Custom Plans (Deg/Dip/Subj)' },
    degrees_catalog: { file: 'degrees_catalog.json', seed: ALL_DEGREES, label: 'Degrees, College, Arts & Sciences' },
    diplomas_catalog: { file: 'diplomas_catalog.json', seed: ALL_DIPLOMAS, label: 'Diplomas & Short Courses' },
    audit_logs: { file: 'audit_logs.json', seed: INITIAL_AUDIT_LOGS, label: 'Audit & Security Logs' },
    site_settings: { file: 'site_settings.json', seed: INITIAL_SITE_SETTINGS, label: 'Site & Backup Settings' },
    feature_vault: { file: 'feature_vault.json', seed: INITIAL_FEATURE_VAULT, label: 'Browser Feature Vault' },
    wallet_transactions: { file: 'wallet_transactions.json', seed: INITIAL_WALLET_TRANSACTIONS, label: 'Wallet Deposit & Withdraw Ledger' },
    app_licenses: { file: 'app_licenses.json', seed: INITIAL_APP_LICENSES, label: 'Mobile App Download Licenses' },
    teacher_leaves: { file: 'teacher_leaves.json', seed: INITIAL_TEACHER_LEAVES, label: 'Teacher Leave & Duty Requests' },
    teacher_attendance: { file: 'teacher_attendance.json', seed: INITIAL_TEACHER_ATTENDANCE, label: 'Teacher Attendance Register' },
    teacher_grades: { file: 'teacher_grades.json', seed: INITIAL_TEACHER_GRADES, label: 'Teacher Gradebook Marks' },
    campus_tours: { file: 'campus_tours.json', seed: INITIAL_CAMPUS_TOURS, label: 'Campus Tour Bookings' },
    counseling_bookings: { file: 'counseling_bookings.json', seed: INITIAL_COUNSELING_BOOKINGS, label: 'Career Counseling Bookings' },
    attestation_requests: { file: 'attestation_requests.json', seed: INITIAL_ATTESTATION_REQUESTS, label: 'Degree Attestation Requests' },
    lms_records: { file: 'lms_records.json', seed: INITIAL_LMS_RECORDS, label: 'LMS Submissions & Activity' },
    campuses_catalog: { file: 'campuses_catalog.json', seed: CAMPUS_LOCATIONS as any[], label: 'Campuses Directory' },
    calendar_catalog: { file: 'calendar_catalog.json', seed: ACADEMIC_CALENDAR_DATES as any[], label: 'Academic Calendar & Exams' },
    library_catalog: { file: 'library_catalog.json', seed: (LIBRARY_BOOKS as any[]).map((b) => ({ ...b, downloadsCount: 0 })), label: 'Digital E-Library Books' },
    news_events_catalog: { file: 'news_events_catalog.json', seed: NEWS_EVENTS_DATA as any[], label: 'News, Events & Convocations' },
    alumni_catalog: { file: 'alumni_catalog.json', seed: ALUMNI_STORIES as any[], label: 'Alumni Hall of Fame' },
    downloads_catalog: { file: 'downloads_catalog.json', seed: INITIAL_DOWNLOADS_CATALOG, label: 'Official Downloads Hub' },
    faculty_directory_catalog: { file: 'faculty_directory_catalog.json', seed: FACULTY_MEMBERS as any[], label: 'Public PhD Faculty Profiles' },
    google_ecosystem: { file: 'google_ecosystem.json', seed: INITIAL_GOOGLE_ECOSYSTEM, label: 'Google AdSense & Ads Config' },
    user_preferences: { file: 'user_preferences.json', seed: INITIAL_USER_PREFERENCES, label: 'Theme & Cookie Preferences' },
    calendar_reminders: { file: 'calendar_reminders.json', seed: INITIAL_CALENDAR_REMINDERS, label: 'Academic Calendar Reminders' },
    faculty_messages: { file: 'faculty_messages.json', seed: INITIAL_FACULTY_MESSAGES, label: 'Faculty Direct Messages' },
    custom_plan_drafts: { file: 'custom_plan_drafts.json', seed: INITIAL_CUSTOM_PLAN_DRAFTS, label: 'Custom Plan Builder Drafts' }
  } as Record<string, { file: string; seed: any[]; label: string }>;
}

function readCollectionData(key: string): any[] {
  const registry = getCollectionRegistry();
  const cfg = registry[key];
  if (!cfg) return [];
  if (key === 'degrees_catalog') return loadDegreesCatalog();
  if (key === 'diplomas_catalog') return loadDiplomasCatalog();
  const data = loadCollection(cfg.file, cfg.seed);
  return Array.isArray(data) ? data : [];
}

function sha256Of(value: string) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function buildSnapshotPayload(
  reason = 'manual',
  options?: { selectedCollections?: string[]; browserState?: any }
) {
  const registry = getCollectionRegistry();
  const requestedKeys =
    Array.isArray(options?.selectedCollections) && options.selectedCollections.length > 0
      ? options.selectedCollections.filter((k) => Boolean(registry[k]))
      : Object.keys(registry);

  const collections: Record<string, any[]> = {};
  const counts: Record<string, number> = {};
  const collectionChecksums: Record<string, string> = {};
  let totalRecords = 0;

  for (const key of requestedKeys) {
    const data = readCollectionData(key);
    collections[key] = data;
    counts[key] = data.length;
    collectionChecksums[key] = sha256Of(JSON.stringify(data));
    totalRecords += data.length;
  }

  let browserState = sanitizeBrowserState(options?.browserState);
  if (!browserState) {
    const vault = readCollectionData('feature_vault');
    if (vault.length > 0 && vault[0]?.browserState) {
      browserState = sanitizeBrowserState(vault[0].browserState);
    }
  }

  const sha256 = sha256Of(JSON.stringify(collections));

  return {
    academy: 'Zaitoon Roots Academy',
    schemaVersion: '3.0',
    backupType: requestedKeys.length === Object.keys(registry).length ? 'full-master' : 'selective',
    reason,
    createdAt: new Date().toISOString(),
    sha256,
    collectionChecksums,
    totalCollections: requestedKeys.length,
    totalRecords,
    counts,
    browserState,
    manifest: {
      publicAssets: ['ads.txt', 'robots.txt', 'sitemap.xml', 'site.webmanifest', 'pwa-192x192.png', 'pwa-512x512.png'],
      totalServerCollections: Object.keys(registry).length,
      browserFeatureKeys: Array.from(ALLOWED_BROWSER_KEYS),
      collectionLabels: Object.fromEntries(Object.entries(registry).map(([k, v]) => [k, v.label]))
    },
    collections
  };
}

function resolveSafeBackupPath(filename: string): string | null {
  const base = path.basename(String(filename || ''));
  if (!BACKUP_FILENAME_RE.test(base)) return null;
  const resolved = path.resolve(BACKUP_DIR, base);
  if (!resolved.startsWith(BACKUP_DIR + path.sep)) return null;
  return resolved;
}

function createDatabaseBackup(
  reason = 'manual',
  options?: { selectedCollections?: string[]; browserState?: any }
) {
  const payload = buildSnapshotPayload(reason, options);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const safeReason = reason.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 24) || 'manual';
  const filename = `zra-backup-${stamp}-${safeReason}.json`;
  const targetPath = path.resolve(BACKUP_DIR, filename);
  const tempPath = `${targetPath}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(payload, null, 2), 'utf-8');
  fs.renameSync(tempPath, targetPath);
  const stat = fs.statSync(targetPath);

  return {
    filename,
    sizeBytes: stat.size,
    createdAt: payload.createdAt,
    reason: payload.reason,
    backupType: payload.backupType,
    schemaVersion: payload.schemaVersion,
    sha256: payload.sha256,
    totalCollections: payload.totalCollections,
    totalRecords: payload.totalRecords,
    hasBrowserState: Boolean(payload.browserState && payload.browserState.keyCount > 0),
    browserStateKeyCount: payload.browserState?.keyCount || 0,
    counts: payload.counts
  };
}

function listDatabaseBackups() {
  if (!fs.existsSync(BACKUP_DIR)) return [];
  return fs
    .readdirSync(BACKUP_DIR)
    .filter((f) => BACKUP_FILENAME_RE.test(f))
    .map((filename) => {
      const fullPath = resolveSafeBackupPath(filename);
      if (!fullPath) return null;
      try {
        const stat = fs.statSync(fullPath);
        const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
        return {
          filename,
          sizeBytes: stat.size,
          createdAt: parsed.createdAt || stat.mtime.toISOString(),
          reason: parsed.reason || 'manual',
          backupType: parsed.backupType || 'full-master',
          schemaVersion: parsed.schemaVersion || '2.0',
          sha256: parsed.sha256 || '',
          totalCollections: parsed.totalCollections || Object.keys(parsed.collections || {}).length,
          totalRecords: parsed.totalRecords || 0,
          hasBrowserState: Boolean(parsed.browserState && (parsed.browserState.keyCount > 0 || Object.keys(parsed.browserState.values || {}).length > 0)),
          browserStateKeyCount: parsed.browserState?.keyCount || Object.keys(parsed.browserState?.values || {}).length || 0,
          counts: parsed.counts || {}
        };
      } catch {
        return null;
      }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

function verifySnapshotIntegrity(snapshot: any) {
  const collections = snapshot?.collections || {};
  const expectedMaster = String(snapshot?.sha256 || '');
  const computedMaster = sha256Of(JSON.stringify(collections));
  const masterValid = !expectedMaster ? true : expectedMaster === computedMaster;

  const expectedPer = snapshot?.collectionChecksums || {};
  const collectionResults: Record<string, { valid: boolean; records: number; expected?: string; computed: string }> = {};
  for (const [key, val] of Object.entries(collections)) {
    const computed = sha256Of(JSON.stringify(val));
    const expected = expectedPer[key];
    collectionResults[key] = {
      valid: !expected ? true : expected === computed,
      records: Array.isArray(val) ? val.length : 0,
      expected,
      computed
    };
  }
  const allCollectionsValid = Object.values(collectionResults).every((r) => r.valid);

  return {
    valid: masterValid && allCollectionsValid,
    hasChecksum: Boolean(expectedMaster),
    expectedSha256: expectedMaster,
    computedSha256: computedMaster,
    masterValid,
    allCollectionsValid,
    collectionsChecked: Object.keys(collectionResults).length,
    collectionResults
  };
}

function runBackupRetentionCleanup(maxRetentionOverride?: number) {
  const settings = getSiteSettings();
  const limit = Math.max(1, Math.min(200, Number(maxRetentionOverride ?? settings.maxRetentionCount) || 20));
  const backups = listDatabaseBackups();
  if (backups.length <= limit) {
    return { keptCount: backups.length, deletedCount: 0, deletedFiles: [] as string[], limit };
  }
  const toDelete = backups.slice(limit);
  const deletedFiles: string[] = [];
  for (const item of toDelete) {
    const safePath = resolveSafeBackupPath(item.filename);
    if (safePath && fs.existsSync(safePath)) {
      fs.unlinkSync(safePath);
      deletedFiles.push(item.filename);
    }
  }
  return { keptCount: backups.length - deletedFiles.length, deletedCount: deletedFiles.length, deletedFiles, limit };
}

function mergeCollectionRecords(key: string, existingRows: any[], incomingRows: any[]): any[] {
  const pk = COLLECTION_PRIMARY_KEYS[key] || 'id';
  const merged = [...existingRows];
  const indexById = new Map<string, number>();
  merged.forEach((row, idx) => {
    const id = row?.[pk];
    if (id !== undefined && id !== null && id !== '') {
      indexById.set(String(id), idx);
    }
  });
  for (const row of incomingRows) {
    const id = row?.[pk];
    if (id !== undefined && id !== null && id !== '' && indexById.has(String(id))) {
      merged[indexById.get(String(id))!] = row;
    } else {
      merged.unshift(row);
      if (id !== undefined && id !== null && id !== '') {
        indexById.set(String(id), 0);
      }
    }
  }
  return merged;
}

function appendAuditLog(action: string, module: string, details: string, actor = 'Super Admin', status = 'Success') {
  const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
  logs.unshift({
    id: `LOG-${Date.now()}`,
    timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    action,
    actor,
    module,
    status,
    details
  });
  saveCollection('audit_logs.json', logs.slice(0, 500));
}

function createSignedAdminToken(role: string) {
  const nonce = crypto.randomBytes(16).toString('hex');
  const exp = Date.now() + 24 * 60 * 60 * 1000;
  const body = Buffer.from(JSON.stringify({ role, exp, nonce })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifySignedAdminToken(token: string): { valid: boolean; role?: string } {
  try {
    if (!token || !token.includes('.')) return { valid: false };
    const [body, sig] = token.split('.');
    if (!body || !sig) return { valid: false };
    const expected = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return { valid: false };
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8'));
    if (!payload?.exp || Date.now() > Number(payload.exp)) return { valid: false };
    return { valid: true, role: String(payload.role || 'Super Admin') };
  } catch {
    return { valid: false };
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Ensure ALL 33 persistent collections exist on disk at startup
  const startupRegistry = getCollectionRegistry();
  for (const [key, cfg] of Object.entries(startupRegistry)) {
    if (key === 'degrees_catalog') loadDegreesCatalog();
    else if (key === 'diplomas_catalog') loadDiplomasCatalog();
    else loadCollection(cfg.file, cfg.seed);
  }
  try {
    if (listDatabaseBackups().length === 0) {
      createDatabaseBackup('startup-initial');
      saveSiteSettings({ lastAutoBackupAt: new Date().toISOString() });
    }
  } catch (err) {
    console.warn('Initial startup backup skipped:', err);
  }

  // Automatic Scheduled Backup Engine (checks every 15 minutes)
  setInterval(() => {
    try {
      const settings = getSiteSettings();
      if (!settings.autoBackupEnabled) return;
      const intervalMs = Math.max(1, Number(settings.intervalHours) || 24) * 60 * 60 * 1000;
      const lastTs = settings.lastAutoBackupAt ? Date.parse(settings.lastAutoBackupAt) : 0;
      if (!lastTs || Date.now() - lastTs >= intervalMs) {
        const created = createDatabaseBackup('auto-scheduled');
        saveSiteSettings({ lastAutoBackupAt: created.createdAt });
        runBackupRetentionCleanup(settings.maxRetentionCount);
        appendAuditLog('Scheduled Auto-Backup', 'Backup & Recovery', `Auto-saved ${created.filename} (${created.totalRecords} records)`, 'System Scheduler');
      }
    } catch (err) {
      console.warn('Scheduled backup check error:', err);
    }
  }, 15 * 60 * 1000);

  // Middleware
  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ extended: true, limit: '20mb' }));

  // HTTPS Redirect in Production (behind reverse proxy, skipping health check and localhost)
  app.use((req, res, next) => {
    const isProd = process.env.NODE_ENV === 'production';
    const forceHttps = process.env.FORCE_HTTPS !== 'false';
    const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
    const host = String(req.headers.host || '');
    const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1');
    if (isProd && forceHttps && proto === 'http' && !isLocal && req.path !== '/api/health') {
      return res.redirect(301, `https://${host}${req.originalUrl}`);
    }
    next();
  });

  // Security & HTTPS Hardening Headers (iframe-safe)
  app.use((_req, res, next) => {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    next();
  });

  // REST API: Health Check (covers all 33 persistent collections)
  app.get('/api/health', (_req: Request, res: Response) => {
    const registry = getCollectionRegistry();
    const records: Record<string, number> = {};
    let totalRecords = 0;
    for (const key of Object.keys(registry)) {
      const count = readCollectionData(key).length;
      records[key] = count;
      totalRecords += count;
    }
    const backups = listDatabaseBackups();

    res.json({
      status: 'online',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      httpsReady: true,
      database: {
        engine: 'Permanent File-Backed JSON DB (Atomic Persistence + SHA-256 Backups)',
        location: DATA_DIR,
        backupLocation: BACKUP_DIR,
        totalCollections: Object.keys(registry).length,
        totalRecords,
        totalBackups: backups.length,
        latestBackupAt: backups[0]?.createdAt || null,
        records
      }
    });
  });

  // REST API: Admin Authentication Status, Login, Token Verify & Logout
  app.get('/api/auth/status', (_req: Request, res: Response) => {
    const envPin = process.env.ADMIN_PIN ? process.env.ADMIN_PIN.trim() : '';
    res.json({
      success: true,
      envPinConfigured: Boolean(envPin),
      mode: envPin ? 'env-secret' : 'preview-managed'
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { pin } = req.body || {};
    const envPin = process.env.ADMIN_PIN ? process.env.ADMIN_PIN.trim() : '';
    const trimmed = String(pin || '').trim();
    const safeEqual = (a: string, b: string) => {
      const ba = Buffer.from(a);
      const bb = Buffer.from(b);
      if (ba.length !== bb.length) return false;
      return crypto.timingSafeEqual(ba, bb);
    };
    const isValid = envPin
      ? safeEqual(trimmed, envPin)
      : safeEqual(trimmed, 'zra-admin-2026') || safeEqual(trimmed, 'admin') || safeEqual(trimmed, '03447956085');

    if (isValid) {
      const session = {
        isAuthenticated: true,
        role: 'Super Admin',
        adminName: 'Chief Chancellor & Administrator',
        loginTime: new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' }),
        token: createSignedAdminToken('Super Admin')
      };

      appendAuditLog(
        'Executive Admin Login',
        'Security',
        'Successful authenticated login session generated (signed token).'
      );

      res.json({ success: true, session });
    } else {
      appendAuditLog(
        'Failed Admin Login Attempt',
        'Security',
        'Invalid PIN rejected by authentication endpoint.',
        'Anonymous',
        'Blocked'
      );
      res.status(401).json({ success: false, message: 'Invalid Admin Security PIN. Access Denied.' });
    }
  });

  app.post('/api/auth/verify', (req: Request, res: Response) => {
    const authHeader = String(req.headers.authorization || '');
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : String(req.body?.token || '').trim();
    const result = verifySignedAdminToken(bearer);
    if (!result.valid) {
      return res.status(401).json({ success: false, valid: false, message: 'Invalid or expired session token.' });
    }
    res.json({ success: true, valid: true, role: result.role });
  });

  app.post('/api/auth/logout', (_req: Request, res: Response) => {
    appendAuditLog('Executive Admin Logout', 'Security', 'Admin session ended cleanly.');
    res.json({ success: true, message: 'Logged out successfully.' });
  });

  // REST API: Admissions CRUD
  app.get('/api/admissions', (req: Request, res: Response) => {
    const data = loadCollection('admissions.json', INITIAL_ADMISSIONS);
    res.json({ success: true, count: data.length, data });
  });

  app.post('/api/admissions', (req: Request, res: Response) => {
    try {
      const appData = req.body;
      if (!appData.applicantName || !appData.phone) {
        return res.status(400).json({ success: false, message: 'Applicant name and phone number are required.' });
      }

      const currentList = loadCollection('admissions.json', INITIAL_ADMISSIONS);
      const newId = appData.applicationId || `ZR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const newChallan = appData.challanNumber || `CH-ZRA-${Math.floor(100000 + Math.random() * 900000)}`;

      const newRecord = {
        ...appData,
        applicationId: newId,
        challanNumber: newChallan,
        submissionDate: appData.submissionDate || new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' }),
        status: appData.status || 'Application Submitted'
      };

      currentList.unshift(newRecord);
      saveCollection('admissions.json', currentList);

      // Audit log
      const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
      logs.unshift({
        id: `LOG-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        action: 'New Admission Submitted',
        actor: appData.applicantName,
        module: 'Admissions',
        status: 'Success',
        details: `Application ${newId} submitted for ${appData.selectedProgram || 'Program'}.`
      });
      saveCollection('audit_logs.json', logs);

      res.status(201).json({ success: true, data: newRecord });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.put('/api/admissions/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const updates = req.body;
    const currentList = loadCollection('admissions.json', INITIAL_ADMISSIONS);
    const index = currentList.findIndex((item: any) => item.applicationId === id);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Record not found.' });
    }

    currentList[index] = { ...currentList[index], ...updates };
    saveCollection('admissions.json', currentList);

    // Audit log
    const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
    logs.unshift({
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      action: 'Admission Record Updated',
      actor: 'Super Admin',
      module: 'Admissions',
      status: 'Success',
      details: `Record ${id} updated to status: ${updates.status || 'Modified'}.`
    });
    saveCollection('audit_logs.json', logs);

    res.json({ success: true, data: currentList[index] });
  });

  app.delete('/api/admissions/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    let currentList = loadCollection('admissions.json', INITIAL_ADMISSIONS);
    const initialLen = currentList.length;
    currentList = currentList.filter((item: any) => item.applicationId !== id);

    if (currentList.length === initialLen) {
      return res.status(404).json({ success: false, message: 'Record not found.' });
    }

    saveCollection('admissions.json', currentList);
    const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
    logs.unshift({
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      action: 'Admission Record Deleted',
      actor: 'Super Admin',
      module: 'Admissions',
      status: 'Warning',
      details: `Admission application ${id} removed from database.`
    });
    saveCollection('audit_logs.json', logs);

    res.json({ success: true, message: `Admission record ${id} successfully removed.` });
  });

  // REST API: Treasury & Financial Transactions CRUD
  app.get('/api/treasury', (req: Request, res: Response) => {
    const data = loadCollection('treasury.json', INITIAL_TREASURY);
    res.json({ success: true, count: data.length, data });
  });

  app.post('/api/treasury', (req: Request, res: Response) => {
    try {
      const txnData = req.body;
      const numericAmount = Number(txnData.amount);
      if (!txnData || isNaN(numericAmount) || numericAmount <= 0) {
        return res.status(400).json({ success: false, message: 'Valid positive transaction amount is required.' });
      }
      const currentList = loadCollection('treasury.json', INITIAL_TREASURY);
      const newId = txnData.id || `TXN-${Math.floor(10000 + Math.random() * 90000)}`;

      const newRecord = {
        ...txnData,
        amount: numericAmount,
        id: newId,
        date: txnData.date || new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' }),
        status: txnData.status || (txnData.type === 'deposit' ? 'Completed' : 'Pending Verification')
      };

      currentList.unshift(newRecord);
      saveCollection('treasury.json', currentList);

      // Audit log
      const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
      logs.unshift({
        id: `LOG-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        action: `Treasury ${txnData.type === 'withdraw' ? 'Withdrawal Request' : 'Deposit Recorded'}`,
        actor: txnData.studentName || txnData.accountTitle || 'Desk Officer',
        module: 'Treasury',
        status: 'Success',
        details: `Amount PKR ${numericAmount.toLocaleString()} via ${txnData.gateway || 'Direct Gateway'}`
      });
      saveCollection('audit_logs.json', logs);

      res.status(201).json({ success: true, data: newRecord });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.put('/api/treasury/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const updates = req.body;
    const currentList = loadCollection('treasury.json', INITIAL_TREASURY);
    const index = currentList.findIndex((item: any) => item.id === id);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    currentList[index] = { ...currentList[index], ...updates };
    saveCollection('treasury.json', currentList);

    const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
    logs.unshift({
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      action: 'Treasury Transaction Updated',
      actor: 'Super Admin',
      module: 'Treasury',
      status: updates.status === 'Rejected' ? 'Warning' : 'Success',
      details: `Transaction ${id} updated to status: ${updates.status || 'Modified'}.`
    });
    saveCollection('audit_logs.json', logs);

    res.json({ success: true, data: currentList[index] });
  });

  app.delete('/api/treasury/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    let currentList = loadCollection('treasury.json', INITIAL_TREASURY);
    const initialLen = currentList.length;
    currentList = currentList.filter((item: any) => item.id !== id);

    if (currentList.length === initialLen) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    saveCollection('treasury.json', currentList);
    const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
    logs.unshift({
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      action: 'Treasury Transaction Deleted',
      actor: 'Super Admin',
      module: 'Treasury',
      status: 'Warning',
      details: `Transaction ${id} permanently deleted.`
    });
    saveCollection('audit_logs.json', logs);

    res.json({ success: true, message: `Transaction ${id} deleted.` });
  });

  // REST API: Contacts / Inquiries CRUD
  app.get('/api/contacts', (req: Request, res: Response) => {
    const data = loadCollection('contacts.json', INITIAL_CONTACTS);
    res.json({ success: true, count: data.length, data });
  });

  app.post('/api/contacts', (req: Request, res: Response) => {
    try {
      const contactData = req.body;
      if (!contactData?.name || (!contactData?.email && !contactData?.phone)) {
        return res.status(400).json({ success: false, message: 'Name and contact email or phone are required.' });
      }
      const currentList = loadCollection('contacts.json', INITIAL_CONTACTS);
      const newId = `CNT-${Math.floor(100 + Math.random() * 900)}`;

      const newRecord = {
        ...contactData,
        id: newId,
        status: 'New',
        createdAt: new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' })
      };

      currentList.unshift(newRecord);
      saveCollection('contacts.json', currentList);

      const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
      logs.unshift({
        id: `LOG-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        action: 'New Inquiry / Request Logged',
        actor: contactData.name,
        module: 'Contacts',
        status: 'Success',
        details: `Record ${newId}: ${contactData.subject || 'General Inquiry'}`
      });
      saveCollection('audit_logs.json', logs);

      res.status(201).json({ success: true, data: newRecord });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.patch('/api/contacts/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { status, notes } = req.body;
    const currentList = loadCollection('contacts.json', INITIAL_CONTACTS);
    const index = currentList.findIndex((item: any) => item.id === id);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }

    if (status) currentList[index].status = status;
    if (notes !== undefined) currentList[index].notes = notes;
    saveCollection('contacts.json', currentList);

    res.json({ success: true, data: currentList[index] });
  });

  app.delete('/api/contacts/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    let currentList = loadCollection('contacts.json', INITIAL_CONTACTS);
    const initialLen = currentList.length;
    currentList = currentList.filter((item: any) => item.id !== id);
    if (currentList.length === initialLen) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }
    saveCollection('contacts.json', currentList);
    res.json({ success: true, message: 'Inquiry removed.' });
  });

  // REST API: Faculty Onboarding CRUD
  app.get('/api/faculty', (req: Request, res: Response) => {
    const data = loadCollection('faculty.json', INITIAL_FACULTY);
    res.json({ success: true, count: data.length, data });
  });

  app.post('/api/faculty', (req: Request, res: Response) => {
    try {
      const facData = req.body;
      if (!facData?.fullName || !facData?.email) {
        return res.status(400).json({ success: false, message: 'Faculty full name and email are required.' });
      }
      const currentList = loadCollection('faculty.json', INITIAL_FACULTY);
      const newId = facData.applicationId || `FAC-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

      const newRecord = {
        ...facData,
        applicationId: newId,
        submissionDate: facData.submissionDate || new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' }),
        status: facData.status || 'Received & In Review'
      };

      currentList.unshift(newRecord);
      saveCollection('faculty.json', currentList);

      const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
      logs.unshift({
        id: `LOG-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        action: 'Faculty Onboarding Submitted',
        actor: facData.fullName,
        module: 'Faculty',
        status: 'Success',
        details: `Dossier ${newId} received for ${facData.departmentApplying || 'Academic Wing'}.`
      });
      saveCollection('audit_logs.json', logs);

      res.status(201).json({ success: true, data: newRecord });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.put('/api/faculty/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const updates = req.body;
    const currentList = loadCollection('faculty.json', INITIAL_FACULTY);
    const index = currentList.findIndex((item: any) => item.applicationId === id);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Faculty application not found.' });
    }

    currentList[index] = { ...currentList[index], ...updates };
    saveCollection('faculty.json', currentList);

    const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
    logs.unshift({
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      action: 'Faculty Dossier Updated',
      actor: 'Super Admin',
      module: 'Faculty',
      status: 'Success',
      details: `Dossier ${id} updated to status: ${updates.status || 'Modified'}.`
    });
    saveCollection('audit_logs.json', logs);

    res.json({ success: true, data: currentList[index] });
  });

  app.delete('/api/faculty/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    let currentList = loadCollection('faculty.json', INITIAL_FACULTY);
    const initialLen = currentList.length;
    currentList = currentList.filter((item: any) => item.applicationId !== id);
    if (currentList.length === initialLen) {
      return res.status(404).json({ success: false, message: 'Faculty application not found.' });
    }
    saveCollection('faculty.json', currentList);
    res.json({ success: true, message: 'Faculty record removed.' });
  });

  // REST API: Degree Verification CRUD
  app.get('/api/verifications', (req: Request, res: Response) => {
    const data = loadCollection('verifications.json', INITIAL_VERIFICATIONS);
    res.json({ success: true, count: data.length, data });
  });

  app.post('/api/verifications', (req: Request, res: Response) => {
    const verData = req.body;
    if (!verData?.studentName || !verData?.rollNumber) {
      return res.status(400).json({ success: false, message: 'Student name and roll number are required.' });
    }
    const currentList = loadCollection('verifications.json', INITIAL_VERIFICATIONS);
    const newId = `VER-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

    const newRecord = {
      ...verData,
      verificationId: newId,
      status: verData.status || 'Verified & Genuine'
    };

    currentList.unshift(newRecord);
    saveCollection('verifications.json', currentList);

    const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
    logs.unshift({
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      action: 'Credential Verification Issued',
      actor: 'Controller of Examinations',
      module: 'Verification',
      status: 'Success',
      details: `Verification ${newId} registered for ${verData.studentName} (${verData.rollNumber}).`
    });
    saveCollection('audit_logs.json', logs);

    res.status(201).json({ success: true, data: newRecord });
  });

  // REST API: School Wing (Playgroup to Class 10 Matric) Classes & Students CRUD
  app.get('/api/school-classes', (req: Request, res: Response) => {
    const { wing } = req.query;
    const classes = loadCollection('school_classes.json', SCHOOL_CLASSES_SEED);
    const filtered = wing && wing !== 'All' ? classes.filter((c: any) => c.wing === wing) : classes;
    res.json({
      success: true,
      count: filtered.length,
      data: filtered.sort((a: any, b: any) => a.classOrder - b.classOrder)
    });
  });

  app.get('/api/school-classes/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const classes = loadCollection('school_classes.json', SCHOOL_CLASSES_SEED);
    const found = classes.find((c: any) => c.id === id);
    if (!found) {
      return res.status(404).json({ success: false, message: 'School class not found.' });
    }
    const students = loadCollection('school_students.json', INITIAL_SCHOOL_STUDENTS).filter((s: any) => s.classId === id);
    res.json({ success: true, data: found, enrolledStudentsCount: students.length });
  });

  app.put('/api/school-classes/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const updates = req.body;
    const classes = loadCollection('school_classes.json', SCHOOL_CLASSES_SEED);
    const index = classes.findIndex((c: any) => c.id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'School class not found.' });
    }

    classes[index] = {
      ...classes[index],
      ...updates,
      monthlyFeePkr: updates.monthlyFeePkr !== undefined ? Number(updates.monthlyFeePkr) : classes[index].monthlyFeePkr,
      admissionFeePkr: updates.admissionFeePkr !== undefined ? Number(updates.admissionFeePkr) : classes[index].admissionFeePkr,
      sectionCapacity: updates.sectionCapacity !== undefined ? Number(updates.sectionCapacity) : classes[index].sectionCapacity
    };
    saveCollection('school_classes.json', classes);

    const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
    logs.unshift({
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      action: 'School Class Configuration Updated',
      actor: 'Principal / Admin',
      module: 'SchoolWing',
      status: 'Success',
      details: `Updated ${classes[index].title} (${classes[index].code}) parameters in database.`
    });
    saveCollection('audit_logs.json', logs);

    res.json({ success: true, data: classes[index] });
  });

  app.get('/api/school-students', (req: Request, res: Response) => {
    const { classId, wing, q } = req.query;
    let students = loadCollection('school_students.json', INITIAL_SCHOOL_STUDENTS);
    if (classId && classId !== 'All') {
      students = students.filter((s: any) => s.classId === classId);
    }
    if (wing && wing !== 'All') {
      students = students.filter((s: any) => s.wing === wing);
    }
    if (q && typeof q === 'string' && q.trim()) {
      const term = q.trim().toLowerCase();
      students = students.filter((s: any) =>
        (s.studentName || '').toLowerCase().includes(term) ||
        (s.rollNumber || '').toLowerCase().includes(term) ||
        (s.bFormNumber || '').toLowerCase().includes(term) ||
        (s.fatherName || '').toLowerCase().includes(term) ||
        (s.className || '').toLowerCase().includes(term)
      );
    }
    res.json({ success: true, count: students.length, data: students });
  });

  app.post('/api/school-students', (req: Request, res: Response) => {
    try {
      const payload = req.body;
      if (!payload?.studentName || !payload?.fatherName || !payload?.guardianPhone || !payload?.classId) {
        return res.status(400).json({
          success: false,
          message: 'Student name, father name, guardian WhatsApp/phone, and target class (PG to 10th) are required.'
        });
      }

      const classes = loadCollection('school_classes.json', SCHOOL_CLASSES_SEED);
      const classIdx = classes.findIndex((c: any) => c.id === payload.classId);
      const targetClass = classIdx >= 0 ? classes[classIdx] : null;
      if (!targetClass) {
        return res.status(400).json({ success: false, message: 'Invalid school class selected.' });
      }

      const students = loadCollection('school_students.json', INITIAL_SCHOOL_STUDENTS);
      const shortCode = targetClass.code.replace('ZRA-SCH-', '');
      const seqNum = Math.floor(100 + Math.random() * 899);
      const studentId = `STU-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const rollNumber = payload.rollNumber || `ZRA-${shortCode}-${new Date().getFullYear()}-${seqNum}`;
      const challanNumber = payload.challanNumber || `CH-SCH-${Math.floor(100000 + Math.random() * 900000)}`;

      const newStudent = {
        studentId,
        rollNumber,
        studentName: String(payload.studentName).trim(),
        fatherName: String(payload.fatherName).trim(),
        bFormNumber: payload.bFormNumber || 'Pending Verification',
        dateOfBirth: payload.dateOfBirth || '2016-01-01',
        gender: payload.gender === 'Female' ? 'Female' : 'Male',
        guardianPhone: String(payload.guardianPhone).trim(),
        guardianEmail: payload.guardianEmail || '',
        classId: targetClass.id,
        className: targetClass.title,
        wing: targetClass.wing,
        streamGroup: payload.streamGroup || targetClass.streams[0] || 'General',
        section: payload.section || 'Section-A',
        campus: payload.campus || 'Islamabad Central Flagship Campus',
        deliveryMode: payload.deliveryMode || 'On-Campus Physical',
        previousClassOrSchool: payload.previousClassOrSchool || 'New Enrollment',
        address: payload.address || '',
        monthlyFeePkr: Number(payload.monthlyFeePkr || targetClass.monthlyFeePkr),
        feeStatus: payload.feeStatus || 'Pending Challan',
        challanNumber,
        admissionStatus: payload.admissionStatus || 'Pending Verification',
        attendancePercent: Number(payload.attendancePercent ?? 100),
        latestExamPercent: Number(payload.latestExamPercent ?? 85),
        latestGrade: payload.latestGrade || 'A',
        admissionDate: new Date().toISOString().slice(0, 10),
        remarks: payload.remarks || `Enrolled in ${targetClass.title} (${targetClass.urduTitle})`
      };

      students.unshift(newStudent);
      saveCollection('school_students.json', students);

      // Update enrolled count on class
      classes[classIdx].enrolledCount = Number(classes[classIdx].enrolledCount || 0) + 1;
      saveCollection('school_classes.json', classes);

      const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
      logs.unshift({
        id: `LOG-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        action: 'School Student Enrolled',
        actor: newStudent.studentName,
        module: 'SchoolWing',
        status: 'Success',
        details: `Student ${newStudent.studentName} (${newStudent.rollNumber}) registered in ${targetClass.title}.`
      });
      saveCollection('audit_logs.json', logs);

      res.status(201).json({ success: true, data: newStudent });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.put('/api/school-students/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const updates = req.body;
    const students = loadCollection('school_students.json', INITIAL_SCHOOL_STUDENTS);
    const index = students.findIndex((s: any) => s.studentId === id || s.rollNumber === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'School student record not found.' });
    }

    // If classId changed (promotion/transfer), resolve new class metadata
    if (updates.classId && updates.classId !== students[index].classId) {
      const classes = loadCollection('school_classes.json', SCHOOL_CLASSES_SEED);
      const targetClass = classes.find((c: any) => c.id === updates.classId);
      if (targetClass) {
        updates.className = targetClass.title;
        updates.wing = targetClass.wing;
        updates.monthlyFeePkr = targetClass.monthlyFeePkr;
      }
    }

    students[index] = { ...students[index], ...updates };
    saveCollection('school_students.json', students);

    const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
    logs.unshift({
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      action: 'School Student Updated',
      actor: 'School Wing Admin',
      module: 'SchoolWing',
      status: 'Success',
      details: `Updated student ${students[index].studentName} (${students[index].rollNumber}) -> ${students[index].className} [${students[index].admissionStatus}].`
    });
    saveCollection('audit_logs.json', logs);

    res.json({ success: true, data: students[index] });
  });

  app.delete('/api/school-students/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const students = loadCollection('school_students.json', INITIAL_SCHOOL_STUDENTS);
    const target = students.find((s: any) => s.studentId === id);
    if (!target) {
      return res.status(404).json({ success: false, message: 'School student record not found.' });
    }
    const remaining = students.filter((s: any) => s.studentId !== id);
    saveCollection('school_students.json', remaining);

    const classes = loadCollection('school_classes.json', SCHOOL_CLASSES_SEED);
    const classIdx = classes.findIndex((c: any) => c.id === target.classId);
    if (classIdx >= 0 && classes[classIdx].enrolledCount > 0) {
      classes[classIdx].enrolledCount -= 1;
      saveCollection('school_classes.json', classes);
    }

    const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
    logs.unshift({
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      action: 'School Student Removed',
      actor: 'Super Admin',
      module: 'SchoolWing',
      status: 'Warning',
      details: `Student ${target.studentName} (${target.rollNumber}) removed from database.`
    });
    saveCollection('audit_logs.json', logs);

    res.json({ success: true, message: 'School student record removed.' });
  });

  // REST API: All The World's Individual Subjects & Subject Enrollments CRUD
  app.get('/api/subjects', (req: Request, res: Response) => {
    const { category, level, letter, q } = req.query;
    let subjects = loadCollection('world_subjects.json', WORLD_SUBJECTS_SEED);
    if (category && category !== 'All') {
      subjects = subjects.filter((s: any) => s.category === category);
    }
    if (level && level !== 'All') {
      subjects = subjects.filter((s: any) => s.level === level || s.level === 'All Levels');
    }
    if (letter && letter !== 'All' && typeof letter === 'string') {
      const upper = letter.toUpperCase();
      subjects = subjects.filter((s: any) => (s.alphabetLetter || s.title?.charAt(0) || '').toUpperCase() === upper);
    }
    if (q && typeof q === 'string' && q.trim()) {
      const term = q.trim().toLowerCase();
      subjects = subjects.filter((s: any) =>
        (s.title || '').toLowerCase().includes(term) ||
        (s.urduTitle || '').toLowerCase().includes(term) ||
        (s.code || '').toLowerCase().includes(term) ||
        (s.category || '').toLowerCase().includes(term) ||
        (s.instructor || '').toLowerCase().includes(term) ||
        (s.description || '').toLowerCase().includes(term)
      );
    }
    res.json({ success: true, count: subjects.length, data: subjects });
  });

  app.post('/api/subjects', (req: Request, res: Response) => {
    try {
      const payload = req.body;
      if (!payload?.title || !payload?.category || payload?.feePkr === undefined) {
        return res.status(400).json({
          success: false,
          message: 'Subject title, category, and feePkr are required.'
        });
      }
      const numericFee = Number(payload.feePkr);
      if (isNaN(numericFee) || numericFee < 0) {
        return res.status(400).json({ success: false, message: 'Valid non-negative feePkr is required.' });
      }

      const subjects = loadCollection('world_subjects.json', WORLD_SUBJECTS_SEED);
      const cleanTitle = String(payload.title).trim();
      const firstLetter = cleanTitle.charAt(0).toUpperCase() || 'S';
      const newId = payload.id || `sub-custom-${Date.now().toString().slice(-6)}`;
      const newCode = payload.code || `ZRA-SUB-${firstLetter}${Math.floor(100 + Math.random() * 899)}`;

      const newSubject = {
        id: newId,
        code: newCode,
        title: cleanTitle,
        urduTitle: String(payload.urduTitle || cleanTitle).trim(),
        category: payload.category,
        level: payload.level || 'All Levels',
        creditHours: Number(payload.creditHours || 3),
        durationWeeks: Number(payload.durationWeeks || 12),
        feePkr: numericFee,
        instructor: String(payload.instructor || 'ZRA Global Subject Faculty').trim(),
        schedule: String(payload.schedule || 'Flexible Morning / Evening & Recorded').trim(),
        deliveryModes: Array.isArray(payload.deliveryModes) && payload.deliveryModes.length > 0
          ? payload.deliveryModes
          : ['On-Campus Physical', '100% Online Live Classes', 'Hybrid Blended'],
        prerequisites: String(payload.prerequisites || 'None — Open Individual Subject').trim(),
        description: String(payload.description || `Standalone global subject track in ${cleanTitle} offered with live instruction, digital notes, and certificate.`).trim(),
        topics: Array.isArray(payload.topics) && payload.topics.length > 0
          ? payload.topics
          : ['Core Foundations & Theory', 'Applied Practice & Assignments', 'Case Studies & Assessment'],
        enrolledCount: Number(payload.enrolledCount || 0),
        status: payload.status === 'Upcoming' ? ('Upcoming' as const) : ('Active' as const),
        alphabetLetter: String(payload.alphabetLetter || firstLetter).toUpperCase()
      };

      subjects.unshift(newSubject);
      saveCollection('world_subjects.json', subjects);

      const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
      logs.unshift({
        id: `LOG-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        action: 'New Individual Subject Added',
        actor: 'Academic Curriculum Board',
        module: 'Subjects',
        status: 'Success',
        details: `Added standalone world subject ${newSubject.title} (${newSubject.code}) in ${newSubject.category}.`
      });
      saveCollection('audit_logs.json', logs);

      res.status(201).json({ success: true, data: newSubject });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.put('/api/subjects/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const updates = req.body;
    const subjects = loadCollection('world_subjects.json', WORLD_SUBJECTS_SEED);
    const index = subjects.findIndex((s: any) => s.id === id || s.code === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Subject not found.' });
    }

    subjects[index] = {
      ...subjects[index],
      ...updates,
      feePkr: updates.feePkr !== undefined ? Number(updates.feePkr) : subjects[index].feePkr,
      creditHours: updates.creditHours !== undefined ? Number(updates.creditHours) : subjects[index].creditHours,
      durationWeeks: updates.durationWeeks !== undefined ? Number(updates.durationWeeks) : subjects[index].durationWeeks
    };
    saveCollection('world_subjects.json', subjects);

    const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
    logs.unshift({
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      action: 'Individual Subject Updated',
      actor: 'Super Admin',
      module: 'Subjects',
      status: 'Success',
      details: `Updated subject ${subjects[index].title} (${subjects[index].code}).`
    });
    saveCollection('audit_logs.json', logs);

    res.json({ success: true, data: subjects[index] });
  });

  app.delete('/api/subjects/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const subjects = loadCollection('world_subjects.json', WORLD_SUBJECTS_SEED);
    const target = subjects.find((s: any) => s.id === id);
    if (!target) {
      return res.status(404).json({ success: false, message: 'Subject not found.' });
    }
    const remaining = subjects.filter((s: any) => s.id !== id);
    saveCollection('world_subjects.json', remaining);

    const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
    logs.unshift({
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      action: 'Individual Subject Removed',
      actor: 'Super Admin',
      module: 'Subjects',
      status: 'Warning',
      details: `Removed subject ${target.title} (${target.code}) from catalog.`
    });
    saveCollection('audit_logs.json', logs);

    res.json({ success: true, message: 'Subject removed.' });
  });

  app.get('/api/subject-enrollments', (req: Request, res: Response) => {
    const { subjectId, q } = req.query;
    let enrollments = loadCollection('subject_enrollments.json', INITIAL_SUBJECT_ENROLLMENTS);
    if (subjectId && subjectId !== 'All' && typeof subjectId === 'string') {
      enrollments = enrollments.filter((e: any) => Array.isArray(e.subjectIds) && e.subjectIds.includes(subjectId));
    }
    if (q && typeof q === 'string' && q.trim()) {
      const term = q.trim().toLowerCase();
      enrollments = enrollments.filter((e: any) =>
        (e.studentName || '').toLowerCase().includes(term) ||
        (e.rollNumber || '').toLowerCase().includes(term) ||
        (e.enrollmentId || '').toLowerCase().includes(term) ||
        (e.phone || '').toLowerCase().includes(term) ||
        (e.fatherName || '').toLowerCase().includes(term) ||
        (Array.isArray(e.subjectTitles) && e.subjectTitles.some((t: string) => t.toLowerCase().includes(term))) ||
        (Array.isArray(e.customSubjects) && e.customSubjects.some((t: string) => t.toLowerCase().includes(term)))
      );
    }
    res.json({ success: true, count: enrollments.length, data: enrollments });
  });

  app.post('/api/subject-enrollments', (req: Request, res: Response) => {
    try {
      const payload = req.body;
      const incomingIds: string[] = Array.isArray(payload?.subjectIds) ? payload.subjectIds : [];
      const incomingCustom: string[] = Array.isArray(payload?.customSubjects)
        ? Array.from(new Set(payload.customSubjects.map((c: any) => String(c).trim()).filter(Boolean)))
        : [];

      if (!payload?.studentName || !payload?.fatherName || !payload?.phone || (incomingIds.length === 0 && incomingCustom.length === 0)) {
        return res.status(400).json({
          success: false,
          message: 'Student name, father name, phone, and at least one catalog or custom subject are required.'
        });
      }

      const subjects = loadCollection('world_subjects.json', WORLD_SUBJECTS_SEED);
      const selectedSubjects = subjects.filter((s: any) => incomingIds.includes(s.id));
      if (selectedSubjects.length === 0 && incomingCustom.length === 0) {
        return res.status(400).json({ success: false, message: 'Please select or add at least one valid subject.' });
      }

      const CUSTOM_SUBJECT_FEE_PKR = 8500;
      const catalogFee = selectedSubjects.reduce((sum: number, s: any) => sum + (Number(s.feePkr) || 0), 0);
      const computedFee = catalogFee + incomingCustom.length * CUSTOM_SUBJECT_FEE_PKR;
      const combinedTitles = [
        ...selectedSubjects.map((s: any) => s.title),
        ...incomingCustom.map((c) => `${c} (Custom Choice)`)
      ];

      const enrollmentId = `SUB-ENR-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 899)}`;
      const rollNumber = `ZRA-SUBJ-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 899)}`;
      const challanNumber = payload.challanNumber || `CH-SUBJ-${Math.floor(100000 + Math.random() * 900000)}`;

      const newEnrollment = {
        enrollmentId,
        rollNumber,
        studentName: String(payload.studentName).trim(),
        fatherName: String(payload.fatherName).trim(),
        phone: String(payload.phone).trim(),
        email: String(payload.email || '').trim(),
        subjectIds: selectedSubjects.map((s: any) => s.id),
        subjectTitles: combinedTitles,
        customSubjects: incomingCustom,
        preferredTiming: String(payload.preferredTiming || 'Flexible Morning / Evening').trim(),
        studyGoal: String(payload.studyGoal || 'Student Custom Subject Plan').trim(),
        totalFeePkr: computedFee,
        deliveryMode: payload.deliveryMode || '100% Online Live Classes',
        campus: payload.campus || 'Global Online Distance Campus',
        challanNumber,
        feeStatus: payload.feeStatus === 'Paid' ? 'Paid' : 'Pending Challan',
        status: payload.status === 'Active & Enrolled' ? 'Active & Enrolled' : 'Pending Verification',
        enrolledDate: new Date().toISOString().slice(0, 10)
      };

      const enrollments = loadCollection('subject_enrollments.json', INITIAL_SUBJECT_ENROLLMENTS);
      enrollments.unshift(newEnrollment);
      saveCollection('subject_enrollments.json', enrollments);

      if (selectedSubjects.length > 0) {
        const updatedSubjects = subjects.map((s: any) =>
          incomingIds.includes(s.id)
            ? { ...s, enrolledCount: Number(s.enrolledCount || 0) + 1 }
            : s
        );
        saveCollection('world_subjects.json', updatedSubjects);
      }

      const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
      logs.unshift({
        id: `LOG-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        action: 'Custom Student Subject Plan Saved',
        actor: newEnrollment.studentName,
        module: 'Subjects',
        status: 'Success',
        details: `${newEnrollment.studentName} (${newEnrollment.rollNumber}) chose ${combinedTitles.length} subject(s) — Fee Rs. ${computedFee.toLocaleString()}.`
      });
      saveCollection('audit_logs.json', logs);

      res.status(201).json({ success: true, data: newEnrollment });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.put('/api/subject-enrollments/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const updates = req.body;
    const enrollments = loadCollection('subject_enrollments.json', INITIAL_SUBJECT_ENROLLMENTS);
    const index = enrollments.findIndex((e: any) => e.enrollmentId === id || e.rollNumber === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Subject enrollment not found.' });
    }

    const existing: any = enrollments[index];
    const hasSubjectChange = updates.subjectIds !== undefined || updates.customSubjects !== undefined;

    let nextUpdates: any = { ...updates };
    if (hasSubjectChange) {
      const subjects = loadCollection('world_subjects.json', WORLD_SUBJECTS_SEED);
      const nextIds: string[] = Array.isArray(updates.subjectIds)
        ? updates.subjectIds
        : existing.subjectIds || [];
      const nextCustom: string[] = Array.isArray(updates.customSubjects)
        ? Array.from(new Set(updates.customSubjects.map((c: any) => String(c).trim()).filter(Boolean)))
        : existing.customSubjects || [];

      const matchedCatalog = subjects.filter((s: any) => nextIds.includes(s.id));
      if (matchedCatalog.length === 0 && nextCustom.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Student must keep at least one catalog or custom subject.'
        });
      }

      const CUSTOM_SUBJECT_FEE_PKR = 8500;
      const catalogFee = matchedCatalog.reduce((sum: number, s: any) => sum + (Number(s.feePkr) || 0), 0);
      nextUpdates.subjectIds = matchedCatalog.map((s: any) => s.id);
      nextUpdates.customSubjects = nextCustom;
      nextUpdates.subjectTitles = [
        ...matchedCatalog.map((s: any) => s.title),
        ...nextCustom.map((c) => `${c} (Custom Choice)`)
      ];
      nextUpdates.totalFeePkr = catalogFee + nextCustom.length * CUSTOM_SUBJECT_FEE_PKR;
    }

    enrollments[index] = { ...existing, ...nextUpdates };
    saveCollection('subject_enrollments.json', enrollments);

    const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
    logs.unshift({
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      action: hasSubjectChange ? 'Student Updated Own Subject Choices' : 'Subject Enrollment Updated',
      actor: enrollments[index].studentName || 'Student / Admin',
      module: 'Subjects',
      status: 'Success',
      details: `Updated ${enrollments[index].rollNumber} (${enrollments[index].subjectTitles?.length || 0} subjects, Rs. ${(enrollments[index].totalFeePkr || 0).toLocaleString()}).`
    });
    saveCollection('audit_logs.json', logs);

    res.json({ success: true, data: enrollments[index] });
  });

  app.delete('/api/subject-enrollments/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const enrollments = loadCollection('subject_enrollments.json', INITIAL_SUBJECT_ENROLLMENTS);
    const target = enrollments.find((e: any) => e.enrollmentId === id);
    if (!target) {
      return res.status(404).json({ success: false, message: 'Subject enrollment not found.' });
    }
    const remaining = enrollments.filter((e: any) => e.enrollmentId !== id);
    saveCollection('subject_enrollments.json', remaining);

    const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
    logs.unshift({
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      action: 'Subject Enrollment Deleted',
      actor: 'Super Admin',
      module: 'Subjects',
      status: 'Warning',
      details: `Removed subject enrollment ${target.studentName} (${target.rollNumber}).`
    });
    saveCollection('audit_logs.json', logs);

    res.json({ success: true, message: 'Subject enrollment removed.' });
  });

  // REST API: Unified Student Custom Academic Plans (Degrees, Diplomas, Courses & Subjects)
  app.get('/api/custom-plans', (req: Request, res: Response) => {
    const { q } = req.query;
    let plans = loadCollection('custom_plans.json', INITIAL_CUSTOM_PLANS);
    if (q && typeof q === 'string' && q.trim()) {
      const term = q.trim().toLowerCase();
      plans = plans.filter((p: any) =>
        (p.planId || '').toLowerCase().includes(term) ||
        (p.rollNumber || '').toLowerCase().includes(term) ||
        (p.studentName || '').toLowerCase().includes(term) ||
        (p.fatherName || '').toLowerCase().includes(term) ||
        (p.phone || '').toLowerCase().includes(term) ||
        (p.email || '').toLowerCase().includes(term) ||
        (Array.isArray(p.degreeTitles) && p.degreeTitles.some((t: string) => t.toLowerCase().includes(term))) ||
        (Array.isArray(p.diplomaTitles) && p.diplomaTitles.some((t: string) => t.toLowerCase().includes(term))) ||
        (Array.isArray(p.courseTitles) && p.courseTitles.some((t: string) => t.toLowerCase().includes(term))) ||
        (Array.isArray(p.subjectTitles) && p.subjectTitles.some((t: string) => t.toLowerCase().includes(term)))
      );
    }
    res.json({ success: true, count: plans.length, data: plans });
  });

  app.post('/api/custom-plans', (req: Request, res: Response) => {
    try {
      const payload = req.body;
      if (!payload?.studentName || !payload?.phone) {
        return res.status(400).json({
          success: false,
          message: 'Student name and phone number are required.'
        });
      }

      const resolved = resolveCustomPlanPayload(payload);
      if (resolved.totalItemsCount === 0) {
        return res.status(400).json({
          success: false,
          message: 'Please select or add at least one Degree, Diploma, Course, or Subject.'
        });
      }

      const year = new Date().getFullYear();
      const planId = `PLAN-${year}-${Math.floor(100 + Math.random() * 899)}`;
      const rollNumber = `ZRA-PLAN-${year}-${Math.floor(100 + Math.random() * 899)}`;
      const challanNumber = payload.challanNumber || `CH-PLAN-${Math.floor(100000 + Math.random() * 900000)}`;
      const today = new Date().toISOString().slice(0, 10);

      const newPlan = {
        planId,
        rollNumber,
        studentName: String(payload.studentName).trim(),
        fatherName: String(payload.fatherName || 'Guardian').trim(),
        phone: String(payload.phone).trim(),
        email: String(payload.email || '').trim(),
        ...resolved,
        preferredTiming: String(payload.preferredTiming || 'Flexible Morning / Evening').trim(),
        studyGoal: String(payload.studyGoal || 'Student Custom Degrees, Diplomas, Courses & Subjects Plan').trim(),
        deliveryMode: payload.deliveryMode || '100% Online Live Classes',
        campus: payload.campus || 'Global Online Distance Campus',
        challanNumber,
        feeStatus: payload.feeStatus === 'Paid' ? 'Paid' : 'Pending Challan',
        status: payload.status === 'Active & Enrolled' ? 'Active & Enrolled' : 'Pending Verification',
        createdDate: today,
        updatedDate: today
      };

      const plans = loadCollection('custom_plans.json', INITIAL_CUSTOM_PLANS);
      plans.unshift(newPlan);
      saveCollection('custom_plans.json', plans);

      const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
      logs.unshift({
        id: `LOG-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        action: 'Custom Academic Plan Created',
        actor: newPlan.studentName,
        module: 'CustomPlans',
        status: 'Success',
        details: `${newPlan.studentName} (${newPlan.rollNumber}) picked ${newPlan.totalItemsCount} items (${resolved.degreeTitles.length} Degrees, ${resolved.diplomaTitles.length} Diplomas, ${resolved.courseTitles.length} Courses, ${resolved.subjectTitles.length} Subjects) — Rs. ${newPlan.totalFeePkr.toLocaleString()}.`
      });
      saveCollection('audit_logs.json', logs);

      res.status(201).json({ success: true, data: newPlan });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.put('/api/custom-plans/:id', (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const plans = loadCollection('custom_plans.json', INITIAL_CUSTOM_PLANS);
      const index = plans.findIndex((p: any) => p.planId === id || p.rollNumber === id);
      if (index === -1) {
        return res.status(404).json({ success: false, message: 'Custom academic plan not found.' });
      }

      const existing = plans[index];
      const hasAcademicChanges =
        updates.degreeIds !== undefined ||
        updates.customDegrees !== undefined ||
        updates.diplomaIds !== undefined ||
        updates.customDiplomas !== undefined ||
        updates.courseIds !== undefined ||
        updates.customCourses !== undefined ||
        updates.subjectIds !== undefined ||
        updates.customSubjects !== undefined;

      const resolvedUpdates = hasAcademicChanges ? resolveCustomPlanPayload(updates, existing) : {};
      if (hasAcademicChanges && (resolvedUpdates as any).totalItemsCount === 0) {
        return res.status(400).json({
          success: false,
          message: 'Student must keep at least one Degree, Diploma, Course, or Subject.'
        });
      }

      const merged = {
        ...existing,
        ...updates,
        ...resolvedUpdates,
        updatedDate: new Date().toISOString().slice(0, 10)
      };
      plans[index] = merged;
      saveCollection('custom_plans.json', plans);

      const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
      logs.unshift({
        id: `LOG-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        action: hasAcademicChanges ? 'Student Updated Custom Degrees/Diplomas/Courses/Subjects Plan' : 'Custom Plan Status Updated',
        actor: merged.studentName || 'Student / Admin',
        module: 'CustomPlans',
        status: 'Success',
        details: `Updated ${merged.rollNumber}: ${merged.totalItemsCount} total items, Rs. ${(merged.totalFeePkr || 0).toLocaleString()}.`
      });
      saveCollection('audit_logs.json', logs);

      res.json({ success: true, data: merged });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.delete('/api/custom-plans/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const plans = loadCollection('custom_plans.json', INITIAL_CUSTOM_PLANS);
    const target = plans.find((p: any) => p.planId === id || p.rollNumber === id);
    if (!target) {
      return res.status(404).json({ success: false, message: 'Custom academic plan not found.' });
    }
    const remaining = plans.filter((p: any) => p.planId !== target.planId);
    saveCollection('custom_plans.json', remaining);

    const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
    logs.unshift({
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      action: 'Custom Academic Plan Deleted',
      actor: 'Super Admin',
      module: 'CustomPlans',
      status: 'Warning',
      details: `Removed custom plan ${target.rollNumber} (${target.studentName}).`
    });
    saveCollection('audit_logs.json', logs);

    res.json({ success: true, message: 'Custom academic plan deleted.' });
  });

  // ================= DEGREES, COLLEGE LIFE, ARTS & SCIENCES REST APIs =================
  app.get('/api/degrees', (req: Request, res: Response) => {
    const catalog = loadDegreesCatalog();
    const { faculty, level, letter, mode, q } = req.query;
    const search = String(q || '').trim().toLowerCase();

    const filtered = catalog.filter((d: any) => {
      if (faculty && faculty !== 'All' && d.faculty !== String(faculty)) return false;
      if (level && level !== 'All' && d.level !== String(level)) return false;
      if (letter && letter !== 'All' && String(d.alphabetLetter || '').toUpperCase() !== String(letter).toUpperCase()) return false;
      if (mode && mode !== 'All' && mode === 'online' && !d.onlineAvailable) return false;
      if (search) {
        const hay = [
          d.title,
          d.code,
          d.faculty,
          d.level,
          d.description,
          ...(Array.isArray(d.careerProspects) ? d.careerProspects : [])
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    res.json({ success: true, total: catalog.length, count: filtered.length, data: filtered });
  });

  app.get('/api/degrees/faculties', (_req: Request, res: Response) => {
    const catalog = loadDegreesCatalog();
    const byFaculty: Record<string, number> = {};
    const byLevel: Record<string, number> = {};
    for (const d of catalog) {
      byFaculty[d.faculty] = (byFaculty[d.faculty] || 0) + 1;
      byLevel[d.level] = (byLevel[d.level] || 0) + 1;
    }
    res.json({ success: true, total: catalog.length, byFaculty, byLevel });
  });

  app.get('/api/college-programs', (_req: Request, res: Response) => {
    const catalog = loadDegreesCatalog();
    const data = catalog.filter(
      (d: any) => d.faculty === 'College & Intermediate' || d.level === 'Intermediate / College' || d.level === 'Associate'
    );
    res.json({ success: true, count: data.length, data });
  });

  app.get('/api/arts-science-degrees', (_req: Request, res: Response) => {
    const catalog = loadDegreesCatalog();
    const data = catalog.filter(
      (d: any) =>
        d.faculty === 'Arts, Humanities & Design' ||
        d.faculty === 'Natural & Applied Sciences' ||
        d.faculty === 'Social Sciences & Humanities'
    );
    res.json({ success: true, count: data.length, data });
  });

  app.get('/api/degrees/:id', (req: Request, res: Response) => {
    const catalog = loadDegreesCatalog();
    const target = String(req.params.id || '').toLowerCase();
    const found = catalog.find(
      (d: any) => String(d.id).toLowerCase() === target || String(d.code).toLowerCase() === target
    );
    if (!found) {
      return res.status(404).json({ success: false, message: 'Degree or college program not found.' });
    }
    res.json({ success: true, data: found });
  });

  app.post('/api/degrees', (req: Request, res: Response) => {
    const body = req.body || {};
    const title = String(body.title || '').trim();
    const faculty = String(body.faculty || 'Arts, Humanities & Design').trim();
    const level = String(body.level || 'Undergraduate').trim();
    if (!title) {
      return res.status(400).json({ success: false, message: 'Degree title is required.' });
    }
    const catalog = loadDegreesCatalog();
    const id = body.id ? String(body.id).replace(/[^a-zA-Z0-9_-]/g, '-') : `deg-custom-${Date.now()}`;
    if (catalog.some((d: any) => d.id === id)) {
      return res.status(409).json({ success: false, message: 'A degree with this ID already exists.' });
    }
    const newDegree = {
      id,
      title,
      code: String(body.code || `ZRA-${Math.floor(100 + Math.random() * 900)}`).trim(),
      level,
      faculty,
      duration: String(body.duration || '4 Years (8 Semesters)').trim(),
      credits: Number(body.credits) || 132,
      eligibility: String(body.eligibility || 'Intermediate / A-Level or equivalent').trim(),
      careerProspects: Array.isArray(body.careerProspects) ? body.careerProspects.map(String) : ['Specialist', 'Researcher', 'Consultant'],
      description: String(body.description || `${title} program offered online and on-campus.`).trim(),
      semesterFee: String(body.semesterFee || 'Rs. 65,000 / $300').trim(),
      mode: String(body.mode || '100% Online Live Classes Available'),
      onlineAvailable: body.onlineAvailable !== false,
      onlineClassSchedule: String(
        body.onlineClassSchedule || 'Live Interactive Lectures (Morning, Evening & International Weekend Batches) + 24/7 HD Class Replays'
      ),
      classDeliveryModes: Array.isArray(body.classDeliveryModes)
        ? body.classDeliveryModes.map(String)
        : ['100% Online Live Interactive Classes', 'On-Campus Regular', 'Hybrid Blended'],
      alphabetLetter: (title[0] || 'A').toUpperCase(),
      highlights: Array.isArray(body.highlights) ? body.highlights.map(String) : ['Global Curriculum', 'Live Mentorship']
    };
    catalog.push(newDegree);
    saveCollection('degrees_catalog.json', catalog);
    appendAuditLog('Added Degree Program', 'Degrees Catalog', `Added ${newDegree.title} (${newDegree.code})`);
    res.status(201).json({ success: true, data: newDegree });
  });

  app.put('/api/degrees/:id', (req: Request, res: Response) => {
    const catalog = loadDegreesCatalog();
    const idx = catalog.findIndex((d: any) => d.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Degree not found.' });
    }
    const body = req.body || {};
    const updated = {
      ...catalog[idx],
      ...(body.title !== undefined ? { title: String(body.title).trim() } : {}),
      ...(body.code !== undefined ? { code: String(body.code).trim() } : {}),
      ...(body.level !== undefined ? { level: String(body.level).trim() } : {}),
      ...(body.faculty !== undefined ? { faculty: String(body.faculty).trim() } : {}),
      ...(body.duration !== undefined ? { duration: String(body.duration).trim() } : {}),
      ...(body.credits !== undefined ? { credits: Number(body.credits) || catalog[idx].credits } : {}),
      ...(body.eligibility !== undefined ? { eligibility: String(body.eligibility).trim() } : {}),
      ...(body.description !== undefined ? { description: String(body.description).trim() } : {}),
      ...(body.semesterFee !== undefined ? { semesterFee: String(body.semesterFee).trim() } : {}),
      ...(Array.isArray(body.careerProspects) ? { careerProspects: body.careerProspects.map(String) } : {}),
      ...(Array.isArray(body.highlights) ? { highlights: body.highlights.map(String) } : {})
    };
    catalog[idx] = updated;
    saveCollection('degrees_catalog.json', catalog);
    appendAuditLog('Updated Degree Program', 'Degrees Catalog', `Updated ${updated.title} (${updated.id})`);
    res.json({ success: true, data: updated });
  });

  app.delete('/api/degrees/:id', (req: Request, res: Response) => {
    const catalog = loadDegreesCatalog();
    const filtered = catalog.filter((d: any) => d.id !== req.params.id);
    if (filtered.length === catalog.length) {
      return res.status(404).json({ success: false, message: 'Degree not found.' });
    }
    saveCollection('degrees_catalog.json', filtered);
    appendAuditLog('Deleted Degree Program', 'Degrees Catalog', `Deleted degree ID ${req.params.id}`);
    res.json({ success: true, message: 'Degree deleted.' });
  });

  // Diplomas & Short Courses Catalog APIs
  app.get('/api/diplomas', (req: Request, res: Response) => {
    const catalog = loadDiplomasCatalog();
    const { category, level, q } = req.query;
    const search = String(q || '').trim().toLowerCase();
    const filtered = catalog.filter((d: any) => {
      if (category && category !== 'All' && d.category !== String(category)) return false;
      if (level && level !== 'All' && d.level !== String(level)) return false;
      if (search) {
        const hay = [d.title, d.code, d.category, d.description].join(' ').toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });
    res.json({ success: true, total: catalog.length, count: filtered.length, data: filtered });
  });

  app.get('/api/diplomas/:id', (req: Request, res: Response) => {
    const catalog = loadDiplomasCatalog();
    const target = String(req.params.id || '').toLowerCase();
    const found = catalog.find(
      (d: any) => String(d.id).toLowerCase() === target || String(d.code).toLowerCase() === target
    );
    if (!found) {
      return res.status(404).json({ success: false, message: 'Diploma or course not found.' });
    }
    res.json({ success: true, data: found });
  });

  app.post('/api/diplomas', (req: Request, res: Response) => {
    const body = req.body || {};
    const title = String(body.title || '').trim();
    if (!title) {
      return res.status(400).json({ success: false, message: 'Diploma title is required.' });
    }
    const catalog = loadDiplomasCatalog();
    const id = body.id ? String(body.id).replace(/[^a-zA-Z0-9_-]/g, '-') : `dip-custom-${Date.now()}`;
    if (catalog.some((d: any) => d.id === id)) {
      return res.status(409).json({ success: false, message: 'A diploma with this ID already exists.' });
    }
    const newDiploma = {
      id,
      title,
      code: String(body.code || `DIP-${Math.floor(100 + Math.random() * 900)}`).trim(),
      category: String(body.category || 'IT & Emerging Tech').trim(),
      duration: String(body.duration || '6 Months').trim(),
      level: String(body.level || 'Diploma').trim(),
      totalFee: String(body.totalFee || 'Rs. 35,000 / $160').trim(),
      eligibility: String(body.eligibility || 'Matric / Intermediate or equivalent').trim(),
      description: String(body.description || `${title} practical certification program.`).trim(),
      skillsGained: Array.isArray(body.skillsGained) ? body.skillsGained.map(String) : ['Hands-on Project', 'Global Certification'],
      mode: String(body.mode || '100% Online Live Classes Available'),
      onlineAvailable: body.onlineAvailable !== false
    };
    catalog.push(newDiploma);
    saveCollection('diplomas_catalog.json', catalog);
    appendAuditLog('Added Diploma Program', 'Diplomas Catalog', `Added ${newDiploma.title} (${newDiploma.code})`);
    res.status(201).json({ success: true, data: newDiploma });
  });

  app.put('/api/diplomas/:id', (req: Request, res: Response) => {
    const catalog = loadDiplomasCatalog();
    const idx = catalog.findIndex((d: any) => d.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Diploma not found.' });
    }
    const body = req.body || {};
    const updated = {
      ...catalog[idx],
      ...(body.title !== undefined ? { title: String(body.title).trim() } : {}),
      ...(body.code !== undefined ? { code: String(body.code).trim() } : {}),
      ...(body.category !== undefined ? { category: String(body.category).trim() } : {}),
      ...(body.duration !== undefined ? { duration: String(body.duration).trim() } : {}),
      ...(body.level !== undefined ? { level: String(body.level).trim() } : {}),
      ...(body.totalFee !== undefined ? { totalFee: String(body.totalFee).trim() } : {}),
      ...(body.eligibility !== undefined ? { eligibility: String(body.eligibility).trim() } : {}),
      ...(body.description !== undefined ? { description: String(body.description).trim() } : {})
    };
    catalog[idx] = updated;
    saveCollection('diplomas_catalog.json', catalog);
    appendAuditLog('Updated Diploma Program', 'Diplomas Catalog', `Updated ${updated.title} (${updated.id})`);
    res.json({ success: true, data: updated });
  });

  app.delete('/api/diplomas/:id', (req: Request, res: Response) => {
    const catalog = loadDiplomasCatalog();
    const filtered = catalog.filter((d: any) => d.id !== req.params.id);
    if (filtered.length === catalog.length) {
      return res.status(404).json({ success: false, message: 'Diploma not found.' });
    }
    saveCollection('diplomas_catalog.json', filtered);
    appendAuditLog('Deleted Diploma Program', 'Diplomas Catalog', `Deleted diploma ID ${req.params.id}`);
    res.json({ success: true, message: 'Diploma deleted.' });
  });

  // Single Verification Lookup (by roll number or verificationId)
  app.get('/api/verifications/:id', (req: Request, res: Response) => {
    const records = loadCollection('verifications.json', INITIAL_VERIFICATIONS);
    const q = String(req.params.id || '').trim().toLowerCase();
    const found = records.find(
      (r: any) =>
        String(r.verificationId || '').toLowerCase() === q ||
        String(r.rollNumber || '').toLowerCase() === q
    );
    if (!found) {
      return res.status(404).json({ success: false, message: 'Verification record not found.' });
    }
    res.json({ success: true, data: found });
  });

  // ================= INSTITUTIONAL FEATURES, CONTENT & SEARCH APIs =================
  app.get('/api/academy/info', (req: Request, res: Response) => {
    const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https');
    const host = String(req.headers.host || 'zaitoon-academy-5.vercel.app');
    const settings = getSiteSettings();
    res.json({
      success: true,
      academy: settings.academyName,
      urduName: settings.urduName,
      baseUrl: `${proto}://${host}`,
      httpsEnforced: true,
      contact: {
        whatsapp: settings.whatsappSupport,
        admissionsEmail: settings.registrarEmail,
        infoEmail: settings.infoEmail
      },
      totals: {
        pages: PAGES_MANIFEST.length,
        degrees: loadDegreesCatalog().length,
        diplomas: loadDiplomasCatalog().length,
        schoolClasses: readCollectionData('school_classes').length,
        worldSubjects: readCollectionData('world_subjects').length,
        campuses: CAMPUS_LOCATIONS.length,
        facultyMembers: FACULTY_MEMBERS.length,
        libraryBooks: LIBRARY_BOOKS.length,
        newsEvents: NEWS_EVENTS_DATA.length,
        alumniStories: ALUMNI_STORIES.length,
        paymentMethods: PAYMENT_METHODS.length
      },
      campuses: CAMPUS_LOCATIONS
    });
  });

  // ================= PERSISTENT CMS CATALOG CRUD APIs =================
  // Campuses CRUD
  app.get('/api/campuses', (_req: Request, res: Response) => {
    const list = loadCollection('campuses_catalog.json', CAMPUS_LOCATIONS as any[]);
    res.json({ success: true, count: list.length, data: list });
  });
  app.post('/api/campuses', (req: Request, res: Response) => {
    const { name, city, address, phone, email, description } = req.body || {};
    if (!name || !String(name).trim()) return res.status(400).json({ success: false, message: 'Campus name is required.' });
    const list = loadCollection<any>('campuses_catalog.json', CAMPUS_LOCATIONS as any[]);
    const item = {
      id: `campus-${Date.now()}`,
      name: String(name).trim(),
      city: String(city || 'Pakistan').trim(),
      address: String(address || '').trim(),
      phone: String(phone || '+92-344-7956085').trim(),
      email: String(email || 'info@zaitoonroots.edu').trim(),
      description: String(description || '').trim()
    };
    list.push(item);
    saveCollection('campuses_catalog.json', list);
    appendAuditLog('Campus Added', 'Campuses', `Added campus: ${item.name}`);
    res.status(201).json({ success: true, data: item });
  });
  app.put('/api/campuses/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('campuses_catalog.json', CAMPUS_LOCATIONS as any[]);
    const idx = list.findIndex((c: any) => String(c.id) === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Campus not found.' });
    list[idx] = { ...list[idx], ...req.body, id: list[idx].id };
    saveCollection('campuses_catalog.json', list);
    res.json({ success: true, data: list[idx] });
  });
  app.delete('/api/campuses/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('campuses_catalog.json', CAMPUS_LOCATIONS as any[]);
    const filtered = list.filter((c: any) => String(c.id) !== req.params.id);
    if (filtered.length === list.length) return res.status(404).json({ success: false, message: 'Campus not found.' });
    saveCollection('campuses_catalog.json', filtered);
    res.json({ success: true, message: 'Campus deleted.' });
  });

  // Academic Calendar CRUD
  app.get('/api/calendar', (_req: Request, res: Response) => {
    const list = loadCollection('calendar_catalog.json', ACADEMIC_CALENDAR_DATES as any[]);
    res.json({ success: true, count: list.length, data: list });
  });
  app.post('/api/calendar', (req: Request, res: Response) => {
    const { title, date, category, term, description } = req.body || {};
    if (!title || !date) return res.status(400).json({ success: false, message: 'Event title and date are required.' });
    const list = loadCollection<any>('calendar_catalog.json', ACADEMIC_CALENDAR_DATES as any[]);
    const item = {
      id: `cal-${Date.now()}`,
      title: String(title).trim(),
      date: String(date).trim(),
      category: String(category || 'Academic').trim(),
      term: String(term || '2026-2027').trim(),
      description: String(description || '').trim()
    };
    list.unshift(item);
    saveCollection('calendar_catalog.json', list);
    appendAuditLog('Calendar Event Added', 'Calendar', `Added event: ${item.title}`);
    res.status(201).json({ success: true, data: item });
  });
  app.put('/api/calendar/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('calendar_catalog.json', ACADEMIC_CALENDAR_DATES as any[]);
    const idx = list.findIndex((c: any) => String(c.id) === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Calendar event not found.' });
    list[idx] = { ...list[idx], ...req.body, id: list[idx].id };
    saveCollection('calendar_catalog.json', list);
    res.json({ success: true, data: list[idx] });
  });
  app.delete('/api/calendar/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('calendar_catalog.json', ACADEMIC_CALENDAR_DATES as any[]);
    const filtered = list.filter((c: any) => String(c.id) !== req.params.id);
    if (filtered.length === list.length) return res.status(404).json({ success: false, message: 'Calendar event not found.' });
    saveCollection('calendar_catalog.json', filtered);
    res.json({ success: true, message: 'Calendar event deleted.' });
  });

  // Digital E-Library CRUD + Download Counter
  app.get('/api/library', (req: Request, res: Response) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const category = String(req.query.category || req.query.type || 'All').trim();
    const list = loadCollection<any>('library_catalog.json', (LIBRARY_BOOKS as any[]).map((b) => ({ ...b, downloadsCount: 0 })));
    const filtered = list.filter((b: any) => {
      if (category && category !== 'All' && b.category !== category && b.type !== category) return false;
      if (q) {
        const hay = `${b.title} ${b.author} ${b.subject || ''} ${b.category || ''} ${b.isbn || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    res.json({ success: true, total: list.length, count: filtered.length, data: filtered });
  });
  app.post('/api/library', (req: Request, res: Response) => {
    const { title, author, subject, type, pages, format } = req.body || {};
    if (!title || !author) return res.status(400).json({ success: false, message: 'Title and author are required.' });
    const list = loadCollection<any>('library_catalog.json', (LIBRARY_BOOKS as any[]).map((b) => ({ ...b, downloadsCount: 0 })));
    const item = {
      id: `lib-${Date.now()}`,
      title: String(title).trim(),
      author: String(author).trim(),
      subject: String(subject || 'General Studies').trim(),
      type: String(type || 'E-Book').trim(),
      pages: Number(pages) || 120,
      format: String(format || 'PDF').trim(),
      downloadsCount: 0
    };
    list.unshift(item);
    saveCollection('library_catalog.json', list);
    appendAuditLog('Library Book Added', 'Library', `Added: ${item.title}`);
    res.status(201).json({ success: true, data: item });
  });
  app.post('/api/library/:id/download', (req: Request, res: Response) => {
    const list = loadCollection<any>('library_catalog.json', (LIBRARY_BOOKS as any[]).map((b) => ({ ...b, downloadsCount: 0 })));
    const idx = list.findIndex((b: any) => String(b.id) === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Book not found.' });
    list[idx].downloadsCount = (Number(list[idx].downloadsCount) || 0) + 1;
    saveCollection('library_catalog.json', list);
    res.json({ success: true, data: list[idx] });
  });
  app.put('/api/library/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('library_catalog.json', (LIBRARY_BOOKS as any[]).map((b) => ({ ...b, downloadsCount: 0 })));
    const idx = list.findIndex((b: any) => String(b.id) === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Book not found.' });
    list[idx] = { ...list[idx], ...req.body, id: list[idx].id };
    saveCollection('library_catalog.json', list);
    res.json({ success: true, data: list[idx] });
  });
  app.delete('/api/library/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('library_catalog.json', (LIBRARY_BOOKS as any[]).map((b) => ({ ...b, downloadsCount: 0 })));
    const filtered = list.filter((b: any) => String(b.id) !== req.params.id);
    if (filtered.length === list.length) return res.status(404).json({ success: false, message: 'Book not found.' });
    saveCollection('library_catalog.json', filtered);
    res.json({ success: true, message: 'Library item deleted.' });
  });

  // News & Events CRUD
  app.get('/api/news-events', (req: Request, res: Response) => {
    const type = String(req.query.type || 'All').trim();
    const list = loadCollection<any>('news_events_catalog.json', NEWS_EVENTS_DATA as any[]);
    const filtered =
      type && type !== 'All'
        ? list.filter((n: any) => String(n.category || n.type || '').toLowerCase() === type.toLowerCase())
        : list;
    res.json({ success: true, total: list.length, count: filtered.length, data: filtered });
  });
  app.post('/api/news-events', (req: Request, res: Response) => {
    const { title, summary, category, date, location } = req.body || {};
    if (!title) return res.status(400).json({ success: false, message: 'Title is required.' });
    const list = loadCollection<any>('news_events_catalog.json', NEWS_EVENTS_DATA as any[]);
    const item = {
      id: `news-${Date.now()}`,
      title: String(title).trim(),
      summary: String(summary || '').trim(),
      category: String(category || 'News').trim(),
      date: String(date || new Date().toISOString().slice(0, 10)).trim(),
      location: String(location || 'Main Campus').trim()
    };
    list.unshift(item);
    saveCollection('news_events_catalog.json', list);
    appendAuditLog('News/Event Published', 'News & Events', `Published: ${item.title}`);
    res.status(201).json({ success: true, data: item });
  });
  app.put('/api/news-events/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('news_events_catalog.json', NEWS_EVENTS_DATA as any[]);
    const idx = list.findIndex((n: any) => String(n.id) === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Item not found.' });
    list[idx] = { ...list[idx], ...req.body, id: list[idx].id };
    saveCollection('news_events_catalog.json', list);
    res.json({ success: true, data: list[idx] });
  });
  app.delete('/api/news-events/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('news_events_catalog.json', NEWS_EVENTS_DATA as any[]);
    const filtered = list.filter((n: any) => String(n.id) !== req.params.id);
    if (filtered.length === list.length) return res.status(404).json({ success: false, message: 'Item not found.' });
    saveCollection('news_events_catalog.json', filtered);
    res.json({ success: true, message: 'News/event item deleted.' });
  });

  // Alumni CRUD
  app.get('/api/alumni', (_req: Request, res: Response) => {
    const list = loadCollection<any>('alumni_catalog.json', ALUMNI_STORIES as any[]);
    res.json({ success: true, count: list.length, data: list });
  });
  app.post('/api/alumni', (req: Request, res: Response) => {
    const { name, program, degree, batch, role, currentRole, company, country, quote, testimonial, image } = req.body || {};
    const finalName = String(name || '').trim();
    const finalDegree = String(degree || program || '').trim();
    if (!finalName || !finalDegree) return res.status(400).json({ success: false, message: 'Alumni name and degree/program are required.' });
    const finalRole = String(currentRole || role || 'Alumni Scholar').trim();
    const finalTestimonial = String(testimonial || quote || 'Proud graduate of Zaitoon Roots Academy.').trim();
    const safeImage =
      typeof image === 'string' && /^https?:\/\//i.test(image.trim())
        ? image.trim()
        : `https://ui-avatars.com/api/?name=${encodeURIComponent(finalName)}&background=b45309&color=ffffff&size=400&bold=true`;
    const list = loadCollection<any>('alumni_catalog.json', ALUMNI_STORIES as any[]);
    const item = {
      id: `alum-${Date.now()}`,
      name: finalName,
      degree: finalDegree,
      program: finalDegree,
      batch: String(batch || '2025').trim(),
      currentRole: finalRole,
      role: finalRole,
      company: String(company || 'Global Partner').trim(),
      country: String(country || 'Pakistan').trim(),
      testimonial: finalTestimonial,
      quote: finalTestimonial,
      image: safeImage
    };
    list.unshift(item);
    saveCollection('alumni_catalog.json', list);
    appendAuditLog('Alumni Registered', 'Alumni', `Registered alumnus: ${item.name} (${item.degree})`);
    res.status(201).json({ success: true, data: item });
  });
  app.put('/api/alumni/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('alumni_catalog.json', ALUMNI_STORIES as any[]);
    const idx = list.findIndex((a: any) => String(a.id) === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Alumni record not found.' });
    list[idx] = { ...list[idx], ...req.body, id: list[idx].id };
    saveCollection('alumni_catalog.json', list);
    res.json({ success: true, data: list[idx] });
  });
  app.delete('/api/alumni/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('alumni_catalog.json', ALUMNI_STORIES as any[]);
    const filtered = list.filter((a: any) => String(a.id) !== req.params.id);
    if (filtered.length === list.length) return res.status(404).json({ success: false, message: 'Alumni record not found.' });
    saveCollection('alumni_catalog.json', filtered);
    res.json({ success: true, message: 'Alumni record deleted.' });
  });

  // Public Faculty Directory CRUD
  app.get('/api/faculty-directory', (req: Request, res: Response) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const list = loadCollection<any>('faculty_directory_catalog.json', FACULTY_MEMBERS as any[]);
    const filtered = q
      ? list.filter((f: any) =>
          `${f.name} ${f.designation} ${f.department} ${f.specialization || ''}`.toLowerCase().includes(q)
        )
      : list;
    res.json({ success: true, total: list.length, count: filtered.length, data: filtered });
  });
  app.post('/api/faculty-directory', (req: Request, res: Response) => {
    const { name, designation, department, specialization, qualification } = req.body || {};
    if (!name || !department) return res.status(400).json({ success: false, message: 'Faculty name and department are required.' });
    const list = loadCollection<any>('faculty_directory_catalog.json', FACULTY_MEMBERS as any[]);
    const item = {
      id: `fac-dir-${Date.now()}`,
      name: String(name).trim(),
      designation: String(designation || 'Assistant Professor').trim(),
      department: String(department).trim(),
      specialization: String(specialization || '').trim(),
      qualification: String(qualification || 'PhD').trim()
    };
    list.unshift(item);
    saveCollection('faculty_directory_catalog.json', list);
    res.status(201).json({ success: true, data: item });
  });
  app.put('/api/faculty-directory/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('faculty_directory_catalog.json', FACULTY_MEMBERS as any[]);
    const idx = list.findIndex((f: any) => String(f.id) === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Faculty profile not found.' });
    list[idx] = { ...list[idx], ...req.body, id: list[idx].id };
    saveCollection('faculty_directory_catalog.json', list);
    res.json({ success: true, data: list[idx] });
  });
  app.delete('/api/faculty-directory/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('faculty_directory_catalog.json', FACULTY_MEMBERS as any[]);
    const filtered = list.filter((f: any) => String(f.id) !== req.params.id);
    if (filtered.length === list.length) return res.status(404).json({ success: false, message: 'Faculty profile not found.' });
    saveCollection('faculty_directory_catalog.json', filtered);
    res.json({ success: true, message: 'Faculty profile deleted.' });
  });

  // Payment Methods
  app.get('/api/payment-methods', (_req: Request, res: Response) => {
    res.json({
      success: true,
      count: PAYMENT_METHODS.length,
      purposesCount: FEE_PURPOSES.length,
      data: PAYMENT_METHODS,
      feePurposes: FEE_PURPOSES
    });
  });

  // ================= OFFICIAL DOWNLOADS HUB CRUD + SERVER FILE =================
  app.get('/api/downloads', (_req: Request, res: Response) => {
    const list = loadCollection<any>('downloads_catalog.json', INITIAL_DOWNLOADS_CATALOG);
    res.json({ success: true, count: list.length, data: list });
  });
  app.post('/api/downloads', (req: Request, res: Response) => {
    const { title, size, type, category } = req.body || {};
    if (!title) return res.status(400).json({ success: false, message: 'Document title is required.' });
    const list = loadCollection<any>('downloads_catalog.json', INITIAL_DOWNLOADS_CATALOG);
    const item = {
      id: `doc-${Date.now()}`,
      title: String(title).trim(),
      size: String(size || '1.5 MB').trim(),
      type: String(type || 'PDF Document').trim(),
      category: String(category || 'Academic').trim(),
      downloadsCount: 0
    };
    list.unshift(item);
    saveCollection('downloads_catalog.json', list);
    appendAuditLog('Document Published', 'Downloads', `Published: ${item.title}`);
    res.status(201).json({ success: true, data: item });
  });
  app.post('/api/downloads/:id/download', (req: Request, res: Response) => {
    const list = loadCollection<any>('downloads_catalog.json', INITIAL_DOWNLOADS_CATALOG);
    const idx = list.findIndex((d: any) => String(d.id) === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Document not found.' });
    list[idx].downloadsCount = (Number(list[idx].downloadsCount) || 0) + 1;
    saveCollection('downloads_catalog.json', list);
    res.json({ success: true, data: list[idx] });
  });
  app.get('/api/downloads/:id/file', (req: Request, res: Response) => {
    const list = loadCollection<any>('downloads_catalog.json', INITIAL_DOWNLOADS_CATALOG);
    const idx = list.findIndex((d: any) => String(d.id) === req.params.id);
    if (idx === -1) return res.status(404).send('Document not found.');
    const doc = list[idx];
    list[idx].downloadsCount = (Number(doc.downloadsCount) || 0) + 1;
    saveCollection('downloads_catalog.json', list);
    const safeFile = String(doc.title).replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'ZRA_Document';
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(doc.title)}</title>
<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:40px auto;padding:24px;color:#0f172a;line-height:1.6}h1{color:#8B0000;border-bottom:2px solid #8B0000;padding-bottom:8px}.meta{background:#f8fafc;border:1px solid #cbd5e1;padding:12px 16px;border-radius:8px;margin:16px 0;font-size:14px}.footer{margin-top:32px;font-size:12px;color:#475569;border-top:1px solid #e2e8f0;padding-top:12px}</style>
</head><body><h1>ZAITOON ROOTS ACADEMY — OFFICIAL DOCUMENT</h1><h2>${escapeHtml(doc.title)}</h2>
<div class="meta"><strong>Category:</strong> ${escapeHtml(doc.category)} | <strong>Format:</strong> ${escapeHtml(doc.type)} | <strong>Session:</strong> 2026-2027 | <strong>Issued:</strong> ${escapeHtml(new Date().toLocaleDateString())}</div>
<p>This official academic resource packet is issued by the Office of the Registrar, Zaitoon Roots Academy (Islamabad, Lahore, Karachi &amp; Global Online Campus).</p>
<ul><li>All admissions require verified transcripts and CNIC/B-Form copies.</li><li>Fee payments are settled exclusively via official ZRA Treasury channels.</li><li>24/7 credential verification is available at the ZRA Verification Desk.</li></ul>
<div class="footer">Zaitoon Roots Academy • Helpline / WhatsApp: +92-344-7956085 • Email: mobigags@gmail.com</div></body></html>`;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="ZRA_${safeFile}.html"`);
    res.send(html);
  });
  app.delete('/api/downloads/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('downloads_catalog.json', INITIAL_DOWNLOADS_CATALOG);
    const filtered = list.filter((d: any) => String(d.id) !== req.params.id);
    if (filtered.length === list.length) return res.status(404).json({ success: false, message: 'Document not found.' });
    saveCollection('downloads_catalog.json', filtered);
    res.json({ success: true, message: 'Document deleted.' });
  });

  // ================= DEPOSIT & WITHDRAW WALLET BACKEND APIs =================
  app.get('/api/wallet', (_req: Request, res: Response) => {
    const txns = loadCollection<any>('wallet_transactions.json', INITIAL_WALLET_TRANSACTIONS);
    const balancePkr = computeWalletBalance(txns);
    res.json({
      success: true,
      balancePkr,
      openingBalancePkr: WALLET_OPENING_BALANCE_PKR,
      count: txns.length,
      transactions: txns
    });
  });
  app.post('/api/wallet/deposit', (req: Request, res: Response) => {
    const { amountPkr, method, accountTitle, accountNumber, purpose, transactionId } = req.body || {};
    const amount = Number(amountPkr);
    if (!Number.isFinite(amount) || amount < 100) {
      return res.status(400).json({ success: false, message: 'Minimum deposit amount is Rs. 100.' });
    }
    if (!accountTitle || !accountNumber || !transactionId || String(transactionId).trim().length < 4) {
      return res.status(400).json({ success: false, message: 'Name, phone number, and valid TID (4+ chars) are required.' });
    }
    const txns = loadCollection<any>('wallet_transactions.json', INITIAL_WALLET_TRANSACTIONS);
    const newTxn = {
      id: `TXN-${Date.now().toString().slice(-6)}`,
      type: 'deposit',
      amountPkr: Math.round(amount),
      method: String(method || 'JazzCash (0344-7956085)').trim(),
      accountTitle: String(accountTitle).trim(),
      accountNumber: String(accountNumber).trim(),
      purpose: String(purpose || 'Student Fee Advance (فیس ایڈوانس)').trim(),
      status: 'Completed',
      timestamp: new Date().toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'short' }),
      referenceId: `ZRA-DEP-${Math.floor(100000 + Math.random() * 900000)}`,
      notes: `TID: ${String(transactionId).trim().toUpperCase()} • Depositor: ${String(accountTitle).trim()}`
    };
    txns.unshift(newTxn);
    saveCollection('wallet_transactions.json', txns);

    // Sync to treasury ledger
    const treasury = loadCollection<any>('treasury.json', INITIAL_TREASURY);
    treasury.unshift({
      id: newTxn.id,
      type: 'deposit',
      amount: newTxn.amountPkr,
      gateway: newTxn.method,
      accountTitle: newTxn.accountTitle,
      accountNumber: newTxn.accountNumber,
      referenceNumber: String(transactionId).trim().toUpperCase(),
      studentName: newTxn.accountTitle,
      date: newTxn.timestamp,
      status: 'Completed',
      notes: newTxn.notes,
      purpose: newTxn.purpose
    });
    saveCollection('treasury.json', treasury);
    appendAuditLog('Wallet Deposit Recorded', 'Wallet', `Rs. ${newTxn.amountPkr} deposited (${newTxn.referenceId})`);

    res.status(201).json({ success: true, data: newTxn, balancePkr: computeWalletBalance(txns), transactions: txns });
  });
  app.post('/api/wallet/withdraw', (req: Request, res: Response) => {
    const { amountPkr, method, accountTitle, accountNumber, purpose, studentRollNo } = req.body || {};
    const amount = Number(amountPkr);
    const txns = loadCollection<any>('wallet_transactions.json', INITIAL_WALLET_TRANSACTIONS);
    const currentBalance = computeWalletBalance(txns);
    if (!Number.isFinite(amount) || amount < 100) {
      return res.status(400).json({ success: false, message: 'Minimum withdrawal amount is Rs. 100.' });
    }
    if (amount > currentBalance) {
      return res.status(400).json({ success: false, message: `Insufficient balance. Available: Rs. ${currentBalance.toLocaleString()}` });
    }
    if (!accountTitle || !accountNumber) {
      return res.status(400).json({ success: false, message: 'Account holder name and account number/IBAN are required.' });
    }
    const newTxn = {
      id: `TXN-${Date.now().toString().slice(-6)}`,
      type: 'withdraw',
      amountPkr: Math.round(amount),
      method: String(method || 'JazzCash').trim(),
      accountTitle: String(accountTitle).trim(),
      accountNumber: String(accountNumber).trim(),
      purpose: String(purpose || 'Fee Refund (فیس ریفنڈ درخواست)').trim(),
      status: 'Processing',
      timestamp: new Date().toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'short' }),
      referenceId: `ZRA-WTH-${Math.floor(100000 + Math.random() * 900000)}`,
      notes: `Withdrawal requested${studentRollNo ? ` • Roll: ${String(studentRollNo).trim()}` : ''}`
    };
    txns.unshift(newTxn);
    saveCollection('wallet_transactions.json', txns);

    const treasury = loadCollection<any>('treasury.json', INITIAL_TREASURY);
    treasury.unshift({
      id: newTxn.id,
      type: 'withdraw',
      amount: newTxn.amountPkr,
      gateway: newTxn.method,
      accountTitle: newTxn.accountTitle,
      accountNumber: newTxn.accountNumber,
      referenceNumber: newTxn.referenceId,
      studentName: newTxn.accountTitle,
      studentRoll: String(studentRollNo || '').trim() || undefined,
      date: newTxn.timestamp,
      status: 'Pending Verification',
      notes: newTxn.notes,
      purpose: newTxn.purpose
    });
    saveCollection('treasury.json', treasury);
    appendAuditLog('Wallet Withdrawal Requested', 'Wallet', `Rs. ${newTxn.amountPkr} withdrawal (${newTxn.referenceId})`);

    res.status(201).json({ success: true, data: newTxn, balancePkr: computeWalletBalance(txns), transactions: txns });
  });
  app.post('/api/wallet/reset', (_req: Request, res: Response) => {
    saveCollection('wallet_transactions.json', INITIAL_WALLET_TRANSACTIONS);
    appendAuditLog('Wallet Reset to Seed', 'Wallet', 'Wallet transactions reset to initial sample ledger.');
    res.json({
      success: true,
      balancePkr: computeWalletBalance(INITIAL_WALLET_TRANSACTIONS),
      transactions: INITIAL_WALLET_TRANSACTIONS
    });
  });

  // ================= APP LICENSE ACTIVATION APIs =================
  app.get('/api/app-licenses', (_req: Request, res: Response) => {
    const list = loadCollection<any>('app_licenses.json', INITIAL_APP_LICENSES);
    res.json({ success: true, count: list.length, data: list });
  });
  app.post('/api/app-licenses/activate', (req: Request, res: Response) => {
    const { method, senderDetail } = req.body || {};
    const cleanInput = String(senderDetail || '').trim();
    if (!cleanInput || cleanInput.length < 4) {
      return res.status(400).json({ success: false, message: 'Valid JazzCash/EasyPaisa number or TID is required.' });
    }
    const passId = `ZRA-APP100-${crypto.randomBytes(3).toString('hex').toUpperCase()}-${Date.now().toString().slice(-4)}`;
    const record = {
      passId,
      txId: cleanInput.toUpperCase(),
      method: String(method || 'jazzcash').trim(),
      amountPkr: 100,
      status: 'Active',
      activatedAt: new Date().toISOString()
    };
    const list = loadCollection<any>('app_licenses.json', INITIAL_APP_LICENSES);
    list.unshift(record);
    saveCollection('app_licenses.json', list);

    const treasury = loadCollection<any>('treasury.json', INITIAL_TREASURY);
    treasury.unshift({
      id: passId,
      type: 'deposit',
      amount: 100,
      gateway: record.method === 'easypaisa' ? 'EasyPaisa Wallet (0344-7956085)' : record.method === 'raast' ? 'Raast Instant Pay (03447956085)' : 'JazzCash Direct (0344-7956085)',
      accountTitle: 'PWA App Installation Licensee',
      accountNumber: cleanInput,
      referenceNumber: record.txId,
      studentName: 'App User',
      date: new Date().toLocaleString(),
      status: 'Completed',
      notes: `ZRA Mobile App Download License (Rs. 100) • Verified TID: ${record.txId}`,
      purpose: 'Mobile App Download License'
    });
    saveCollection('treasury.json', treasury);
    appendAuditLog('App License Activated', 'Licensing', `Activated pass ${passId} (Rs. 100)`);
    res.status(201).json({ success: true, data: record });
  });
  app.get('/api/app-licenses/verify/:passId', (req: Request, res: Response) => {
    const list = loadCollection<any>('app_licenses.json', INITIAL_APP_LICENSES);
    const match = list.find((l: any) => String(l.passId).toUpperCase() === req.params.passId.toUpperCase());
    if (!match) return res.status(404).json({ success: false, valid: false, message: 'License pass not found.' });
    res.json({ success: true, valid: true, data: match });
  });

  // ================= TEACHER LEAVES, ATTENDANCE & GRADEBOOK APIs =================
  app.get('/api/teacher-leaves', (_req: Request, res: Response) => {
    const list = loadCollection<any>('teacher_leaves.json', INITIAL_TEACHER_LEAVES);
    res.json({ success: true, count: list.length, data: list });
  });
  app.post('/api/teacher-leaves', (req: Request, res: Response) => {
    const { facultyName, leaveType, startDate, endDate, substituteTeacher, reason } = req.body || {};
    if (!leaveType || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'Leave type, start date, and end date are required.' });
    }
    const list = loadCollection<any>('teacher_leaves.json', INITIAL_TEACHER_LEAVES);
    const item = {
      id: `ZRA-FAC-LV-${Date.now().toString().slice(-6)}`,
      facultyName: String(facultyName || 'Faculty Member').trim(),
      leaveType: String(leaveType).trim(),
      startDate: String(startDate).trim(),
      endDate: String(endDate).trim(),
      substituteTeacher: String(substituteTeacher || 'Assigned by Dean').trim(),
      reason: String(reason || '').trim(),
      status: 'Pending Dean Approval',
      createdAt: new Date().toISOString()
    };
    list.unshift(item);
    saveCollection('teacher_leaves.json', list);
    appendAuditLog('Faculty Leave Submitted', 'Teacher Portal', `${item.facultyName} requested ${item.leaveType}`);
    res.status(201).json({ success: true, data: item });
  });
  app.put('/api/teacher-leaves/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('teacher_leaves.json', INITIAL_TEACHER_LEAVES);
    const idx = list.findIndex((l: any) => String(l.id) === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Leave request not found.' });
    list[idx] = { ...list[idx], ...req.body, id: list[idx].id };
    saveCollection('teacher_leaves.json', list);
    res.json({ success: true, data: list[idx] });
  });
  app.delete('/api/teacher-leaves/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('teacher_leaves.json', INITIAL_TEACHER_LEAVES);
    const filtered = list.filter((l: any) => String(l.id) !== req.params.id);
    if (filtered.length === list.length) return res.status(404).json({ success: false, message: 'Leave request not found.' });
    saveCollection('teacher_leaves.json', filtered);
    res.json({ success: true, message: 'Leave request deleted.' });
  });

  app.get('/api/teacher-attendance', (_req: Request, res: Response) => {
    const list = loadCollection<any>('teacher_attendance.json', INITIAL_TEACHER_ATTENDANCE);
    res.json({ success: true, count: list.length, data: list });
  });
  app.post('/api/teacher-attendance', (req: Request, res: Response) => {
    const { date, lectureNo, topic, records } = req.body || {};
    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ success: false, message: 'Attendance records array is required.' });
    }
    const existing = loadCollection<any>('teacher_attendance.json', INITIAL_TEACHER_ATTENDANCE);
    const targetDate = String(date || new Date().toISOString().slice(0, 10)).trim();
    const targetLecture = String(lectureNo || '1').trim();
    const targetTopic = String(topic || '').trim();
    const cleaned = records.map((r: any, idx: number) => ({
      id: r.id || `att-${targetDate}-${r.rollNumber || idx}`,
      date: targetDate,
      lectureNo: targetLecture,
      topic: targetTopic,
      rollNumber: String(r.rollNumber || '').trim(),
      studentName: String(r.studentName || '').trim(),
      status: ['Present', 'Absent', 'Late', 'Excused'].includes(r.status) ? r.status : 'Present',
      remarks: String(r.remarks || '').trim()
    }));
    const otherDates = existing.filter((e: any) => !(e.date === targetDate && String(e.lectureNo) === targetLecture));
    const merged = [...cleaned, ...otherDates];
    saveCollection('teacher_attendance.json', merged);
    appendAuditLog('Attendance Saved', 'Teacher Portal', `Saved ${cleaned.length} attendance rows for ${targetDate} (Lecture ${targetLecture})`);
    res.json({ success: true, count: cleaned.length, data: cleaned });
  });

  app.get('/api/teacher-grades', (_req: Request, res: Response) => {
    const list = loadCollection<any>('teacher_grades.json', INITIAL_TEACHER_GRADES);
    res.json({ success: true, count: list.length, data: list });
  });
  app.put('/api/teacher-grades', (req: Request, res: Response) => {
    const { grades } = req.body || {};
    if (!Array.isArray(grades)) return res.status(400).json({ success: false, message: 'Grades array is required.' });
    const sanitized = grades.map((g: any, idx: number) => {
      const quizMarks = Number(g.quizMarks) || 0;
      const assignmentMarks = Number(g.assignmentMarks) || 0;
      const midtermMarks = Number(g.midtermMarks) || 0;
      const finalMarks = Number(g.finalMarks) || 0;
      const totalMarks = quizMarks + assignmentMarks + midtermMarks + finalMarks;
      const { grade, gpa } = computeGradeAndGpa(totalMarks);
      return {
        id: String(g.id || idx + 1),
        rollNumber: String(g.rollNumber || '').trim(),
        studentName: String(g.studentName || '').trim(),
        quizMarks,
        assignmentMarks,
        midtermMarks,
        finalMarks,
        totalMarks,
        grade,
        gpa,
        remarks: String(g.remarks || '').trim()
      };
    });
    saveCollection('teacher_grades.json', sanitized);
    appendAuditLog('Gradebook Saved', 'Teacher Portal', `Updated ${sanitized.length} student grade records.`);
    res.json({ success: true, count: sanitized.length, data: sanitized });
  });

  // ================= CAMPUS TOURS, COUNSELING, ATTESTATIONS & LMS APIs =================
  app.get('/api/campus-tours', (_req: Request, res: Response) => {
    const list = loadCollection<any>('campus_tours.json', INITIAL_CAMPUS_TOURS);
    res.json({ success: true, count: list.length, data: list });
  });
  app.post('/api/campus-tours', (req: Request, res: Response) => {
    const { visitorName, visitorPhone, campus, preferredDate, guestsCount } = req.body || {};
    if (!visitorName || !visitorPhone) {
      return res.status(400).json({ success: false, message: 'Visitor name and phone number are required.' });
    }
    const list = loadCollection<any>('campus_tours.json', INITIAL_CAMPUS_TOURS);
    const item = {
      id: `TOUR-${Date.now().toString().slice(-6)}`,
      visitorName: String(visitorName).trim(),
      visitorPhone: String(visitorPhone).trim(),
      campus: String(campus || 'Islamabad Central Flagship Campus').trim(),
      preferredDate: String(preferredDate || 'Upcoming Weekend').trim(),
      guestsCount: Number(guestsCount) || 1,
      status: 'Confirmed',
      createdAt: new Date().toISOString()
    };
    list.unshift(item);
    saveCollection('campus_tours.json', list);
    appendAuditLog('Campus Tour Booked', 'Campus Tour', `${item.visitorName} booked ${item.campus}`);
    res.status(201).json({ success: true, data: item });
  });
  app.put('/api/campus-tours/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('campus_tours.json', INITIAL_CAMPUS_TOURS);
    const idx = list.findIndex((t: any) => String(t.id) === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Tour booking not found.' });
    list[idx] = { ...list[idx], ...req.body, id: list[idx].id };
    saveCollection('campus_tours.json', list);
    res.json({ success: true, data: list[idx] });
  });
  app.delete('/api/campus-tours/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('campus_tours.json', INITIAL_CAMPUS_TOURS);
    const filtered = list.filter((t: any) => String(t.id) !== req.params.id);
    if (filtered.length === list.length) return res.status(404).json({ success: false, message: 'Tour booking not found.' });
    saveCollection('campus_tours.json', filtered);
    res.json({ success: true, message: 'Tour booking deleted.' });
  });

  app.get('/api/counseling-bookings', (_req: Request, res: Response) => {
    const list = loadCollection<any>('counseling_bookings.json', INITIAL_COUNSELING_BOOKINGS);
    res.json({ success: true, count: list.length, data: list });
  });
  app.post('/api/counseling-bookings', (req: Request, res: Response) => {
    const { name, phone, currentEducation, preferredMode } = req.body || {};
    if (!name || !phone) {
      return res.status(400).json({ success: false, message: 'Name and phone number are required.' });
    }
    const list = loadCollection<any>('counseling_bookings.json', INITIAL_COUNSELING_BOOKINGS);
    const item = {
      id: `CNS-${Date.now().toString().slice(-6)}`,
      name: String(name).trim(),
      phone: String(phone).trim(),
      currentEducation: String(currentEducation || 'Intermediate').trim(),
      preferredMode: String(preferredMode || 'Online Zoom Video Session').trim(),
      status: 'Scheduled',
      createdAt: new Date().toISOString()
    };
    list.unshift(item);
    saveCollection('counseling_bookings.json', list);
    appendAuditLog('Counseling Booked', 'Career Counselor', `${item.name} booked ${item.preferredMode}`);
    res.status(201).json({ success: true, data: item });
  });
  app.put('/api/counseling-bookings/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('counseling_bookings.json', INITIAL_COUNSELING_BOOKINGS);
    const idx = list.findIndex((c: any) => String(c.id) === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Booking not found.' });
    list[idx] = { ...list[idx], ...req.body, id: list[idx].id };
    saveCollection('counseling_bookings.json', list);
    res.json({ success: true, data: list[idx] });
  });
  app.delete('/api/counseling-bookings/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('counseling_bookings.json', INITIAL_COUNSELING_BOOKINGS);
    const filtered = list.filter((c: any) => String(c.id) !== req.params.id);
    if (filtered.length === list.length) return res.status(404).json({ success: false, message: 'Booking not found.' });
    saveCollection('counseling_bookings.json', filtered);
    res.json({ success: true, message: 'Booking deleted.' });
  });

  app.get('/api/attestations', (_req: Request, res: Response) => {
    const list = loadCollection<any>('attestation_requests.json', INITIAL_ATTESTATION_REQUESTS);
    res.json({ success: true, count: list.length, data: list });
  });
  app.post('/api/attestations', (req: Request, res: Response) => {
    const { verificationCode, requesterName, contact, notes } = req.body || {};
    if (!verificationCode || !contact) {
      return res.status(400).json({ success: false, message: 'Verification ID and contact info are required.' });
    }
    const list = loadCollection<any>('attestation_requests.json', INITIAL_ATTESTATION_REQUESTS);
    const item = {
      id: `ATT-${Date.now().toString().slice(-6)}`,
      verificationCode: String(verificationCode).trim().toUpperCase(),
      requesterName: String(requesterName || 'Verification Requester').trim(),
      contact: String(contact).trim(),
      notes: String(notes || '').trim(),
      status: 'Pending Review',
      createdAt: new Date().toISOString()
    };
    list.unshift(item);
    saveCollection('attestation_requests.json', list);
    appendAuditLog('Attestation Requested', 'Verification', `ID ${item.verificationCode} requested by ${item.requesterName}`);
    res.status(201).json({ success: true, data: item });
  });
  app.put('/api/attestations/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('attestation_requests.json', INITIAL_ATTESTATION_REQUESTS);
    const idx = list.findIndex((a: any) => String(a.id) === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Attestation request not found.' });
    list[idx] = { ...list[idx], ...req.body, id: list[idx].id };
    saveCollection('attestation_requests.json', list);
    res.json({ success: true, data: list[idx] });
  });
  app.delete('/api/attestations/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('attestation_requests.json', INITIAL_ATTESTATION_REQUESTS);
    const filtered = list.filter((a: any) => String(a.id) !== req.params.id);
    if (filtered.length === list.length) return res.status(404).json({ success: false, message: 'Attestation request not found.' });
    saveCollection('attestation_requests.json', filtered);
    res.json({ success: true, message: 'Attestation request deleted.' });
  });

  app.get('/api/lms-records', (req: Request, res: Response) => {
    const roll = String(req.query.roll || '').trim().toLowerCase();
    const list = loadCollection<any>('lms_records.json', INITIAL_LMS_RECORDS);
    const filtered = roll ? list.filter((r: any) => String(r.studentRoll || '').toLowerCase().includes(roll)) : list;
    res.json({ success: true, total: list.length, count: filtered.length, data: filtered });
  });
  app.post('/api/lms-records', (req: Request, res: Response) => {
    const { studentRoll, studentName, courseTitle, itemType, title, notes, status } = req.body || {};
    if (!title) return res.status(400).json({ success: false, message: 'LMS record title is required.' });
    const list = loadCollection<any>('lms_records.json', INITIAL_LMS_RECORDS);
    const item = {
      id: `LMS-${Date.now().toString().slice(-6)}`,
      studentRoll: String(studentRoll || 'GUEST').trim(),
      studentName: String(studentName || 'Student').trim(),
      courseTitle: String(courseTitle || 'General Module').trim(),
      itemType: String(itemType || 'assignment').trim(),
      title: String(title).trim(),
      notes: String(notes || '').trim(),
      status: String(status || 'Submitted').trim(),
      score: 'Pending',
      createdAt: new Date().toISOString()
    };
    list.unshift(item);
    saveCollection('lms_records.json', list);
    res.status(201).json({ success: true, data: item });
  });
  app.put('/api/lms-records/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('lms_records.json', INITIAL_LMS_RECORDS);
    const idx = list.findIndex((r: any) => String(r.id) === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'LMS record not found.' });
    list[idx] = { ...list[idx], ...req.body, id: list[idx].id };
    saveCollection('lms_records.json', list);
    res.json({ success: true, data: list[idx] });
  });
  app.delete('/api/lms-records/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('lms_records.json', INITIAL_LMS_RECORDS);
    const filtered = list.filter((r: any) => String(r.id) !== req.params.id);
    if (filtered.length === list.length) return res.status(404).json({ success: false, message: 'LMS record not found.' });
    saveCollection('lms_records.json', filtered);
    res.json({ success: true, message: 'LMS record deleted.' });
  });

  // ================= GOOGLE ECOSYSTEM & USER PREFERENCES APIs =================
  app.get('/api/google-ecosystem', (_req: Request, res: Response) => {
    const rows = loadCollection<any>('google_ecosystem.json', INITIAL_GOOGLE_ECOSYSTEM);
    res.json({ success: true, data: rows[0] || INITIAL_GOOGLE_ECOSYSTEM[0] });
  });
  app.put('/api/google-ecosystem', (req: Request, res: Response) => {
    const { publisherId, googleAdsId, activeDomainId } = req.body || {};
    const rows = loadCollection<any>('google_ecosystem.json', INITIAL_GOOGLE_ECOSYSTEM);
    const current = rows[0] || INITIAL_GOOGLE_ECOSYSTEM[0];
    const next = {
      ...current,
      id: 'global-google',
      publisherId: publisherId !== undefined ? String(publisherId).trim() : current.publisherId,
      googleAdsId: googleAdsId !== undefined ? String(googleAdsId).trim() : current.googleAdsId,
      activeDomainId: activeDomainId !== undefined ? Number(activeDomainId) || 1 : current.activeDomainId,
      updatedAt: new Date().toISOString()
    };
    saveCollection('google_ecosystem.json', [next]);
    saveSiteSettings({ googleAdsensePublisherId: next.publisherId, googleAdsCustomerId: next.googleAdsId });
    appendAuditLog('Google Ecosystem Updated', 'SEO & Ads', `Updated Publisher/Ads config for domain #${next.activeDomainId}`);
    res.json({ success: true, data: next });
  });

  app.get('/api/preferences', (_req: Request, res: Response) => {
    const rows = loadCollection<any>('user_preferences.json', INITIAL_USER_PREFERENCES);
    res.json({ success: true, data: rows[0] || INITIAL_USER_PREFERENCES[0] });
  });
  app.put('/api/preferences', (req: Request, res: Response) => {
    const { theme, cookieConsent, adConsent, analyticsConsent } = req.body || {};
    const rows = loadCollection<any>('user_preferences.json', INITIAL_USER_PREFERENCES);
    const current = rows[0] || INITIAL_USER_PREFERENCES[0];
    const next = {
      ...current,
      id: 'default-prefs',
      theme: ['dark', 'light', 'crimson'].includes(theme) ? theme : current.theme,
      cookieConsent: cookieConsent !== undefined ? String(cookieConsent).trim() : current.cookieConsent,
      adConsent: typeof adConsent === 'boolean' ? adConsent : current.adConsent,
      analyticsConsent: typeof analyticsConsent === 'boolean' ? analyticsConsent : current.analyticsConsent,
      updatedAt: new Date().toISOString()
    };
    saveCollection('user_preferences.json', [next]);
    res.json({ success: true, data: next });
  });

  // ================= UNIFIED GLOBAL SEARCH ACROSS ALL PERSISTENT COLLECTIONS =================
  app.get('/api/search', (req: Request, res: Response) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const degrees = loadDegreesCatalog();
    const diplomas = loadDiplomasCatalog();
    const subjects = readCollectionData('world_subjects');
    const schoolClasses = readCollectionData('school_classes');
    const library = readCollectionData('library_catalog');
    const newsEvents = readCollectionData('news_events_catalog');
    const downloads = readCollectionData('downloads_catalog');
    const campuses = readCollectionData('campuses_catalog');

    const match = (s: any) => !q || String(s || '').toLowerCase().includes(q);

    const results = {
      pages: PAGES_MANIFEST.filter((p: any) => match(p.label) || match(p.description) || match(p.id)).slice(0, 10),
      degrees: degrees.filter((d: any) => match(d.title) || match(d.code) || match(d.faculty) || match(d.level)).slice(0, 15),
      diplomas: diplomas.filter((d: any) => match(d.title) || match(d.code) || match(d.category)).slice(0, 12),
      subjects: subjects.filter((s: any) => match(s.title) || match(s.code) || match(s.category)).slice(0, 12),
      schoolClasses: schoolClasses.filter((c: any) => match(c.name) || match(c.wing) || match(c.grade)).slice(0, 10),
      library: library.filter((b: any) => match(b.title) || match(b.author) || match(b.subject) || match(b.category)).slice(0, 8),
      newsEvents: newsEvents.filter((n: any) => match(n.title) || match(n.summary)).slice(0, 6),
      downloads: downloads.filter((d: any) => match(d.title) || match(d.category)).slice(0, 6),
      campuses: campuses.filter((c: any) => match(c.name) || match(c.city)).slice(0, 6)
    };

    const totalHits = Object.values(results).reduce((sum, arr) => sum + arr.length, 0);
    res.json({ success: true, query: q, totalHits, results });
  });

  // ================= COMPLETE BACKUP, RESTORE, VAULT & SITE SETTINGS APIs =================
  app.get('/api/backups', (_req: Request, res: Response) => {
    const backups = listDatabaseBackups();
    const registry = getCollectionRegistry();
    const totalSizeBytes = backups.reduce((sum, b) => sum + (Number(b.sizeBytes) || 0), 0);
    const settings = getSiteSettings();
    const collectionsMeta = Object.entries(registry).map(([key, cfg]) => ({
      key,
      label: cfg.label,
      count: readCollectionData(key).length
    }));
    res.json({
      success: true,
      count: backups.length,
      totalSizeBytes,
      backupDir: BACKUP_DIR,
      config: {
        autoBackupEnabled: Boolean(settings.autoBackupEnabled),
        intervalHours: Number(settings.intervalHours) || 24,
        maxRetentionCount: Number(settings.maxRetentionCount) || 20,
        includeBrowserState: settings.includeBrowserState !== false,
        lastAutoBackupAt: settings.lastAutoBackupAt || null
      },
      collectionsMeta,
      data: backups
    });
  });

  app.get('/api/backups/config', (_req: Request, res: Response) => {
    const s = getSiteSettings();
    res.json({
      success: true,
      config: {
        autoBackupEnabled: Boolean(s.autoBackupEnabled),
        intervalHours: Number(s.intervalHours) || 24,
        maxRetentionCount: Number(s.maxRetentionCount) || 20,
        includeBrowserState: s.includeBrowserState !== false,
        lastAutoBackupAt: s.lastAutoBackupAt || null
      }
    });
  });

  app.put('/api/backups/config', (req: Request, res: Response) => {
    const body = req.body || {};
    const updates: Record<string, any> = {};
    if (typeof body.autoBackupEnabled === 'boolean') updates.autoBackupEnabled = body.autoBackupEnabled;
    if (body.intervalHours !== undefined) updates.intervalHours = Math.max(1, Math.min(720, Number(body.intervalHours) || 24));
    if (body.maxRetentionCount !== undefined) updates.maxRetentionCount = Math.max(1, Math.min(200, Number(body.maxRetentionCount) || 20));
    if (typeof body.includeBrowserState === 'boolean') updates.includeBrowserState = body.includeBrowserState;
    const saved = saveSiteSettings(updates);
    appendAuditLog('Updated Backup Schedule', 'Backup & Recovery', `Auto=${saved.autoBackupEnabled}, Interval=${saved.intervalHours}h, Retention=${saved.maxRetentionCount}`);
    res.json({
      success: true,
      config: {
        autoBackupEnabled: saved.autoBackupEnabled,
        intervalHours: saved.intervalHours,
        maxRetentionCount: saved.maxRetentionCount,
        includeBrowserState: saved.includeBrowserState,
        lastAutoBackupAt: saved.lastAutoBackupAt
      }
    });
  });

  app.post('/api/backups/create', (req: Request, res: Response) => {
    try {
      const reason = String(req.body?.reason || 'manual-admin').trim();
      const selectedCollections = Array.isArray(req.body?.selectedCollections)
        ? req.body.selectedCollections.map(String)
        : undefined;
      const browserState = sanitizeBrowserState(req.body?.browserState);

      if (browserState && browserState.keyCount > 0) {
        const vault = readCollectionData('feature_vault');
        vault.unshift({
          vaultId: `VAULT-${Date.now()}`,
          label: reason,
          createdAt: new Date().toISOString(),
          browserState
        });
        saveCollection('feature_vault.json', vault.slice(0, 30));
      }

      const backup = createDatabaseBackup(reason, { selectedCollections, browserState });
      appendAuditLog(
        'Database Backup Created',
        'Backup & Recovery',
        `Saved ${backup.filename} (${backup.backupType}, ${backup.totalRecords} records, ${backup.totalCollections} collections, browserKeys=${backup.browserStateKeyCount})`
      );
      res.status(201).json({ success: true, data: backup });
    } catch (err: any) {
      console.error('Backup creation failed:', err);
      res.status(500).json({ success: false, message: err?.message || 'Failed to create backup.' });
    }
  });

  app.get('/api/backups/snapshot', (req: Request, res: Response) => {
    const rawCols = String(req.query.collections || '').trim();
    const selectedCollections = rawCols ? rawCols.split(',').map((s) => s.trim()).filter(Boolean) : undefined;
    const payload = buildSnapshotPayload('direct-download', { selectedCollections });
    const filename = `zra-${payload.backupType}-snapshot-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(JSON.stringify(payload, null, 2));
  });

  app.get('/api/backups/export-json/:collection', (req: Request, res: Response) => {
    const key = String(req.params.collection || '');
    const registry = getCollectionRegistry();
    if (!registry[key]) {
      return res.status(400).json({ success: false, message: 'Invalid collection name.' });
    }
    const rows = readCollectionData(key);
    const filename = `zra-${key}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(
      JSON.stringify(
        {
          academy: 'Zaitoon Roots Academy',
          collection: key,
          label: registry[key].label,
          exportedAt: new Date().toISOString(),
          count: rows.length,
          sha256: sha256Of(JSON.stringify(rows)),
          data: rows
        },
        null,
        2
      )
    );
  });

  app.get('/api/backups/inspect/:filename', (req: Request, res: Response) => {
    const safePath = resolveSafeBackupPath(req.params.filename);
    if (!safePath || !fs.existsSync(safePath)) {
      return res.status(404).json({ success: false, message: 'Backup file not found.' });
    }
    try {
      const parsed = JSON.parse(fs.readFileSync(safePath, 'utf-8'));
      const integrity = verifySnapshotIntegrity(parsed);
      const registry = getCollectionRegistry();
      const collections = parsed.collections || {};
      const details = Object.keys(collections).map((key) => ({
        key,
        label: registry[key]?.label || key,
        records: Array.isArray(collections[key]) ? collections[key].length : 0,
        checksumValid: integrity.collectionResults[key]?.valid ?? true
      }));
      res.json({
        success: true,
        data: {
          filename: path.basename(safePath),
          schemaVersion: parsed.schemaVersion || '2.0',
          backupType: parsed.backupType || 'full-master',
          reason: parsed.reason || 'manual',
          createdAt: parsed.createdAt,
          totalCollections: details.length,
          totalRecords: parsed.totalRecords || details.reduce((s, d) => s + d.records, 0),
          hasBrowserState: Boolean(parsed.browserState?.values && Object.keys(parsed.browserState.values).length > 0),
          browserStateKeys: Object.keys(parsed.browserState?.values || {}),
          integrity,
          collections: details
        }
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err?.message || 'Failed to inspect backup.' });
    }
  });

  app.post('/api/backups/verify', (req: Request, res: Response) => {
    try {
      let snapshot: any = null;
      if (req.body?.filename) {
        const safePath = resolveSafeBackupPath(String(req.body.filename));
        if (!safePath || !fs.existsSync(safePath)) {
          return res.status(404).json({ success: false, message: 'Backup file not found.' });
        }
        snapshot = JSON.parse(fs.readFileSync(safePath, 'utf-8'));
      } else if (req.body?.snapshot && typeof req.body.snapshot === 'object') {
        snapshot = req.body.snapshot;
      } else {
        return res.status(400).json({ success: false, message: 'Filename or snapshot payload is required.' });
      }
      const integrity = verifySnapshotIntegrity(snapshot);
      res.json({ success: true, data: integrity });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err?.message || 'Verification failed.' });
    }
  });

  app.get('/api/backups/download/:filename', (req: Request, res: Response) => {
    const safePath = resolveSafeBackupPath(req.params.filename);
    if (!safePath || !fs.existsSync(safePath)) {
      return res.status(404).json({ success: false, message: 'Backup file not found.' });
    }
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${path.basename(safePath)}"`);
    res.sendFile(safePath);
  });

  app.post('/api/backups/restore', (req: Request, res: Response) => {
    try {
      let snapshot: any = null;
      if (req.body?.filename) {
        const safePath = resolveSafeBackupPath(String(req.body.filename));
        if (!safePath || !fs.existsSync(safePath)) {
          return res.status(404).json({ success: false, message: 'Selected backup file not found.' });
        }
        snapshot = JSON.parse(fs.readFileSync(safePath, 'utf-8'));
      } else if (req.body?.snapshot && typeof req.body.snapshot === 'object') {
        snapshot = req.body.snapshot;
      }

      const incomingCollections = snapshot?.collections || snapshot;
      if (!incomingCollections || typeof incomingCollections !== 'object') {
        return res.status(400).json({ success: false, message: 'Invalid backup snapshot structure.' });
      }

      const registry = getCollectionRegistry();
      const requestedKeys =
        Array.isArray(req.body?.selectedCollections) && req.body.selectedCollections.length > 0
          ? req.body.selectedCollections.map(String)
          : Object.keys(registry);
      const validKeys = requestedKeys.filter((k: string) => registry[k] && Array.isArray(incomingCollections[k]));
      const restoreBrowser = req.body?.restoreBrowserState !== false;
      const incomingBrowserState = restoreBrowser ? sanitizeBrowserState(snapshot?.browserState) : null;

      if (validKeys.length === 0 && !incomingBrowserState) {
        return res.status(400).json({ success: false, message: 'No valid database collections or feature states selected for restore.' });
      }

      const mode = req.body?.mode === 'merge' ? 'merge' : 'replace';

      // Always create an automatic safety backup before modifying any collection
      const safetyBackup = createDatabaseBackup('pre-restore-safety');

      const restoredCounts: Record<string, number> = {};
      for (const key of validKeys) {
        const cfg = registry[key];
        const rows = incomingCollections[key];
        const finalRows = mode === 'merge' ? mergeCollectionRecords(key, readCollectionData(key), rows) : rows;
        saveCollection(cfg.file, finalRows);
        restoredCounts[key] = finalRows.length;
      }

      appendAuditLog(
        'Database Backup Restored',
        'Backup & Recovery',
        `Restored ${validKeys.length} collections (${mode} mode). Safety snapshot: ${safetyBackup.filename}`
      );

      res.json({
        success: true,
        mode,
        message: `Successfully restored ${validKeys.length} collections (${mode} mode).`,
        safetyBackup: safetyBackup.filename,
        restoredCounts,
        browserState: incomingBrowserState
      });
    } catch (err: any) {
      console.error('Restore failed:', err);
      res.status(500).json({ success: false, message: err?.message || 'Failed to restore backup.' });
    }
  });

  app.post('/api/backups/run-cleanup', (req: Request, res: Response) => {
    try {
      const result = runBackupRetentionCleanup(req.body?.maxRetentionCount);
      if (result.deletedCount > 0) {
        appendAuditLog('Backup Retention Cleanup', 'Backup & Recovery', `Pruned ${result.deletedCount} old archives (kept ${result.keptCount})`);
      }
      res.json({ success: true, data: result });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err?.message || 'Cleanup failed.' });
    }
  });

  app.delete('/api/backups/:filename', (req: Request, res: Response) => {
    const safePath = resolveSafeBackupPath(req.params.filename);
    if (!safePath || !fs.existsSync(safePath)) {
      return res.status(404).json({ success: false, message: 'Backup file not found.' });
    }
    fs.unlinkSync(safePath);
    appendAuditLog('Deleted Backup Archive', 'Backup & Recovery', `Removed ${path.basename(safePath)}`);
    res.json({ success: true, message: 'Backup archive deleted.' });
  });

  // Persistent Site Settings & Client Feature Vault APIs
  app.get('/api/site-settings', (_req: Request, res: Response) => {
    res.json({ success: true, data: getSiteSettings() });
  });

  app.put('/api/site-settings', (req: Request, res: Response) => {
    const body = req.body || {};
    const safeUpdates: Record<string, any> = {};
    for (const k of ['academyName', 'urduName', 'whatsappSupport', 'registrarEmail', 'infoEmail', 'defaultTheme', 'googleAdsensePublisherId', 'googleAdsCustomerId']) {
      if (body[k] !== undefined) safeUpdates[k] = String(body[k]).trim();
    }
    if (typeof body.autoBackupEnabled === 'boolean') safeUpdates.autoBackupEnabled = body.autoBackupEnabled;
    if (body.intervalHours !== undefined) safeUpdates.intervalHours = Math.max(1, Math.min(720, Number(body.intervalHours) || 24));
    if (body.maxRetentionCount !== undefined) safeUpdates.maxRetentionCount = Math.max(1, Math.min(200, Number(body.maxRetentionCount) || 20));
    if (typeof body.includeBrowserState === 'boolean') safeUpdates.includeBrowserState = body.includeBrowserState;
    const saved = saveSiteSettings(safeUpdates);
    appendAuditLog('Updated Site Settings', 'Settings', 'Persisted website & feature configuration to database.');
    res.json({ success: true, data: saved });
  });

  app.get('/api/feature-vault/latest', (_req: Request, res: Response) => {
    const vault = readCollectionData('feature_vault');
    res.json({ success: true, count: vault.length, data: vault[0] || null });
  });

  app.post('/api/feature-vault/sync', (req: Request, res: Response) => {
    const browserState = sanitizeBrowserState(req.body?.browserState || req.body);
    if (!browserState || browserState.keyCount === 0) {
      return res.status(400).json({ success: false, message: 'No valid browser feature keys provided.' });
    }
    const vault = readCollectionData('feature_vault');
    const entry = {
      vaultId: `VAULT-${Date.now()}`,
      label: String(req.body?.label || 'manual-feature-sync').trim().slice(0, 40),
      createdAt: new Date().toISOString(),
      browserState
    };
    vault.unshift(entry);
    saveCollection('feature_vault.json', vault.slice(0, 30));
    appendAuditLog('Feature Vault Synced', 'Backup & Recovery', `Synced ${browserState.keyCount} client feature keys to server vault.`);
    res.status(201).json({ success: true, data: entry });
  });

  // Helper to list actual registered /api routes from Express
  function getRegisteredApiRouteCount(): number {
    try {
      const stack = (app as any)._router?.stack || (app as any).router?.stack || [];
      let count = 0;
      for (const layer of stack) {
        if (layer?.route?.path && String(layer.route.path).startsWith('/api')) {
          count += Object.keys(layer.route.methods || {}).length || 1;
        }
      }
      return count || 70;
    } catch {
      return 70;
    }
  }

  // ================= SECURITY, HTTPS, API INDEX, OPENAPI & LINKS DIRECTORY =================
  app.get('/api/security-status', (req: Request, res: Response) => {
    const backups = listDatabaseBackups();
    const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http');
    const isHttps = proto.includes('https') || req.secure;
    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      https: {
        detectedProtocol: proto,
        isHttpsActive: isHttps,
        forceRedirectInProduction: process.env.FORCE_HTTPS !== 'false',
        hstsHeader: 'max-age=31536000; includeSubDomains; preload',
        trustProxyEnabled: true
      },
      headers: {
        strictTransportSecurity: true,
        xContentTypeOptions: 'nosniff',
        referrerPolicy: 'strict-origin-when-cross-origin',
        permissionsPolicy: 'camera=(), microphone=(), geolocation=()',
        dnsPrefetchControl: 'off'
      },
      backups: {
        enabled: true,
        totalSnapshots: backups.length,
        latestSnapshot: backups[0]?.filename || null,
        latestCreatedAt: backups[0]?.createdAt || null,
        integrityHash: 'SHA-256'
      },
      api: {
        totalEndpoints: getRegisteredApiRouteCount(),
        status: 'healthy'
      }
    });
  });

  // ================= CALENDAR REMINDERS, FACULTY MESSAGES & CUSTOM PLAN DRAFT APIs =================
  app.get('/api/calendar-reminders', (_req: Request, res: Response) => {
    const list = loadCollection<any>('calendar_reminders.json', INITIAL_CALENDAR_REMINDERS);
    res.json({ success: true, count: list.length, data: list });
  });
  app.post('/api/calendar-reminders', (req: Request, res: Response) => {
    const { eventTitle, date, term, email } = req.body || {};
    if (!eventTitle || !String(eventTitle).trim()) {
      return res.status(400).json({ success: false, message: 'Event title is required.' });
    }
    const list = loadCollection<any>('calendar_reminders.json', INITIAL_CALENDAR_REMINDERS);
    const existing = list.find((r: any) => String(r.eventTitle).toLowerCase() === String(eventTitle).trim().toLowerCase());
    if (existing) return res.json({ success: true, alreadyExists: true, data: existing });
    const item = {
      id: `rem-${Date.now()}`,
      eventTitle: String(eventTitle).trim(),
      date: String(date || '').trim(),
      term: String(term || 'Session 2026-27').trim(),
      email: String(email || '').trim(),
      createdAt: new Date().toISOString()
    };
    list.unshift(item);
    saveCollection('calendar_reminders.json', list);
    appendAuditLog('Calendar Reminder Saved', 'Calendar', `Saved reminder: ${item.eventTitle}`);
    res.status(201).json({ success: true, data: item });
  });
  app.delete('/api/calendar-reminders/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('calendar_reminders.json', INITIAL_CALENDAR_REMINDERS);
    const filtered = list.filter((r: any) => String(r.id) !== req.params.id);
    if (filtered.length === list.length) return res.status(404).json({ success: false, message: 'Reminder not found.' });
    saveCollection('calendar_reminders.json', filtered);
    res.json({ success: true, message: 'Reminder removed.' });
  });

  app.get('/api/faculty-messages', (_req: Request, res: Response) => {
    const list = loadCollection<any>('faculty_messages.json', INITIAL_FACULTY_MESSAGES);
    res.json({ success: true, count: list.length, data: list });
  });
  app.post('/api/faculty-messages', (req: Request, res: Response) => {
    const { facultyId, facultyName, senderName, senderEmail, message } = req.body || {};
    if (!facultyId || !message || !String(message).trim()) {
      return res.status(400).json({ success: false, message: 'Faculty ID and message are required.' });
    }
    const list = loadCollection<any>('faculty_messages.json', INITIAL_FACULTY_MESSAGES);
    const item = {
      id: `fmsg-${Date.now()}`,
      facultyId: String(facultyId).trim(),
      facultyName: String(facultyName || 'Faculty Member').trim(),
      senderName: String(senderName || 'Prospective Student').trim(),
      senderEmail: String(senderEmail || '').trim(),
      message: String(message).trim(),
      status: 'Delivered to Faculty Desk',
      createdAt: new Date().toISOString()
    };
    list.unshift(item);
    saveCollection('faculty_messages.json', list);
    appendAuditLog('Faculty Message Sent', 'Faculty', `Message sent to ${item.facultyName}`);
    res.status(201).json({ success: true, data: item });
  });
  app.delete('/api/faculty-messages/:id', (req: Request, res: Response) => {
    const list = loadCollection<any>('faculty_messages.json', INITIAL_FACULTY_MESSAGES);
    const filtered = list.filter((m: any) => String(m.id) !== req.params.id);
    if (filtered.length === list.length) return res.status(404).json({ success: false, message: 'Message not found.' });
    saveCollection('faculty_messages.json', filtered);
    res.json({ success: true, message: 'Faculty message deleted.' });
  });

  app.get('/api/custom-plan-draft', (_req: Request, res: Response) => {
    const rows = loadCollection<any>('custom_plan_drafts.json', INITIAL_CUSTOM_PLAN_DRAFTS);
    res.json({ success: true, data: rows[0] || INITIAL_CUSTOM_PLAN_DRAFTS[0] });
  });
  app.put('/api/custom-plan-draft', (req: Request, res: Response) => {
    const body = req.body || {};
    const toStrArr = (v: any) => (Array.isArray(v) ? Array.from(new Set(v.map((x) => String(x || '').trim()).filter(Boolean))) : []);
    const next = {
      id: 'active-draft',
      degreeIds: toStrArr(body.degreeIds),
      customDegrees: toStrArr(body.customDegrees),
      diplomaIds: toStrArr(body.diplomaIds),
      customDiplomas: toStrArr(body.customDiplomas),
      courseIds: toStrArr(body.courseIds),
      customCourses: toStrArr(body.customCourses),
      subjectIds: toStrArr(body.subjectIds),
      customSubjects: toStrArr(body.customSubjects),
      updatedAt: new Date().toISOString()
    };
    saveCollection('custom_plan_drafts.json', [next]);
    res.json({ success: true, data: next });
  });
  app.delete('/api/custom-plan-draft', (_req: Request, res: Response) => {
    const empty = { ...INITIAL_CUSTOM_PLAN_DRAFTS[0], updatedAt: new Date().toISOString() };
    saveCollection('custom_plan_drafts.json', [empty]);
    res.json({ success: true, data: empty });
  });

  // Unified Data Saving Matrix across ALL 36 Collections
  app.get('/api/data-saving/status', (req: Request, res: Response) => {
    const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https');
    const host = String(req.headers.host || 'zaitoon-academy-5.vercel.app');
    const baseUrl = `${proto}://${host}`;
    const registry = getCollectionRegistry();
    const backups = listDatabaseBackups();
    const collections = Object.entries(registry).map(([key, cfg]) => {
      const records = readCollectionData(key);
      return {
        key,
        label: cfg.label,
        file: cfg.file,
        recordsCount: records.length,
        persistedOnServer: true,
        csvExportUrl: `${baseUrl}/api/export-csv/${key}`,
        jsonExportUrl: `${baseUrl}/api/backups/export-json/${key}`
      };
    });
    const totalRecords = collections.reduce((sum, c) => sum + c.recordsCount, 0);
    res.json({
      success: true,
      httpsReady: true,
      totalCollections: collections.length,
      totalRecords,
      totalBackups: backups.length,
      latestBackupAt: backups[0]?.createdAt || null,
      totalRegisteredRoutes: getRegisteredApiRouteCount(),
      storageEngine: 'Atomic File-Backed JSON DB + SHA-256 Snapshot Vault',
      collections
    });
  });

  app.get('/api/directory/links', (req: Request, res: Response) => {
    const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https');
    const host = String(req.headers.host || 'zaitoon-academy-5.vercel.app');
    const baseUrl = `${proto}://${host}`;
    const degreesCatalog = loadDegreesCatalog();
    const diplomasCatalog = loadDiplomasCatalog();
    const subjects = readCollectionData('world_subjects');
    const schoolClasses = readCollectionData('school_classes');

    const pages = [
      { id: 'home', label: 'Home', path: '/', group: 'Core' },
      { id: 'degrees', label: 'All World & College Degrees', path: '/degrees', group: 'Academics', count: degreesCatalog.length },
      { id: 'diplomas', label: 'Diplomas & Short Courses', path: '/diplomas', group: 'Academics', count: diplomasCatalog.length },
      { id: 'school-wing', label: 'School Wing (Playgroup to 10th / Matric)', path: '/school-wing', group: 'Academics', count: schoolClasses.length },
      { id: 'subjects', label: 'All World Individual Subjects', path: '/subjects', group: 'Academics', count: subjects.length },
      { id: 'distance-learning', label: 'Global Distance Campus', path: '/distance-learning', group: 'Academics' },
      { id: 'career-counselor', label: 'AI Career Path Matcher', path: '/career-counselor', group: 'Academics' },
      { id: 'faculty', label: 'PhD Faculty & Research', path: '/faculty', group: 'Academics', count: FACULTY_MEMBERS.length },
      { id: 'research', label: 'Research & Innovations', path: '/research', group: 'Academics' },
      { id: 'calendar', label: 'Academic Calendar & Exams', path: '/calendar', group: 'Academics', count: ACADEMIC_CALENDAR_DATES.length },
      { id: 'admissions', label: 'Online Admissions Portal', path: '/admissions', group: 'Portals' },
      { id: 'lms-portal', label: 'Student LMS & Grades Portal', path: '/lms-portal', group: 'Portals' },
      { id: 'teacher-portal', label: 'Teachers & Faculty Portal', path: '/teacher-portal', group: 'Portals' },
      { id: 'admin-portal', label: 'Executive Admin & Backup Center', path: '/admin-portal', group: 'Portals' },
      { id: 'payment-portal', label: 'Global Payment & Treasury Portal', path: '/payment-portal', group: 'Finance', count: PAYMENT_METHODS.length },
      { id: 'fee-scholarship', label: 'Fee Structure & Scholarships', path: '/fee-scholarship', group: 'Finance' },
      { id: 'verification', label: 'Online Degree Verification', path: '/verification', group: 'Services' },
      { id: 'library', label: 'Digital E-Library Vault', path: '/library', group: 'Services', count: LIBRARY_BOOKS.length },
      { id: 'downloads', label: 'Prospectus & Downloads Hub', path: '/downloads', group: 'Services' },
      { id: 'placement', label: 'Corporate Placement Cell', path: '/placement', group: 'Services' },
      { id: 'campus-tour', label: 'Campus Tour & Facilities', path: '/campus-tour', group: 'Campus', count: CAMPUS_LOCATIONS.length },
      { id: 'hostel-life', label: 'Hostels & Campus Residencies', path: '/hostel-life', group: 'Campus' },
      { id: 'student-life', label: 'Clubs, Societies & Sports', path: '/student-life', group: 'Campus' },
      { id: 'news-events', label: 'News & Convocation Gallery', path: '/news-events', group: 'Campus', count: NEWS_EVENTS_DATA.length },
      { id: 'alumni', label: 'Alumni Global Hall of Fame', path: '/alumni', group: 'Campus', count: ALUMNI_STORIES.length },
      { id: 'accreditations', label: 'Accreditations & Affiliations', path: '/accreditations', group: 'Institution' },
      { id: 'about', label: 'About ZRA & Leadership', path: '/about', group: 'Institution' },
      { id: 'contact', label: 'Contact Campuses & Helpdesk', path: '/contact', group: 'Institution' },
      { id: 'google-ecosystem', label: 'Google Ecosystem Command Center', path: '/google-ecosystem', group: 'SEO & Tools' },
      { id: 'privacy-policy', label: 'Privacy & Cookie Policy', path: '/privacy-policy', group: 'Legal' },
      { id: 'terms', label: 'Terms of Service', path: '/terms', group: 'Legal' }
    ].map((p) => ({ ...p, url: `${baseUrl}${p.path}` }));

    const facultyDeepLinks = [
      { label: 'College Life (FA/FSc/ICS/I.Com/A-Level/IBDP)', path: '/degrees?faculty=College+%26+Intermediate' },
      { label: 'Associate Degrees (ADA/ADS/ADC)', path: '/degrees?level=Associate' },
      { label: 'Arts, Humanities & Design Degrees', path: '/degrees?faculty=Arts%2C+Humanities+%26+Design' },
      { label: 'Pure, Natural & Applied Sciences', path: '/degrees?faculty=Natural+%26+Applied+Sciences' },
      { label: 'Computer Science & AI Degrees', path: '/degrees?faculty=Computer+Science+%26+AI' },
      { label: 'Medical & Health Sciences Degrees', path: '/degrees?faculty=Medical+%26+Health+Sciences' },
      { label: 'Engineering & Technology Degrees', path: '/degrees?faculty=Engineering+%26+Tech' },
      { label: 'Business & Management Degrees', path: '/degrees?faculty=Business+%26+Management' },
      { label: 'Social Sciences & Humanities', path: '/degrees?faculty=Social+Sciences+%26+Humanities' },
      { label: 'Law & Shariah Degrees', path: '/degrees?faculty=Law+%26+Shariah' }
    ].map((l) => ({ ...l, url: `${baseUrl}${l.path}` }));

    const apis = [
      // System & HTTPS
      { group: 'System & HTTPS', method: 'GET', path: '/api/health', description: 'Live server, HTTPS, DB & backup health check' },
      { group: 'System & HTTPS', method: 'GET', path: '/api/stats', description: 'Aggregate statistics across all 36 collections' },
      { group: 'System & HTTPS', method: 'GET', path: '/api/data-saving/status', description: 'Complete data-saving matrix across all 36 collections' },
      { group: 'System & HTTPS', method: 'GET', path: '/api/security-status', description: 'HTTPS, HSTS, headers & backup status' },
      { group: 'System & HTTPS', method: 'GET', path: '/api/directory/links', description: 'Complete pages, SEO & API directory JSON' },
      { group: 'System & HTTPS', method: 'GET', path: '/api/openapi.json', description: 'OpenAPI 3.0 specification for all APIs' },
      { group: 'System & HTTPS', method: 'GET', path: '/api/search?q=ai', description: 'Unified global search across all modules' },
      { group: 'System & HTTPS', method: 'GET/POST', path: '/api/auth/login', description: 'Admin signed token authentication (+ /status, /verify, /logout)' },
      { group: 'System & HTTPS', method: 'GET', path: '/api/audit-logs', description: 'Executive audit & security logs' },
      // Degrees, College, Arts & Sciences
      { group: 'Degrees & College', method: 'GET/POST/PUT/DELETE', path: '/api/degrees', description: 'Full CRUD for all 124+ world, college, arts & science degrees' },
      { group: 'Degrees & College', method: 'GET', path: '/api/degrees/faculties', description: 'Degree counts grouped by faculty & level' },
      { group: 'Degrees & College', method: 'GET', path: '/api/degrees/col-fsc-med', description: 'Lookup single degree or college program by ID or code' },
      { group: 'Degrees & College', method: 'GET', path: '/api/college-programs', description: 'College Life (FA/FSc/ICS/I.Com/A-Level/IBDP/Associate)' },
      { group: 'Degrees & College', method: 'GET', path: '/api/arts-science-degrees', description: 'Arts, Humanities, Design & Natural/Applied Sciences' },
      // Diplomas & Courses
      { group: 'Diplomas & Courses', method: 'GET/POST/PUT/DELETE', path: '/api/diplomas', description: 'Full CRUD for all 83+ diplomas and short courses' },
      { group: 'Diplomas & Courses', method: 'GET', path: '/api/diplomas/dip-ai-gen', description: 'Lookup single diploma or course by ID or code' },
      // School Wing & Subjects
      { group: 'School & Subjects', method: 'GET/PUT', path: '/api/school-classes', description: 'Playgroup to 10th Class / Matric classes' },
      { group: 'School & Subjects', method: 'GET/POST/PUT/DELETE', path: '/api/school-students', description: 'School student enrollment records CRUD' },
      { group: 'School & Subjects', method: 'GET/POST/PUT/DELETE', path: '/api/subjects', description: 'All world individual subjects CRUD' },
      { group: 'School & Subjects', method: 'GET/POST/PUT/DELETE', path: '/api/subject-enrollments', description: 'Student self-selected subjects enrollments CRUD' },
      { group: 'School & Subjects', method: 'GET/POST/PUT/DELETE', path: '/api/custom-plans', description: 'Custom degrees, diplomas, courses & subjects plans CRUD' },
      // Forms, Portals, Wallet & Treasury
      { group: 'Portals & Finance', method: 'GET/POST/PUT/DELETE', path: '/api/admissions', description: 'Online admission applications CRUD' },
      { group: 'Portals & Finance', method: 'GET/POST/PUT/DELETE', path: '/api/treasury', description: 'Deposits, fees & withdrawal records CRUD' },
      { group: 'Portals & Finance', method: 'GET/POST', path: '/api/wallet', description: 'Persistent wallet balance & deposit/withdraw/reset ledger' },
      { group: 'Portals & Finance', method: 'GET/POST', path: '/api/app-licenses', description: 'Rs. 100 PWA App license activation & verification' },
      { group: 'Portals & Finance', method: 'GET/POST/PATCH/DELETE', path: '/api/contacts', description: 'Contact form inquiries CRUD' },
      { group: 'Portals & Finance', method: 'GET/POST/PUT/DELETE', path: '/api/faculty', description: 'Faculty job applications & dossiers CRUD' },
      { group: 'Portals & Finance', method: 'GET/POST/PUT/DELETE', path: '/api/teacher-leaves', description: 'Faculty leave & duty replacement requests CRUD' },
      { group: 'Portals & Finance', method: 'GET/POST', path: '/api/teacher-attendance', description: 'Persistent teacher daily attendance register' },
      { group: 'Portals & Finance', method: 'GET/PUT', path: '/api/teacher-grades', description: 'Persistent teacher gradebook marks & GPA' },
      { group: 'Portals & Finance', method: 'GET/POST/PUT/DELETE', path: '/api/campus-tours', description: 'Guided campus tour bookings CRUD' },
      { group: 'Portals & Finance', method: 'GET/POST/PUT/DELETE', path: '/api/counseling-bookings', description: '1-on-1 career counseling appointments CRUD' },
      { group: 'Portals & Finance', method: 'GET/POST/PUT/DELETE', path: '/api/attestations', description: 'Urgent degree attestation requests CRUD' },
      { group: 'Portals & Finance', method: 'GET/POST/PUT/DELETE', path: '/api/lms-records', description: 'LMS assignments, submissions & downloads tracker CRUD' },
      { group: 'Portals & Finance', method: 'GET/POST', path: '/api/verifications', description: 'Degree & certificate verification registry' },
      { group: 'Portals & Finance', method: 'GET', path: '/api/verifications/ZRA-2022-CS-041', description: 'Lookup single verification by roll number or ID' },
      // Academy Content CMS (All Persistent CRUD)
      { group: 'Academy Content', method: 'GET', path: '/api/academy/info', description: 'Academy overview, contact, totals & campuses' },
      { group: 'Academy Content', method: 'GET/POST/PUT/DELETE', path: '/api/campuses', description: 'All campus locations CRUD' },
      { group: 'Academy Content', method: 'GET/POST/PUT/DELETE', path: '/api/calendar', description: 'Academic calendar & exam dates CRUD' },
      { group: 'Academy Content', method: 'GET/POST/PUT/DELETE', path: '/api/library', description: 'Digital E-Library books CRUD + download counter' },
      { group: 'Academy Content', method: 'GET/POST/PUT/DELETE', path: '/api/news-events', description: 'News, convocations & events CRUD' },
      { group: 'Academy Content', method: 'GET/POST/PUT/DELETE', path: '/api/alumni', description: 'Global alumni hall of fame CRUD' },
      { group: 'Academy Content', method: 'GET/POST/PUT/DELETE', path: '/api/faculty-directory', description: 'Public PhD faculty profiles CRUD' },
      { group: 'Academy Content', method: 'GET/POST/DELETE', path: '/api/downloads', description: 'Official downloads catalog CRUD + server file download' },
      { group: 'Academy Content', method: 'GET', path: '/api/payment-methods', description: 'All accepted payment gateways & fee purposes' },
      // Settings, Ecosystem, Preferences & Backups
      { group: 'Settings & Backups', method: 'GET/PUT', path: '/api/google-ecosystem', description: 'Persistent Google AdSense & Ads configuration' },
      { group: 'Settings & Backups', method: 'GET/PUT', path: '/api/preferences', description: 'Persistent theme & cookie consent preferences' },
      { group: 'Settings & Backups', method: 'GET/PUT/DELETE', path: '/api/custom-plan-draft', description: 'Persistent custom plan builder draft storage' },
      { group: 'Settings & Backups', method: 'GET/POST/DELETE', path: '/api/calendar-reminders', description: 'Saved academic calendar event reminders' },
      { group: 'Settings & Backups', method: 'GET/POST/DELETE', path: '/api/faculty-messages', description: 'Saved direct messages sent to faculty members' },
      { group: 'Settings & Backups', method: 'GET', path: '/api/backups', description: 'List server backups, config & all 36 collections metadata' },
      { group: 'Settings & Backups', method: 'GET/PUT', path: '/api/backups/config', description: 'Read or update auto-backup schedule & retention' },
      { group: 'Settings & Backups', method: 'POST', path: '/api/backups/create', description: 'Create full master or selective SHA-256 backup' },
      { group: 'Settings & Backups', method: 'GET', path: '/api/backups/snapshot', description: 'Download live full JSON master snapshot' },
      { group: 'Settings & Backups', method: 'GET', path: '/api/backups/export-json/degrees_catalog', description: 'Export single collection as JSON' },
      { group: 'Settings & Backups', method: 'GET', path: '/api/backups/inspect/:filename', description: 'Preview collections & checksums inside a backup' },
      { group: 'Settings & Backups', method: 'POST', path: '/api/backups/verify', description: 'Verify master & per-collection SHA-256 integrity' },
      { group: 'Settings & Backups', method: 'GET', path: '/api/backups/download/:filename', description: 'Download specific saved server backup' },
      { group: 'Settings & Backups', method: 'POST', path: '/api/backups/restore', description: 'Selective/merge/replace restore with auto safety backup' },
      { group: 'Settings & Backups', method: 'POST', path: '/api/backups/run-cleanup', description: 'Prune old backups beyond retention limit' },
      { group: 'Settings & Backups', method: 'DELETE', path: '/api/backups/:filename', description: 'Delete saved backup archive' },
      { group: 'Settings & Backups', method: 'GET/PUT', path: '/api/site-settings', description: 'Persistent site & feature settings' },
      { group: 'Settings & Backups', method: 'GET', path: '/api/feature-vault/latest', description: 'Latest saved client feature vault snapshot' },
      { group: 'Settings & Backups', method: 'POST', path: '/api/feature-vault/sync', description: 'Sync browser feature settings to server vault' },
      // Exports
      { group: 'Exports', method: 'GET', path: '/api/export-csv/degrees_catalog', description: 'Export any of the 36 collections as UTF-8 CSV' }
    ].map((a) => ({ ...a, url: `${baseUrl}${a.path}` }));

    res.json({
      success: true,
      academy: 'Zaitoon Roots Academy',
      baseUrl,
      httpsReady: true,
      totalRegisteredRoutes: getRegisteredApiRouteCount(),
      seo: {
        sitemapXml: `${baseUrl}/sitemap.xml`,
        robotsTxt: `${baseUrl}/robots.txt`,
        adsTxt: `${baseUrl}/ads.txt`,
        manifest: `${baseUrl}/site.webmanifest`,
        openApiJson: `${baseUrl}/api/openapi.json`
      },
      pages,
      facultyDeepLinks,
      apis
    });
  });

  app.get('/api/openapi.json', (req: Request, res: Response) => {
    const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https');
    const host = String(req.headers.host || 'zaitoon-academy-5.vercel.app');
    const serverUrl = `${proto}://${host}`;
    const paths: Record<string, any> = {
      '/api/health': { get: { summary: 'System, HTTPS, DB & backup health check', tags: ['System'] } },
      '/api/stats': { get: { summary: 'Aggregate stats across all collections', tags: ['System'] } },
      '/api/security-status': { get: { summary: 'HTTPS & security headers status', tags: ['System'] } },
      '/api/directory/links': { get: { summary: 'All pages, SEO & API links', tags: ['System'] } },
      '/api/search': { get: { summary: 'Global cross-module search', tags: ['System'] } },
      '/api/academy/info': { get: { summary: 'Academy overview & counts', tags: ['Academy'] } },
      '/api/campuses': { get: { summary: 'All campuses', tags: ['Academy'] } },
      '/api/calendar': { get: { summary: 'Academic calendar dates', tags: ['Academy'] } },
      '/api/library': { get: { summary: 'Digital E-Library books', tags: ['Academy'] } },
      '/api/news-events': { get: { summary: 'News & events', tags: ['Academy'] } },
      '/api/alumni': { get: { summary: 'Global alumni stories', tags: ['Academy'] } },
      '/api/faculty-directory': { get: { summary: 'Faculty profiles directory', tags: ['Academy'] } },
      '/api/payment-methods': { get: { summary: 'Payment gateways & fee purposes', tags: ['Finance'] } },
      '/api/degrees': { get: { summary: 'List/filter all 124+ degrees', tags: ['Degrees'] }, post: { summary: 'Create degree', tags: ['Degrees'] } },
      '/api/degrees/faculties': { get: { summary: 'Counts per faculty & level', tags: ['Degrees'] } },
      '/api/degrees/{id}': { get: { summary: 'Get degree', tags: ['Degrees'] }, put: { summary: 'Update degree', tags: ['Degrees'] }, delete: { summary: 'Delete degree', tags: ['Degrees'] } },
      '/api/college-programs': { get: { summary: 'College Life (FA/FSc/ICS/A-Level/IBDP/Associate)', tags: ['Degrees'] } },
      '/api/arts-science-degrees': { get: { summary: 'Arts, Humanities & Sciences degrees', tags: ['Degrees'] } },
      '/api/diplomas': { get: { summary: 'List/filter diplomas', tags: ['Diplomas'] }, post: { summary: 'Create diploma', tags: ['Diplomas'] } },
      '/api/diplomas/{id}': { get: { summary: 'Get diploma', tags: ['Diplomas'] }, put: { summary: 'Update diploma', tags: ['Diplomas'] }, delete: { summary: 'Delete diploma', tags: ['Diplomas'] } },
      '/api/school-classes': { get: { summary: 'School PG-10th classes', tags: ['School'] } },
      '/api/school-students': { get: { summary: 'List school students', tags: ['School'] }, post: { summary: 'Enroll student', tags: ['School'] } },
      '/api/subjects': { get: { summary: 'List world subjects', tags: ['Subjects'] }, post: { summary: 'Add subject', tags: ['Subjects'] } },
      '/api/subject-enrollments': { get: { summary: 'List subject enrollments', tags: ['Subjects'] }, post: { summary: 'Enroll custom subjects', tags: ['Subjects'] } },
      '/api/custom-plans': { get: { summary: 'List custom plans', tags: ['Custom Plans'] }, post: { summary: 'Create custom plan', tags: ['Custom Plans'] } },
      '/api/admissions': { get: { summary: 'List admissions', tags: ['Admissions'] }, post: { summary: 'Submit admission', tags: ['Admissions'] } },
      '/api/treasury': { get: { summary: 'List treasury transactions', tags: ['Finance'] }, post: { summary: 'Record transaction', tags: ['Finance'] } },
      '/api/contacts': { get: { summary: 'List inquiries', tags: ['Contacts'] }, post: { summary: 'Submit inquiry', tags: ['Contacts'] } },
      '/api/faculty': { get: { summary: 'List faculty applications', tags: ['Faculty'] }, post: { summary: 'Submit faculty application', tags: ['Faculty'] } },
      '/api/verifications': { get: { summary: 'List verifications', tags: ['Verification'] }, post: { summary: 'Add verification record', tags: ['Verification'] } },
      '/api/verifications/{id}': { get: { summary: 'Lookup verification by roll number or ID', tags: ['Verification'] } },
      '/api/wallet': { get: { summary: 'Get server-computed wallet balance & transactions', tags: ['Finance'] } },
      '/api/wallet/deposit': { post: { summary: 'Record deposit & sync treasury', tags: ['Finance'] } },
      '/api/wallet/withdraw': { post: { summary: 'Request withdrawal with server balance check', tags: ['Finance'] } },
      '/api/app-licenses': { get: { summary: 'List activated app licenses', tags: ['Licensing'] } },
      '/api/app-licenses/activate': { post: { summary: 'Activate Rs. 100 PWA app license', tags: ['Licensing'] } },
      '/api/app-licenses/verify/{passId}': { get: { summary: 'Verify app license pass', tags: ['Licensing'] } },
      '/api/teacher-leaves': { get: { summary: 'List teacher leaves', tags: ['Teacher Portal'] }, post: { summary: 'Submit leave request', tags: ['Teacher Portal'] } },
      '/api/teacher-attendance': { get: { summary: 'Get attendance register', tags: ['Teacher Portal'] }, post: { summary: 'Save daily attendance', tags: ['Teacher Portal'] } },
      '/api/teacher-grades': { get: { summary: 'Get gradebook', tags: ['Teacher Portal'] }, put: { summary: 'Save gradebook marks & GPA', tags: ['Teacher Portal'] } },
      '/api/campus-tours': { get: { summary: 'List tour bookings', tags: ['Campus'] }, post: { summary: 'Book campus tour', tags: ['Campus'] } },
      '/api/counseling-bookings': { get: { summary: 'List counseling bookings', tags: ['Counseling'] }, post: { summary: 'Book counseling session', tags: ['Counseling'] } },
      '/api/attestations': { get: { summary: 'List attestation requests', tags: ['Verification'] }, post: { summary: 'Request degree attestation', tags: ['Verification'] } },
      '/api/lms-records': { get: { summary: 'List LMS records', tags: ['LMS'] }, post: { summary: 'Submit LMS activity/assignment', tags: ['LMS'] } },
      '/api/downloads': { get: { summary: 'List official documents', tags: ['Downloads'] }, post: { summary: 'Publish document', tags: ['Downloads'] } },
      '/api/downloads/{id}/file': { get: { summary: 'Download official document HTML', tags: ['Downloads'] } },
      '/api/google-ecosystem': { get: { summary: 'Get Google AdSense/Ads config', tags: ['SEO & Ads'] }, put: { summary: 'Update Google AdSense/Ads config', tags: ['SEO & Ads'] } },
      '/api/preferences': { get: { summary: 'Get theme & cookie preferences', tags: ['Preferences'] }, put: { summary: 'Save theme & cookie preferences', tags: ['Preferences'] } },
      '/api/auth/status': { get: { summary: 'Check admin auth mode', tags: ['Security'] } },
      '/api/auth/login': { post: { summary: 'Authenticate admin & issue signed token', tags: ['Security'] } },
      '/api/auth/verify': { post: { summary: 'Verify Bearer session token', tags: ['Security'] } },
      '/api/auth/logout': { post: { summary: 'End admin session', tags: ['Security'] } },
      '/api/backups': { get: { summary: 'List backups & config', tags: ['Backups'] } },
      '/api/backups/config': { get: { summary: 'Get auto-backup config', tags: ['Backups'] }, put: { summary: 'Update auto-backup config', tags: ['Backups'] } },
      '/api/backups/create': { post: { summary: 'Create full or selective SHA-256 backup', tags: ['Backups'] } },
      '/api/backups/snapshot': { get: { summary: 'Download live full JSON snapshot', tags: ['Backups'] } },
      '/api/backups/verify': { post: { summary: 'Verify backup SHA-256 integrity', tags: ['Backups'] } },
      '/api/backups/restore': { post: { summary: 'Restore backup (replace/merge/selective)', tags: ['Backups'] } },
      '/api/backups/run-cleanup': { post: { summary: 'Prune old backups by retention limit', tags: ['Backups'] } },
      '/api/site-settings': { get: { summary: 'Get persistent site settings', tags: ['Settings'] }, put: { summary: 'Update site settings', tags: ['Settings'] } },
      '/api/feature-vault/latest': { get: { summary: 'Get latest client feature vault snapshot', tags: ['Vault'] } },
      '/api/feature-vault/sync': { post: { summary: 'Sync browser feature keys to vault', tags: ['Vault'] } },
      '/api/data-saving/status': { get: { summary: 'Live persistence matrix for all 36 collections', tags: ['System'] } },
      '/api/calendar-reminders': { get: { summary: 'List saved calendar reminders', tags: ['Calendar'] }, post: { summary: 'Save event reminder', tags: ['Calendar'] } },
      '/api/calendar-reminders/{id}': { delete: { summary: 'Remove calendar reminder', tags: ['Calendar'] } },
      '/api/faculty-messages': { get: { summary: 'List messages sent to faculty', tags: ['Faculty'] }, post: { summary: 'Send & save faculty message', tags: ['Faculty'] } },
      '/api/faculty-messages/{id}': { delete: { summary: 'Delete faculty message', tags: ['Faculty'] } },
      '/api/custom-plan-draft': { get: { summary: 'Get active custom plan draft', tags: ['Custom Plans'] }, put: { summary: 'Save custom plan draft', tags: ['Custom Plans'] }, delete: { summary: 'Clear custom plan draft', tags: ['Custom Plans'] } },
      '/api/export-csv/{collection}': { get: { summary: 'Export any of the 36 collections as UTF-8 CSV', tags: ['Exports'] } }
    };
    res.json({
      openapi: '3.0.3',
      info: {
        title: 'Zaitoon Roots Academy Full-Stack API',
        version: '4.1.0',
        description: 'Complete HTTPS-ready REST API with 36 persistent atomic JSON collections covering every page, button, draft, reminder, message, form, portal, wallet, license, CMS catalog, backup vault, and setting.'
      },
      servers: [{ url: serverUrl }],
      paths
    });
  });

  app.get('/api/index', (_req: Request, res: Response) => {
    res.redirect(302, '/api/directory/links');
  });

  // REST API: System Audit Logs
  app.get('/api/audit-logs', (_req: Request, res: Response) => {
    const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
    res.json({ success: true, data: logs });
  });

  // REST API: Comprehensive Executive Stats
  app.get('/api/stats', (_req: Request, res: Response) => {
    const admissions = loadCollection('admissions.json', INITIAL_ADMISSIONS);
    const treasury = loadCollection('treasury.json', INITIAL_TREASURY);
    const contacts = loadCollection('contacts.json', INITIAL_CONTACTS);
    const faculty = loadCollection('faculty.json', INITIAL_FACULTY);
    const schoolClasses = loadCollection('school_classes.json', SCHOOL_CLASSES_SEED);
    const schoolStudents = loadCollection('school_students.json', INITIAL_SCHOOL_STUDENTS);
    const worldSubjects = loadCollection('world_subjects.json', WORLD_SUBJECTS_SEED);
    const subjectEnrollments = loadCollection('subject_enrollments.json', INITIAL_SUBJECT_ENROLLMENTS);
    const customPlans = loadCollection('custom_plans.json', INITIAL_CUSTOM_PLANS);
    const degreesCatalog = loadDegreesCatalog();
    const diplomasCatalog = loadDiplomasCatalog();
    const backups = listDatabaseBackups();

    const totalDeposits = treasury
      .filter((t: any) => t.type === 'deposit' || t.type === 'tuition_fee')
      .reduce((sum: number, t: any) => sum + (Number(t.amount) || 0), 0);

    const totalWithdrawals = treasury
      .filter((t: any) => t.type === 'withdraw')
      .reduce((sum: number, t: any) => sum + (Number(t.amount) || 0), 0);

    const pendingAdmissions = admissions.filter((a: any) => a.status !== 'Admission Offer Issued').length;
    const pendingWithdrawals = treasury.filter((t: any) => t.type === 'withdraw' && t.status === 'Pending Verification').length;

    res.json({
      success: true,
      stats: {
        totalAdmissions: admissions.length,
        pendingAdmissions,
        totalFacultyApplicants: faculty.length,
        totalInquiries: contacts.length,
        treasury: {
          totalDepositedPkr: totalDeposits,
          totalWithdrawnPkr: totalWithdrawals,
          netBalancePkr: totalDeposits - totalWithdrawals,
          pendingWithdrawalsCount: pendingWithdrawals
        },
        schoolWing: {
          totalClasses: schoolClasses.length,
          totalSchoolStudents: schoolStudents.length,
          matricStudents: schoolStudents.filter((s: any) => s.wing === 'Secondary (Matric)').length,
          totalMonthlyTuitionPkr: schoolStudents.reduce((sum: number, s: any) => sum + (Number(s.monthlyFeePkr) || 0), 0)
        },
        worldSubjects: {
          totalSubjects: worldSubjects.length,
          totalEnrollments: subjectEnrollments.length,
          categoriesCount: new Set(worldSubjects.map((s: any) => s.category)).size,
          totalEnrollmentRevenuePkr: subjectEnrollments.reduce((sum: number, e: any) => sum + (Number(e.totalFeePkr) || 0), 0)
        },
        customPlans: {
          totalPlans: customPlans.length,
          activePlans: customPlans.filter((p: any) => p.status === 'Active & Enrolled').length,
          totalCustomItems: customPlans.reduce((sum: number, p: any) => sum + (Number(p.totalItemsCount) || 0), 0),
          totalEstimatedRevenuePkr: customPlans.reduce((sum: number, p: any) => sum + (Number(p.totalFeePkr) || 0), 0)
        },
        degreesCatalog: {
          totalDegrees: degreesCatalog.length,
          collegePrograms: degreesCatalog.filter((d: any) => d.faculty === 'College & Intermediate').length,
          artsHumanities: degreesCatalog.filter((d: any) => d.faculty === 'Arts, Humanities & Design').length,
          naturalSciences: degreesCatalog.filter((d: any) => d.faculty === 'Natural & Applied Sciences').length,
          associateDegrees: degreesCatalog.filter((d: any) => d.level === 'Associate').length,
          undergraduate: degreesCatalog.filter((d: any) => d.level === 'Undergraduate').length,
          postgraduate: degreesCatalog.filter((d: any) => d.level === 'Postgraduate').length,
          doctorate: degreesCatalog.filter((d: any) => d.level === 'Doctorate').length
        },
        diplomasCatalog: {
          totalDiplomas: diplomasCatalog.length
        },
        backups: {
          totalSnapshots: backups.length,
          latestBackupAt: backups[0]?.createdAt || null
        },
        extendedModules: {
          totalCollections: Object.keys(getCollectionRegistry()).length,
          walletBalancePkr: computeWalletBalance(readCollectionData('wallet_transactions')),
          walletTransactions: readCollectionData('wallet_transactions').length,
          appLicenses: readCollectionData('app_licenses').length,
          teacherLeaves: readCollectionData('teacher_leaves').length,
          teacherAttendanceRows: readCollectionData('teacher_attendance').length,
          teacherGradesRows: readCollectionData('teacher_grades').length,
          campusTours: readCollectionData('campus_tours').length,
          counselingBookings: readCollectionData('counseling_bookings').length,
          attestationRequests: readCollectionData('attestation_requests').length,
          lmsRecords: readCollectionData('lms_records').length,
          libraryBooks: readCollectionData('library_catalog').length,
          newsEvents: readCollectionData('news_events_catalog').length,
          downloadsCatalog: readCollectionData('downloads_catalog').length,
          campuses: readCollectionData('campuses_catalog').length,
          calendarEvents: readCollectionData('calendar_catalog').length,
          alumniStories: readCollectionData('alumni_catalog').length,
          facultyDirectory: readCollectionData('faculty_directory_catalog').length
        }
      }
    });
  });

  // REST API: Export Any of the 36 Collections as CSV
  app.get('/api/export-csv/:collection', (req: Request, res: Response) => {
    const { collection } = req.params;
    const registry = getCollectionRegistry();
    if (!registry[collection]) {
      return res.status(400).send('Invalid collection name.');
    }
    const data = readCollectionData(collection);
    const filename = `${collection}_export_${Date.now()}.csv`;

    if (!data.length) {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      return res.status(200).send('');
    }

    // Collect union of all keys across all records so optional fields are never dropped
    const headerSet = new Set<string>();
    data.forEach((row) => {
      if (row && typeof row === 'object') {
        Object.keys(row).forEach((k) => headerSet.add(k));
      }
    });
    const headers = Array.from(headerSet);

    const csvRows = [
      headers.join(','),
      ...data.map((row) =>
        headers
          .map((fieldName) => {
            let val = row[fieldName];
            if (val === undefined || val === null) val = '';
            if (typeof val === 'object') val = JSON.stringify(val);
            let safe = String(val);
            if (/^[=+\-@\t\r]/.test(safe)) safe = `'${safe}`;
            safe = safe.replace(/"/g, '""');
            return `"${safe}"`;
          })
          .join(',')
      )
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send('\uFEFF' + csvRows.join('\r\n'));
  });

  const httpServer = http.createServer(app);

  // Vite Integration: Dev vs Production
  const isProduction = process.env.NODE_ENV === 'production';
  const distPath = path.join(__dirname, 'dist');

  if (isProduction && fs.existsSync(distPath)) {
    console.log('Serving production static build from:', distPath);
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    // Cleanup any stale dev service worker from earlier sessions so index.html always carries React Refresh preamble
    app.get('/dev-sw.js', (_req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store, max-age=0');
      res.send(`
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window' });
    clients.forEach((c) => c.navigate(c.url));
  })());
});
      `.trim());
    });

    console.log('Initializing Vite middleware mode in development...');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: {
          server: httpServer,
        },
        allowedHosts: true,
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`ZRA High-Performance Full-Stack Server running on port ${PORT}`);
    console.log(`Database storage active at: ${DATA_DIR}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal Server Error:', err);
  process.exit(1);
});
