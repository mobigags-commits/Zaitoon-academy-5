export type PageId =
  | 'home'
  | 'degrees'
  | 'diplomas'
  | 'admissions'
  | 'lms-portal'
  | 'fee-scholarship'
  | 'faculty'
  | 'calendar'
  | 'verification'
  | 'library'
  | 'placement'
  | 'campus-tour'
  | 'accreditations'
  | 'student-life'
  | 'distance-learning'
  | 'career-counselor'
  | 'downloads'
  | 'news-events'
  | 'alumni'
  | 'about'
  | 'research'
  | 'hostel-life'
  | 'contact'
  | 'privacy-policy'
  | 'terms'
  | 'google-ecosystem'
  | 'payment-portal'
  | 'teacher-portal'
  | 'admin-portal'
  | 'school-wing'
  | 'subjects'
  | 'not-found';

export interface AdminSession {
  isAuthenticated: boolean;
  role: 'Super Admin' | 'Registrar General' | 'Finance Bursar' | 'System Auditor';
  adminName: string;
  loginTime: string;
  token?: string;
}

export interface SystemAuditLog {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  module: 'Admissions' | 'Treasury' | 'Faculty' | 'SchoolWing' | 'Subjects' | 'CustomPlans' | 'Security' | 'SEO';
  status: 'Success' | 'Pending' | 'Warning';
  details: string;
}

export interface PageInfo {
  id: PageId;
  pageNumber: number;
  title: string;
  urduTitle: string;
  subtitle: string;
  category: 'Core' | 'Academics' | 'Admissions & Fees' | 'Student Services' | 'Institution';
  icon: string;
}

export type DegreeLevel =
  | 'Intermediate / College'
  | 'Associate'
  | 'Undergraduate'
  | 'Postgraduate'
  | 'Doctorate'
  | 'Executive'
  | string;

export interface DegreeProgram {
  id: string;
  title: string;
  code: string;
  level: DegreeLevel;
  faculty: string;
  duration: string;
  credits: number;
  eligibility: string;
  careerProspects: string[];
  description: string;
  semesterFee: string;
  mode: string;
  onlineAvailable: boolean;
  onlineClassSchedule: string;
  classDeliveryModes: string[];
  alphabetLetter: string;
  highlights: string[];
}

export type DiplomaCategory =
  | 'Information Technology & AI'
  | 'Business & Finance'
  | 'Healthcare & Paramedical'
  | 'Engineering & Industrial'
  | 'Creative Arts & Media'
  | 'Languages & Linguistics'
  | 'Vocational & Management'
  | string;

export interface DiplomaProgram {
  id: string;
  title: string;
  code: string;
  duration: string;
  category: DiplomaCategory;
  level: string;
  totalFee: string;
  eligibility: string;
  skillsGained: string[];
  description: string;
  alphabetLetter: string;
  careerRoles: string[];
  certificationBody: string;
  onlineAvailable: boolean;
  onlineClassSchedule: string;
  classDeliveryModes: string[];
}

export interface FacultyMember {
  id: string;
  name: string;
  designation: string;
  department: string;
  qualification: string;
  specialization: string;
  experience: string;
  email: string;
  publicationsCount: number;
  image: string;
}

export interface VerificationRecord {
  verificationId: string;
  studentName: string;
  fatherName: string;
  rollNumber: string;
  programName: string;
  programType: 'Degree' | 'Diploma';
  session: string;
  cgpaOrGrade: string;
  issueDate: string;
  status: 'Verified & Genuine' | 'Under Review' | 'Not Found';
  campus: string;
  transcriptSerial: string;
}

export interface NewsEventItem {
  id: string;
  title: string;
  urduTitle?: string;
  date: string;
  category: 'News' | 'Event' | 'Notice' | 'Convocation' | 'Workshop';
  summary: string;
  image: string;
  featured?: boolean;
}

export interface LibraryBook {
  id: string;
  title: string;
  author: string;
  subject: string;
  isbn: string;
  type: 'E-Book' | 'Research Paper' | 'Lecture Notes' | 'Past Paper';
  downloads: number;
  pages: number;
  format: string;
}

export interface AlumniRecord {
  id: string;
  name: string;
  degree: string;
  batch: string;
  currentRole: string;
  company: string;
  country: string;
  testimonial: string;
  image: string;
}

export interface AdmissionApplication {
  applicationId: string;
  applicantName: string;
  fatherName: string;
  cnicOrBForm: string;
  email: string;
  phone: string;
  selectedProgram: string;
  programType: 'Degree' | 'Diploma' | 'School (PG-10th)' | 'Custom Subjects' | 'Custom Academic Plan';
  customDegrees?: string[];
  customDiplomas?: string[];
  customCourses?: string[];
  customSubjects?: string[];
  customPlanId?: string;
  deliveryMode: '100% Online Live Classes (Global/Remote)' | 'On-Campus Physical' | 'Hybrid Blended';
  onlineTimezonePreference?: string;
  campusPreference: string;
  previousEducation: string;
  percentageMarks: number;
  address: string;
  submissionDate: string;
  status: 'Application Submitted' | 'Document Verification Pending' | 'Test Scheduled' | 'Admission Offer Issued';
  challanNumber: string;
  estimatedFee: string;
}

