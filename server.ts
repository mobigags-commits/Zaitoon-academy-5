import express, { Request, Response } from 'express';
import http from 'http';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { SCHOOL_CLASSES_SEED } from './src/data/schoolClassesData';
import { WORLD_SUBJECTS_SEED } from './src/data/worldSubjectsData';
import { ALL_DEGREES } from './src/data/degreesData';
import { ALL_DIPLOMAS } from './src/data/diplomasData';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = parseInt(process.env.PORT || '3000', 10);
const DATA_DIR = path.join(__dirname, 'data', 'db');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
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

  const matchedDegrees = ALL_DEGREES.filter((d) => degreeIds.includes(d.id));
  const matchedDiplomas = ALL_DIPLOMAS.filter((d) => diplomaIds.includes(d.id));
  const matchedCourses = ALL_DIPLOMAS.filter((c) => courseIds.includes(c.id));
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

async function startServer() {
  const app = express();

  // Middleware
  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ extended: true, limit: '20mb' }));

  // Security Headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
  });

  // REST API: Health Check
  app.get('/api/health', (req: Request, res: Response) => {
    const admissions = loadCollection('admissions.json', INITIAL_ADMISSIONS);
    const treasury = loadCollection('treasury.json', INITIAL_TREASURY);
    const contacts = loadCollection('contacts.json', INITIAL_CONTACTS);
    const faculty = loadCollection('faculty.json', INITIAL_FACULTY);
    const schoolClasses = loadCollection('school_classes.json', SCHOOL_CLASSES_SEED);
    const schoolStudents = loadCollection('school_students.json', INITIAL_SCHOOL_STUDENTS);
    const worldSubjects = loadCollection('world_subjects.json', WORLD_SUBJECTS_SEED);
    const subjectEnrollments = loadCollection('subject_enrollments.json', INITIAL_SUBJECT_ENROLLMENTS);
    const customPlans = loadCollection('custom_plans.json', INITIAL_CUSTOM_PLANS);

    res.json({
      status: 'online',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      database: {
        engine: 'Permanent File-Backed JSON DB (Atomic Persistence)',
        location: DATA_DIR,
        records: {
          admissions: admissions.length,
          treasury: treasury.length,
          contacts: contacts.length,
          faculty: faculty.length,
          schoolClasses: schoolClasses.length,
          schoolStudents: schoolStudents.length,
          worldSubjects: worldSubjects.length,
          subjectEnrollments: subjectEnrollments.length,
          customPlans: customPlans.length
        }
      }
    });
  });

  // REST API: Admin Authentication
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { pin } = req.body;
    if (pin === 'zra-admin-2026' || pin === 'admin' || pin === '03447956085') {
      const session = {
        isAuthenticated: true,
        role: 'Super Admin',
        adminName: 'Chief Chancellor & Administrator',
        loginTime: new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' }),
        token: `zra-auth-token-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
      };

      // Log to audit log
      const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
      logs.unshift({
        id: `LOG-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        action: 'Executive Admin Login',
        actor: 'Super Admin',
        module: 'Security',
        status: 'Success',
        details: `Successful authenticated login session generated.`
      });
      saveCollection('audit_logs.json', logs);

      res.json({ success: true, session });
    } else {
      res.status(401).json({ success: false, message: 'Invalid Admin Security PIN. Access Denied.' });
    }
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

  // REST API: System Audit Logs
  app.get('/api/audit-logs', (req: Request, res: Response) => {
    const logs = loadCollection('audit_logs.json', INITIAL_AUDIT_LOGS);
    res.json({ success: true, data: logs });
  });

  // REST API: Comprehensive Executive Stats
  app.get('/api/stats', (req: Request, res: Response) => {
    const admissions = loadCollection('admissions.json', INITIAL_ADMISSIONS);
    const treasury = loadCollection('treasury.json', INITIAL_TREASURY);
    const contacts = loadCollection('contacts.json', INITIAL_CONTACTS);
    const faculty = loadCollection('faculty.json', INITIAL_FACULTY);
    const schoolClasses = loadCollection('school_classes.json', SCHOOL_CLASSES_SEED);
    const schoolStudents = loadCollection('school_students.json', INITIAL_SCHOOL_STUDENTS);
    const worldSubjects = loadCollection('world_subjects.json', WORLD_SUBJECTS_SEED);
    const subjectEnrollments = loadCollection('subject_enrollments.json', INITIAL_SUBJECT_ENROLLMENTS);
    const customPlans = loadCollection('custom_plans.json', INITIAL_CUSTOM_PLANS);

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
        }
      }
    });
  });

  // REST API: Export Collection as CSV
  app.get('/api/export-csv/:collection', (req: Request, res: Response) => {
    const { collection } = req.params;
    let data: any[] = [];
    const filename = `${collection}_export_${Date.now()}.csv`;

    switch (collection) {
      case 'admissions':
        data = loadCollection('admissions.json', INITIAL_ADMISSIONS);
        break;
      case 'treasury':
        data = loadCollection('treasury.json', INITIAL_TREASURY);
        break;
      case 'contacts':
        data = loadCollection('contacts.json', INITIAL_CONTACTS);
        break;
      case 'faculty':
        data = loadCollection('faculty.json', INITIAL_FACULTY);
        break;
      case 'verifications':
        data = loadCollection('verifications.json', INITIAL_VERIFICATIONS);
        break;
      case 'school_students':
        data = loadCollection('school_students.json', INITIAL_SCHOOL_STUDENTS);
        break;
      case 'school_classes':
        data = loadCollection('school_classes.json', SCHOOL_CLASSES_SEED);
        break;
      case 'world_subjects':
        data = loadCollection('world_subjects.json', WORLD_SUBJECTS_SEED);
        break;
      case 'subject_enrollments':
        data = loadCollection('subject_enrollments.json', INITIAL_SUBJECT_ENROLLMENTS);
        break;
      case 'custom_plans':
        data = loadCollection('custom_plans.json', INITIAL_CUSTOM_PLANS);
        break;
      default:
        return res.status(400).send('Invalid collection name.');
    }

    if (!data.length) {
      return res.status(200).send('No records found.');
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
            val = String(val).replace(/"/g, '""');
            return `"${val}"`;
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
