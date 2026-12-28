import { AdmissionApplication, TeacherApplication, VerificationRecord, SchoolClassInfo, SchoolStudentRecord, WorldSubject, SubjectEnrollmentRecord, CustomStudyPlanRecord, DegreeProgram, DiplomaProgram } from '../types';

export interface BackupRecord {
  filename: string;
  sizeBytes: number;
  createdAt: string;
  reason: string;
  backupType?: 'full-master' | 'selective' | string;
  schemaVersion?: string;
  sha256: string;
  totalCollections: number;
  totalRecords: number;
  hasBrowserState?: boolean;
  browserStateKeyCount?: number;
  counts: Record<string, number>;
}

export interface BackupConfig {
  autoBackupEnabled: boolean;
  intervalHours: number;
  maxRetentionCount: number;
  includeBrowserState: boolean;
  lastAutoBackupAt: string | null;
}

export interface BackupCollectionMeta {
  key: string;
  label: string;
  count: number;
}

export interface BackupVerifyResult {
  valid: boolean;
  hasChecksum: boolean;
  expectedSha256: string;
  computedSha256: string;
  masterValid: boolean;
  allCollectionsValid: boolean;
  collectionsChecked: number;
  collectionResults: Record<string, { valid: boolean; records: number; expected?: string; computed: string }>;
}

export interface BackupInspectReport {
  filename: string;
  schemaVersion: string;
  backupType: string;
  reason: string;
  createdAt: string;
  totalCollections: number;
  totalRecords: number;
  hasBrowserState: boolean;
  browserStateKeys: string[];
  integrity: BackupVerifyResult;
  collections: Array<{ key: string; label: string; records: number; checksumValid: boolean }>;
}

export interface SecurityStatusReport {
  success: boolean;
  timestamp: string;
  https: {
    detectedProtocol: string;
    isHttpsActive: boolean;
    forceRedirectInProduction: boolean;
    hstsHeader: string;
    trustProxyEnabled: boolean;
  };
  headers: {
    strictTransportSecurity: boolean;
    xContentTypeOptions: string;
    referrerPolicy: string;
    permissionsPolicy: string;
    dnsPrefetchControl: string;
  };
  backups: {
    enabled: boolean;
    totalSnapshots: number;
    latestSnapshot: string | null;
    latestCreatedAt: string | null;
    integrityHash: string;
  };
  api: {
    totalEndpoints: number;
    status: string;
  };
}

export interface TreasuryItem {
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
  purpose?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'New' | 'Replied';
  createdAt: string;
  notes?: string;
}

export interface DashboardStats {
  totalAdmissions: number;
  pendingAdmissions: number;
  totalFacultyApplicants: number;
  totalInquiries: number;
  treasury: {
    totalDepositedPkr: number;
    totalWithdrawnPkr: number;
    netBalancePkr: number;
    pendingWithdrawalsCount: number;
  };
  schoolWing?: {
    totalClasses: number;
    totalSchoolStudents: number;
    matricStudents: number;
    totalMonthlyTuitionPkr: number;
  };
  worldSubjects?: {
    totalSubjects: number;
    totalEnrollments: number;
    categoriesCount: number;
    totalEnrollmentRevenuePkr: number;
  };
  customPlans?: {
    totalPlans: number;
    activePlans: number;
    totalCustomItems: number;
    totalEstimatedRevenuePkr: number;
  };
  degreesCatalog?: {
    totalDegrees: number;
    collegePrograms: number;
    artsHumanities: number;
    naturalSciences: number;
    associateDegrees: number;
    undergraduate: number;
    postgraduate: number;
    doctorate: number;
  };
  diplomasCatalog?: {
    totalDiplomas: number;
  };
  backups?: {
    totalSnapshots: number;
    latestBackupAt: string | null;
  };
}

class ApiClient {
  private baseUrl = '';