export interface TeacherApplication {
  applicationId: string;
  fullName: string;
  fatherHusbandName: string;
  cnicOrPassport: string;
  dob: string;
  gender: string;
  bloodGroup: string;
  mobileWhatsapp: string;
  alternatePhone: string;
  email: string;
  address: string;
  city: string;
  domicile: string;
  highestDegree: string;
  terminalDegreeTitle: string;
  awardingInstitute: string;
  passingYear: string;
  cgpaOrDivision: string;
  thesisTitle: string;
  hecAttested: boolean;
  totalExperienceYears: number;
  currentOrganization: string;
  currentDesignation: string;
  lastDrawnSalary: string;
  expectedSalary: string;
  departmentApplying: string;
  preferredCourses: string[];
  preferredMode: 'Physical On-Campus' | 'Online Distance Learning' | 'Hybrid Blended';
  teachingShift: 'Morning' | 'Evening' | 'Weekend Executive';
  publicationsCount: number;
  googleScholarUrl?: string;
  orcidId?: string;
  resumeFileName?: string;
  submissionDate: string;
  status: 'Received & In Review' | 'Shortlisted for Interview' | 'Demo Lecture Scheduled' | 'Appointment Offer Issued';
}

export interface StudentGradeRecord {
  id: string;
  rollNumber: string;
  studentName: string;
  quizMarks: number;
  assignmentMarks: number;
  midtermMarks: number;
  finalMarks: number;
  totalMarks: number;
  grade: string;
  gpa: number;
  remarks: string;
}

export interface AttendanceRecord {
  rollNumber: string;
  studentName: string;
  status: 'Present' | 'Absent' | 'Late' | 'Excused';
  remarks?: string;
}

export type SchoolWingCategory =
  | 'Early Years'
  | 'Primary'
  | 'Middle'
  | 'Secondary (Matric)';

export interface SchoolSubjectItem {
  name: string;
  code: string;
  weeklyPeriods: number;
  focus: string;
}

export interface SchoolClassInfo {
  id: string;
  classOrder: number;
  code: string;
  title: string;
  urduTitle: string;
  wing: SchoolWingCategory;
  ageRange: string;
  sectionCapacity: number;
  enrolledCount: number;
  monthlyFeePkr: number;
  admissionFeePkr: number;
  annualExamLabFeePkr: number;
  classTeacher: string;
  timings: string;
  medium: string;
  streams: string[];
  onlineLiveAvailable: boolean;
  examPattern: string;
  description: string;
  highlights: string[];
  subjects: SchoolSubjectItem[];
}

export interface SchoolStudentRecord {
  studentId: string;
  rollNumber: string;
  studentName: string;
  fatherName: string;
  bFormNumber: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female';
  guardianPhone: string;
  guardianEmail?: string;
  classId: string;
  className: string;
  wing: SchoolWingCategory;
  streamGroup: string;
  section: string;
  campus: string;
  deliveryMode: 'On-Campus Physical' | '100% Online Live Schooling' | 'Hybrid Blended';
  previousClassOrSchool: string;
  address: string;
  monthlyFeePkr: number;
  feeStatus: 'Paid' | 'Pending Challan' | 'Scholarship Exempt';
  challanNumber: string;
  admissionStatus: 'Enrolled & Active' | 'Pending Verification' | 'Admission Offer Issued';
  attendancePercent: number;
  latestExamPercent: number;
  latestGrade: string;
  admissionDate: string;
  remarks?: string;
}

export type SubjectCategory =
  | 'Sciences & Mathematics'
  | 'Computing & AI'
  | 'Medical & Health Sciences'
  | 'Engineering & Technology'
  | 'Business, Economics & Law'
  | 'Languages & Linguistics'
  | 'Humanities, Social & Islamic Studies';

export interface WorldSubject {
  id: string;
  code: string;
  title: string;
  urduTitle: string;
  category: SubjectCategory;
  level: 'School / O-Level' | 'College / A-Level' | 'Undergraduate' | 'Postgraduate' | 'All Levels';
  creditHours: number;
  durationWeeks: number;
  feePkr: number;
  instructor: string;
  schedule: string;
  deliveryModes: string[];
  prerequisites: string;
  description: string;
  topics: string[];
  enrolledCount: number;
  status: 'Active' | 'Upcoming';
  alphabetLetter: string;
}

export interface SubjectEnrollmentRecord {
  enrollmentId: string;
  rollNumber: string;
  studentName: string;
  fatherName: string;
  phone: string;
  email: string;
  subjectIds: string[];
  subjectTitles: string[];
  customSubjects?: string[];
  preferredTiming?: string;
  studyGoal?: string;
  totalFeePkr: number;
  deliveryMode: '100% Online Live Classes' | 'On-Campus Physical' | 'Hybrid Blended';
  campus: string;
  challanNumber: string;
  feeStatus: 'Paid' | 'Pending Challan';
  status: 'Active & Enrolled' | 'Pending Verification';
  enrolledDate: string;
}

export interface CustomStudyPlanRecord {
  planId: string;
  rollNumber: string;
  studentName: string;
  fatherName: string;
  phone: string;
  email: string;
  degreeIds: string[];
  customDegrees: string[];
  diplomaIds: string[];
  customDiplomas: string[];
  courseIds: string[];
  customCourses: string[];
  subjectIds: string[];
  customSubjects: string[];
  degreeTitles: string[];
  diplomaTitles: string[];
  courseTitles: string[];
  subjectTitles: string[];
  totalItemsCount: number;
  totalFeePkr: number;
  preferredTiming: string;
  studyGoal: string;
  deliveryMode: '100% Online Live Classes' | 'On-Campus Physical' | 'Hybrid Blended';
  campus: string;
  challanNumber: string;
  feeStatus: 'Paid' | 'Pending Challan';
  status: 'Active & Enrolled' | 'Pending Verification';
  createdDate: string;
  updatedDate: string;
}