  // Generic Request Helper
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    try {
      const res = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(options?.headers || {})
        }
      });

      if (!res.ok) {
        const errorBody = await res.json().catch(() => ({}));
        throw new Error(errorBody.message || `HTTP ${res.status}: ${res.statusText}`);
      }

      return await res.json();
    } catch (err: any) {
      console.warn(`[ApiClient] Call to ${endpoint} failed, falling back to local storage if available:`, err.message);
      throw err;
    }
  }

  // Health
  async getHealth() {
    return this.request<{ status: string; uptimeSeconds: number; database: any }>('/api/health');
  }

  // Admin Auth
  async loginAdmin(pin: string) {
    return this.request<{ success: boolean; session: any }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ pin })
    });
  }

  // Admissions
  async getAdmissions(): Promise<AdmissionApplication[]> {
    try {
      const res = await this.request<{ success: boolean; data: AdmissionApplication[] }>('/api/admissions');
      if (res.data) {
        localStorage.setItem('zra_admission_applications', JSON.stringify(res.data));
        return res.data;
      }
    } catch {
      // Local fallback
      const saved = localStorage.getItem('zra_admission_applications');
      if (saved) return JSON.parse(saved);
    }
    return [];
  }

  async createAdmission(data: Partial<AdmissionApplication>): Promise<AdmissionApplication> {
    try {
      const res = await this.request<{ success: boolean; data: AdmissionApplication }>('/api/admissions', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      // Update local storage cache
      const current = await this.getAdmissions();
      const updated = [res.data, ...current.filter((x) => x.applicationId !== res.data.applicationId)];
      localStorage.setItem('zra_admission_applications', JSON.stringify(updated));
      return res.data;
    } catch (err) {
      // Offline fallback
      const fallbackId = `ZR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const fallbackRecord: AdmissionApplication = {
        applicationId: data.applicationId || fallbackId,
        applicantName: data.applicantName || 'Applicant',
        fatherName: data.fatherName || '',
        cnicOrBForm: data.cnicOrBForm || '',
        email: data.email || '',
        phone: data.phone || '',
        selectedProgram: data.selectedProgram || '',
        programType: data.programType || 'Degree',
        deliveryMode: data.deliveryMode || 'On-Campus Physical',
        campusPreference: data.campusPreference || 'Islamabad Central Flagship Campus',
        previousEducation: data.previousEducation || '',
        percentageMarks: data.percentageMarks || 75,
        address: data.address || '',
        submissionDate: new Date().toLocaleString(),
        status: 'Application Submitted',
        challanNumber: data.challanNumber || `CH-ZRA-${Math.floor(100000 + Math.random() * 900000)}`,
        estimatedFee: data.estimatedFee || 'Rs. 90,000'
      };
      const saved = localStorage.getItem('zra_admission_applications');
      const list = saved ? JSON.parse(saved) : [];
      list.unshift(fallbackRecord);
      localStorage.setItem('zra_admission_applications', JSON.stringify(list));
      return fallbackRecord;
    }
  }

  async updateAdmission(id: string, updates: Partial<AdmissionApplication>): Promise<AdmissionApplication> {
    const res = await this.request<{ success: boolean; data: AdmissionApplication }>(`/api/admissions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return res.data;
  }

  async deleteAdmission(id: string): Promise<boolean> {
    await this.request<{ success: boolean }>(`/api/admissions/${id}`, {
      method: 'DELETE'
    });
    return true;
  }

  // Treasury (Deposits / Withdrawals)
  async getTreasury(): Promise<TreasuryItem[]> {
    try {
      const res = await this.request<{ success: boolean; data: TreasuryItem[] }>('/api/treasury');
      if (res.data) {
        localStorage.setItem('zra_treasury_ledger', JSON.stringify(res.data));
        return res.data;
      }
    } catch {
      const saved = localStorage.getItem('zra_treasury_ledger');
      if (saved) return JSON.parse(saved);
    }
    return [];
  }

  async createTransaction(data: Partial<TreasuryItem>): Promise<TreasuryItem> {
    try {
      const res = await this.request<{ success: boolean; data: TreasuryItem }>('/api/treasury', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      const current = await this.getTreasury();
      const updated = [res.data, ...current.filter((x) => x.id !== res.data.id)];
      localStorage.setItem('zra_treasury_ledger', JSON.stringify(updated));
      return res.data;
    } catch {
      const fallbackId = `TXN-${Math.floor(10000 + Math.random() * 90000)}`;
      const fallbackRecord: TreasuryItem = {
        id: fallbackId,
        type: data.type || 'deposit',
        amount: data.amount || 0,
        gateway: data.gateway || 'JazzCash Direct (0344-7956085)',
        accountTitle: data.accountTitle || 'Direct Client',
        accountNumber: data.accountNumber || '0344-7956085',
        referenceNumber: data.referenceNumber || `REF-${Math.floor(100000 + Math.random() * 900000)}`,
        studentName: data.studentName || '',
        studentRoll: data.studentRoll || '',
        date: new Date().toLocaleString(),
        status: data.type === 'deposit' ? 'Completed' : 'Pending Verification',
        notes: data.notes || '',
        purpose: data.purpose || ''
      };
      const saved = localStorage.getItem('zra_treasury_ledger');
      const list = saved ? JSON.parse(saved) : [];
      list.unshift(fallbackRecord);
      localStorage.setItem('zra_treasury_ledger', JSON.stringify(list));
      return fallbackRecord;
    }
  }

  async updateTransaction(id: string, updates: Partial<TreasuryItem>): Promise<TreasuryItem> {
    const res = await this.request<{ success: boolean; data: TreasuryItem }>(`/api/treasury/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return res.data;
  }

  async deleteTransaction(id: string): Promise<boolean> {
    await this.request<{ success: boolean }>(`/api/treasury/${id}`, {
      method: 'DELETE'
    });
    return true;
  }

  // Contacts
  async getContacts(): Promise<ContactMessage[]> {
    try {
      const res = await this.request<{ success: boolean; data: ContactMessage[] }>('/api/contacts');
      return res.data;
    } catch {
      return [];
    }
  }

  async createContact(data: { name: string; email: string; phone: string; subject: string; message: string }) {
    return this.request<{ success: boolean; data: ContactMessage }>('/api/contacts', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async updateContactStatus(id: string, status: 'New' | 'Replied', notes?: string) {
    return this.request<{ success: boolean; data: ContactMessage }>(`/api/contacts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, notes })
    });
  }

  async deleteContact(id: string) {
    return this.request<{ success: boolean }>(`/api/contacts/${id}`, {
      method: 'DELETE'
    });
  }

  // Faculty Onboarding
  async getFaculty(): Promise<TeacherApplication[]> {
    try {
      const res = await this.request<{ success: boolean; data: TeacherApplication[] }>('/api/faculty');
      if (res.data) {
        localStorage.setItem('zra_faculty_applications', JSON.stringify(res.data));
        return res.data;
      }
    } catch {
      const saved = localStorage.getItem('zra_faculty_applications');
      if (saved) return JSON.parse(saved);
    }
    return [];
  }

  async createFaculty(data: Partial<TeacherApplication>): Promise<TeacherApplication> {
    try {
      const res = await this.request<{ success: boolean; data: TeacherApplication }>('/api/faculty', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      return res.data;
    } catch {
      const fallbackId = `FAC-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
      const fallbackRecord: any = {
        ...data,
        applicationId: fallbackId,
        submissionDate: new Date().toLocaleString(),
        status: 'Received & In Review'
      };
      const saved = localStorage.getItem('zra_faculty_applications');
      const list = saved ? JSON.parse(saved) : [];
      list.unshift(fallbackRecord);
      localStorage.setItem('zra_faculty_applications', JSON.stringify(list));
      return fallbackRecord;
    }
  }

  async updateFaculty(id: string, updates: Partial<TeacherApplication>): Promise<TeacherApplication> {
    const res = await this.request<{ success: boolean; data: TeacherApplication }>(`/api/faculty/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return res.data;
  }

  async deleteFaculty(id: string): Promise<boolean> {
    await this.request<{ success: boolean }>(`/api/faculty/${id}`, {
      method: 'DELETE'
    });
    return true;
  }

  // Verifications
  async getVerifications(): Promise<VerificationRecord[]> {
    try {
      const res = await this.request<{ success: boolean; data: VerificationRecord[] }>('/api/verifications');
      return res.data;
    } catch {
      return [];
    }
  }

  async createVerification(data: Partial<VerificationRecord>) {
    return this.request<{ success: boolean; data: VerificationRecord }>('/api/verifications', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // Dashboard Stats
  async getStats(): Promise<DashboardStats> {
    const res = await this.request<{ success: boolean; stats: DashboardStats }>('/api/stats');
    return res.stats;
  }

  // Audit Logs
  async getAuditLogs() {
    try {
      const res = await this.request<{ success: boolean; data: any[] }>('/api/audit-logs');
      return res.data || [];
    } catch {
      return [];
    }
  }

  // School Wing (Playgroup to 10th Class / Matric)
  async getSchoolClasses(wing?: string): Promise<SchoolClassInfo[]> {
    const query = wing && wing !== 'All' ? `?wing=${encodeURIComponent(wing)}` : '';
    const res = await this.request<{ success: boolean; data: SchoolClassInfo[] }>(`/api/school-classes${query}`);
    return res.data || [];
  }

  async updateSchoolClass(id: string, updates: Partial<SchoolClassInfo>): Promise<SchoolClassInfo> {
    const res = await this.request<{ success: boolean; data: SchoolClassInfo }>(`/api/school-classes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return res.data;
  }

  async getSchoolStudents(params?: { classId?: string; wing?: string; q?: string }): Promise<SchoolStudentRecord[]> {
    const search = new URLSearchParams();
    if (params?.classId && params.classId !== 'All') search.set('classId', params.classId);
    if (params?.wing && params.wing !== 'All') search.set('wing', params.wing);
    if (params?.q) search.set('q', params.q);
    const qs = search.toString() ? `?${search.toString()}` : '';
    const res = await this.request<{ success: boolean; data: SchoolStudentRecord[] }>(`/api/school-students${qs}`);
    return res.data || [];
  }

  async createSchoolStudent(data: Partial<SchoolStudentRecord>): Promise<SchoolStudentRecord> {
    const res = await this.request<{ success: boolean; data: SchoolStudentRecord }>('/api/school-students', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return res.data;
  }

  async updateSchoolStudent(id: string, updates: Partial<SchoolStudentRecord>): Promise<SchoolStudentRecord> {
    const res = await this.request<{ success: boolean; data: SchoolStudentRecord }>(`/api/school-students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return res.data;
  }

  async deleteSchoolStudent(id: string): Promise<boolean> {
    await this.request<{ success: boolean }>(`/api/school-students/${id}`, {
      method: 'DELETE'
    });
    return true;
  }

  // All The World's Individual Subjects & Enrollments
  async getSubjects(params?: { category?: string; level?: string; letter?: string; q?: string }): Promise<WorldSubject[]> {
    const search = new URLSearchParams();
    if (params?.category && params.category !== 'All') search.set('category', params.category);
    if (params?.level && params.level !== 'All') search.set('level', params.level);
    if (params?.letter && params.letter !== 'All') search.set('letter', params.letter);
    if (params?.q) search.set('q', params.q);
    const qs = search.toString() ? `?${search.toString()}` : '';
    const res = await this.request<{ success: boolean; data: WorldSubject[] }>(`/api/subjects${qs}`);
    return res.data || [];
  }

  async createSubject(data: Partial<WorldSubject>): Promise<WorldSubject> {
    const res = await this.request<{ success: boolean; data: WorldSubject }>('/api/subjects', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return res.data;
  }

  async updateSubject(id: string, updates: Partial<WorldSubject>): Promise<WorldSubject> {
    const res = await this.request<{ success: boolean; data: WorldSubject }>(`/api/subjects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return res.data;
  }

  async deleteSubject(id: string): Promise<boolean> {
    await this.request<{ success: boolean }>(`/api/subjects/${id}`, {
      method: 'DELETE'
    });
    return true;
  }

  async getSubjectEnrollments(params?: { subjectId?: string; q?: string }): Promise<SubjectEnrollmentRecord[]> {
    const search = new URLSearchParams();
    if (params?.subjectId && params.subjectId !== 'All') search.set('subjectId', params.subjectId);
    if (params?.q) search.set('q', params.q);
    const qs = search.toString() ? `?${search.toString()}` : '';
    const res = await this.request<{ success: boolean; data: SubjectEnrollmentRecord[] }>(`/api/subject-enrollments${qs}`);
    return res.data || [];
  }

  async createSubjectEnrollment(data: Partial<SubjectEnrollmentRecord>): Promise<SubjectEnrollmentRecord> {
    const res = await this.request<{ success: boolean; data: SubjectEnrollmentRecord }>('/api/subject-enrollments', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return res.data;
  }

  async updateSubjectEnrollment(id: string, updates: Partial<SubjectEnrollmentRecord>): Promise<SubjectEnrollmentRecord> {
    const res = await this.request<{ success: boolean; data: SubjectEnrollmentRecord }>(`/api/subject-enrollments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return res.data;
  }

  async deleteSubjectEnrollment(id: string): Promise<boolean> {
    await this.request<{ success: boolean }>(`/api/subject-enrollments/${id}`, {
      method: 'DELETE'
    });
    return true;
  }

  // Unified Student Self-Selected Academic Plans (Degrees, Diplomas, Courses & Subjects)
  async getCustomPlans(params?: { q?: string }): Promise<CustomStudyPlanRecord[]> {
    const qs = params?.q ? `?q=${encodeURIComponent(params.q)}` : '';
    const res = await this.request<{ success: boolean; data: CustomStudyPlanRecord[] }>(`/api/custom-plans${qs}`);
    return res.data || [];
  }

  async createCustomPlan(data: Partial<CustomStudyPlanRecord>): Promise<CustomStudyPlanRecord> {
    const res = await this.request<{ success: boolean; data: CustomStudyPlanRecord }>('/api/custom-plans', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return res.data;
  }

  async updateCustomPlan(id: string, updates: Partial<CustomStudyPlanRecord>): Promise<CustomStudyPlanRecord> {
    const res = await this.request<{ success: boolean; data: CustomStudyPlanRecord }>(`/api/custom-plans/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return res.data;
  }

  async deleteCustomPlan(id: string): Promise<boolean> {
    await this.request<{ success: boolean }>(`/api/custom-plans/${id}`, {
      method: 'DELETE'
    });
    return true;
  }

  // Degrees, College Life, Arts & Sciences Backend Catalog APIs
  async getDegrees(params?: { faculty?: string; level?: string; letter?: string; mode?: string; q?: string }): Promise<DegreeProgram[]> {
    const search = new URLSearchParams();
    if (params?.faculty && params.faculty !== 'All') search.set('faculty', params.faculty);
    if (params?.level && params.level !== 'All') search.set('level', params.level);
    if (params?.letter && params.letter !== 'All') search.set('letter', params.letter);
    if (params?.mode && params.mode !== 'All') search.set('mode', params.mode);
    if (params?.q) search.set('q', params.q);
    const qs = search.toString() ? `?${search.toString()}` : '';
    const res = await this.request<{ success: boolean; data: DegreeProgram[] }>(`/api/degrees${qs}`);
    return res.data || [];
  }

  async getCollegePrograms(): Promise<DegreeProgram[]> {
    const res = await this.request<{ success: boolean; data: DegreeProgram[] }>('/api/college-programs');
    return res.data || [];
  }

  async getArtsScienceDegrees(): Promise<DegreeProgram[]> {
    const res = await this.request<{ success: boolean; data: DegreeProgram[] }>('/api/arts-science-degrees');
    return res.data || [];
  }

  async createDegree(data: Partial<DegreeProgram>): Promise<DegreeProgram> {
    const res = await this.request<{ success: boolean; data: DegreeProgram }>('/api/degrees', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return res.data;
  }

  async updateDegree(id: string, updates: Partial<DegreeProgram>): Promise<DegreeProgram> {
    const res = await this.request<{ success: boolean; data: DegreeProgram }>(`/api/degrees/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return res.data;
  }

  async deleteDegree(id: string): Promise<boolean> {
    await this.request<{ success: boolean }>(`/api/degrees/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    return true;
  }

  async getDiplomas(params?: { category?: string; level?: string; q?: string }): Promise<DiplomaProgram[]> {
    const search = new URLSearchParams();
    if (params?.category && params.category !== 'All') search.set('category', params.category);
    if (params?.level && params.level !== 'All') search.set('level', params.level);
    if (params?.q) search.set('q', params.q);
    const qs = search.toString() ? `?${search.toString()}` : '';
    const res = await this.request<{ success: boolean; data: DiplomaProgram[] }>(`/api/diplomas${qs}`);
    return res.data || [];
  }

  // Server-Side Complete Backup, Recovery & Feature Vault APIs
  async getBackups(): Promise<{
    data: BackupRecord[];
    backupDir: string;
    count: number;
    totalSizeBytes: number;
    config: BackupConfig;
    collectionsMeta: BackupCollectionMeta[];
  }> {
    const res = await this.request<{
      success: boolean;
      count: number;
      totalSizeBytes: number;
      backupDir: string;
      config: BackupConfig;
      collectionsMeta: BackupCollectionMeta[];
      data: BackupRecord[];
    }>('/api/backups');
    return {
      data: res.data || [],
      backupDir: res.backupDir || '',
      count: res.count || 0,
      totalSizeBytes: res.totalSizeBytes || 0,
      config: res.config || {
        autoBackupEnabled: true,
        intervalHours: 24,
        maxRetentionCount: 20,
        includeBrowserState: true,
        lastAutoBackupAt: null
      },
      collectionsMeta: res.collectionsMeta || []
    };
  }

  async getBackupConfig(): Promise<BackupConfig> {
    const res = await this.request<{ success: boolean; config: BackupConfig }>('/api/backups/config');
    return res.config;
  }

  async updateBackupConfig(updates: Partial<BackupConfig>): Promise<BackupConfig> {
    const res = await this.request<{ success: boolean; config: BackupConfig }>('/api/backups/config', {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return res.config;
  }

  async createBackup(
    reason = 'manual-admin',
    options?: { selectedCollections?: string[]; browserState?: any }
  ): Promise<BackupRecord> {
    const res = await this.request<{ success: boolean; data: BackupRecord }>('/api/backups/create', {
      method: 'POST',
      body: JSON.stringify({
        reason,
        selectedCollections: options?.selectedCollections,
        browserState: options?.browserState
      })
    });
    return res.data;
  }

  async inspectBackup(filename: string): Promise<BackupInspectReport> {
    const res = await this.request<{ success: boolean; data: BackupInspectReport }>(
      `/api/backups/inspect/${encodeURIComponent(filename)}`
    );
    return res.data;
  }

  async verifyBackup(payload: { filename?: string; snapshot?: any }): Promise<BackupVerifyResult> {
    const res = await this.request<{ success: boolean; data: BackupVerifyResult }>('/api/backups/verify', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    return res.data;
  }

  async restoreBackup(payload: {
    filename?: string;
    snapshot?: any;
    selectedCollections?: string[];
    mode?: 'replace' | 'merge';
    restoreBrowserState?: boolean;
  }): Promise<{
    message: string;
    mode: string;
    safetyBackup: string;
    restoredCounts: Record<string, number>;
    browserState?: any;
  }> {
    return this.request('/api/backups/restore', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async runBackupCleanup(maxRetentionCount?: number): Promise<{
    keptCount: number;
    deletedCount: number;
    deletedFiles: string[];
    limit: number;
  }> {
    const res = await this.request<{
      success: boolean;
      data: { keptCount: number; deletedCount: number; deletedFiles: string[]; limit: number };
    }>('/api/backups/run-cleanup', {
      method: 'POST',
      body: JSON.stringify({ maxRetentionCount })
    });
    return res.data;
  }

  async deleteBackup(filename: string): Promise<boolean> {
    await this.request<{ success: boolean }>(`/api/backups/${encodeURIComponent(filename)}`, {
      method: 'DELETE'
    });
    return true;
  }

  async syncFeatureVault(browserState: any, label = 'manual-feature-sync') {
    return this.request<{ success: boolean; data: any }>('/api/feature-vault/sync', {
      method: 'POST',
      body: JSON.stringify({ browserState, label })
    });
  }

  async getSiteSettings() {
    const res = await this.request<{ success: boolean; data: any }>('/api/site-settings');
    return res.data;
  }

  async updateSiteSettings(updates: Record<string, any>) {
    const res = await this.request<{ success: boolean; data: any }>('/api/site-settings', {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return res.data;
  }

  getFullSnapshotUrl(collections?: string[]) {
    if (collections && collections.length > 0) {
      return `/api/backups/snapshot?collections=${encodeURIComponent(collections.join(','))}`;
    }
    return '/api/backups/snapshot';
  }

  getCollectionJsonExportUrl(collection: string) {
    return `/api/backups/export-json/${encodeURIComponent(collection)}`;
  }

  getBackupDownloadUrl(filename: string) {
    return `/api/backups/download/${encodeURIComponent(filename)}`;
  }

  // Security, HTTPS & Links Directory APIs
  async getSecurityStatus(): Promise<SecurityStatusReport> {
    return this.request<SecurityStatusReport>('/api/security-status');
  }

  async getLinksDirectory() {
    return this.request<any>('/api/directory/links');
  }

  // Auth Helpers
  async getAuthStatus() {
    return this.request<{ success: boolean; envPinConfigured: boolean; mode: string }>('/api/auth/status');
  }

  async verifyAdminToken(token: string) {
    return this.request<{ success: boolean; valid: boolean; role?: string }>('/api/auth/verify', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });
  }

  async logoutAdmin() {
    return this.request<{ success: boolean }>('/api/auth/logout', { method: 'POST' });
  }

  // Wallet Deposit & Withdraw Backend APIs
  async getWallet() {
    return this.request<{ success: boolean; balancePkr: number; openingBalancePkr: number; count: number; transactions: any[] }>('/api/wallet');
  }

  async depositWallet(payload: { amountPkr: number; method: string; accountTitle: string; accountNumber: string; purpose: string; transactionId: string }) {
    return this.request<{ success: boolean; data: any; balancePkr: number; transactions: any[] }>('/api/wallet/deposit', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async withdrawWallet(payload: { amountPkr: number; method: string; accountTitle: string; accountNumber: string; purpose: string; studentRollNo?: string }) {
    return this.request<{ success: boolean; data: any; balancePkr: number; transactions: any[] }>('/api/wallet/withdraw', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async resetWallet() {
    return this.request<{ success: boolean; balancePkr: number; transactions: any[] }>('/api/wallet/reset', {
      method: 'POST'
    });
  }

  // App License Activation Backend APIs
  async getAppLicenses() {
    return this.request<{ success: boolean; count: number; data: any[] }>('/api/app-licenses');
  }

  async activateAppLicense(payload: { method: string; senderDetail: string }) {
    return this.request<{ success: boolean; data: any }>('/api/app-licenses/activate', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  // Teacher Leaves, Attendance & Grades Backend APIs
  async getTeacherLeaves() {
    const res = await this.request<{ success: boolean; data: any[] }>('/api/teacher-leaves');
    return res.data || [];
  }

  async createTeacherLeave(payload: { facultyName: string; leaveType: string; startDate: string; endDate: string; substituteTeacher: string; reason: string }) {
    return this.request<{ success: boolean; data: any }>('/api/teacher-leaves', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async getTeacherAttendance() {
    const res = await this.request<{ success: boolean; data: any[] }>('/api/teacher-attendance');
    return res.data || [];
  }

  async saveTeacherAttendance(payload: { date: string; lectureNo: string; topic: string; records: any[] }) {
    return this.request<{ success: boolean; count: number; data: any[] }>('/api/teacher-attendance', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async getTeacherGrades() {
    const res = await this.request<{ success: boolean; data: any[] }>('/api/teacher-grades');
    return res.data || [];
  }

  async saveTeacherGrades(grades: any[]) {
    return this.request<{ success: boolean; count: number; data: any[] }>('/api/teacher-grades', {
      method: 'PUT',
      body: JSON.stringify({ grades })
    });
  }

  // Campus Tours, Counseling, Attestations & LMS Backend APIs
  async getCampusTours() {
    const res = await this.request<{ success: boolean; data: any[] }>('/api/campus-tours');
    return res.data || [];
  }

  async createCampusTour(payload: { visitorName: string; visitorPhone: string; campus: string; preferredDate: string; guestsCount: number }) {
    return this.request<{ success: boolean; data: any }>('/api/campus-tours', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async getCounselingBookings() {
    const res = await this.request<{ success: boolean; data: any[] }>('/api/counseling-bookings');
    return res.data || [];
  }

  async createCounselingBooking(payload: { name: string; phone: string; currentEducation: string; preferredMode: string }) {
    return this.request<{ success: boolean; data: any }>('/api/counseling-bookings', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async getAttestations() {
    const res = await this.request<{ success: boolean; data: any[] }>('/api/attestations');
    return res.data || [];
  }

  async createAttestation(payload: { verificationCode: string; requesterName: string; contact: string; notes: string }) {
    return this.request<{ success: boolean; data: any }>('/api/attestations', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async getLmsRecords(roll?: string) {
    const qs = roll ? `?roll=${encodeURIComponent(roll)}` : '';
    const res = await this.request<{ success: boolean; data: any[] }>(`/api/lms-records${qs}`);
    return res.data || [];
  }

  async createLmsRecord(payload: { studentRoll?: string; studentName?: string; courseTitle?: string; itemType?: string; title: string; notes?: string; status?: string }) {
    return this.request<{ success: boolean; data: any }>('/api/lms-records', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  // Persistent CMS Content Catalogs
  async getDownloadsCatalog() {
    const res = await this.request<{ success: boolean; data: any[] }>('/api/downloads');
    return res.data || [];
  }

  async trackDocumentDownload(id: string) {
    return this.request<{ success: boolean; data: any }>(`/api/downloads/${encodeURIComponent(id)}/download`, { method: 'POST' });
  }

  getDocumentFileUrl(id: string) {
    return `/api/downloads/${encodeURIComponent(id)}/file`;
  }

  async getLibraryBooks() {
    const res = await this.request<{ success: boolean; data: any[] }>('/api/library');
    return res.data || [];
  }

  async trackLibraryDownload(id: string) {
    return this.request<{ success: boolean; data: any }>(`/api/library/${encodeURIComponent(id)}/download`, { method: 'POST' });
  }

  async getNewsEvents() {
    const res = await this.request<{ success: boolean; data: any[] }>('/api/news-events');
    return res.data || [];
  }

  async getCampuses() {
    const res = await this.request<{ success: boolean; data: any[] }>('/api/campuses');
    return res.data || [];
  }

  async getCalendarEvents() {
    const res = await this.request<{ success: boolean; data: any[] }>('/api/calendar');
    return res.data || [];
  }

  async getAlumniStories() {
    const res = await this.request<{ success: boolean; data: any[] }>('/api/alumni');
    return res.data || [];
  }

  async createAlumni(payload: {
    name: string;
    degree: string;
    batch?: string;
    currentRole?: string;
    company?: string;
    country?: string;
    testimonial?: string;
    image?: string;
  }) {
    return this.request<{ success: boolean; data: any }>('/api/alumni', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async getCalendarReminders() {
    const res = await this.request<{ success: boolean; data: any[] }>('/api/calendar-reminders');
    return res.data || [];
  }

  async saveCalendarReminder(payload: { eventTitle: string; date?: string; term?: string; email?: string }) {
    return this.request<{ success: boolean; alreadyExists?: boolean; data: any }>('/api/calendar-reminders', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async deleteCalendarReminder(id: string) {
    return this.request<{ success: boolean; message?: string }>(`/api/calendar-reminders/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  }

  async getFacultyMessages() {
    const res = await this.request<{ success: boolean; data: any[] }>('/api/faculty-messages');
    return res.data || [];
  }

  async sendFacultyMessage(payload: {
    facultyId: string;
    facultyName: string;
    senderName?: string;
    senderEmail?: string;
    message: string;
  }) {
    return this.request<{ success: boolean; data: any }>('/api/faculty-messages', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async getCustomPlanDraft() {
    const res = await this.request<{ success: boolean; data: any }>('/api/custom-plan-draft');
    return res.data;
  }

  async saveCustomPlanDraft(draft: {
    degreeIds: string[];
    customDegrees: string[];
    diplomaIds: string[];
    customDiplomas: string[];
    courseIds: string[];
    customCourses: string[];
    subjectIds: string[];
    customSubjects: string[];
  }) {
    return this.request<{ success: boolean; data: any }>('/api/custom-plan-draft', {
      method: 'PUT',
      body: JSON.stringify(draft)
    });
  }

  async clearCustomPlanDraft() {
    return this.request<{ success: boolean; data: any }>('/api/custom-plan-draft', {
      method: 'DELETE'
    });
  }

  async getDataSavingStatus() {
    return this.request<{
      success: boolean;
      httpsReady: boolean;
      totalCollections: number;
      totalRecords: number;
      totalBackups: number;
      latestBackupAt: string | null;
      totalRegisteredRoutes: number;
      storageEngine: string;
      collections: Array<{
        key: string;
        label: string;
        file: string;
        recordsCount: number;
        persistedOnServer: boolean;
        csvExportUrl: string;
        jsonExportUrl: string;
      }>;
    }>('/api/data-saving/status');
  }

  async getFacultyDirectory() {
    const res = await this.request<{ success: boolean; data: any[] }>('/api/faculty-directory');
    return res.data || [];
  }

  // Google Ecosystem & User Preferences
  async getGoogleEcosystem() {
    const res = await this.request<{ success: boolean; data: any }>('/api/google-ecosystem');
    return res.data;
  }

  async updateGoogleEcosystem(payload: { publisherId?: string; googleAdsId?: string; activeDomainId?: number }) {
    const res = await this.request<{ success: boolean; data: any }>('/api/google-ecosystem', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    return res.data;
  }

  async getPreferences() {
    const res = await this.request<{ success: boolean; data: any }>('/api/preferences');
    return res.data;
  }

  async updatePreferences(payload: { theme?: string; cookieConsent?: string; adConsent?: boolean; analyticsConsent?: boolean }) {
    const res = await this.request<{ success: boolean; data: any }>('/api/preferences', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    return res.data;
  }

  // Export CSV Helper (supports all 36 collections)
  getExportUrl(collection: string) {
    return `/api/export-csv/${encodeURIComponent(collection)}`;
  }
}

export const apiClient = new ApiClient();
