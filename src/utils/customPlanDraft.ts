import { useState, useEffect } from 'react';
import { apiClient } from './apiClient';

export interface CustomPlanDraft {
  degreeIds: string[];
  customDegrees: string[];
  diplomaIds: string[];
  customDiplomas: string[];
  courseIds: string[];
  customCourses: string[];
  subjectIds: string[];
  customSubjects: string[];
}

const DRAFT_KEY = 'zra_custom_plan_draft_v1';
const DRAFT_EVENT = 'zra-custom-plan-draft-updated';

const EMPTY_DRAFT: CustomPlanDraft = {
  degreeIds: [],
  customDegrees: [],
  diplomaIds: [],
  customDiplomas: [],
  courseIds: [],
  customCourses: [],
  subjectIds: [],
  customSubjects: []
};

let syncTimer: ReturnType<typeof setTimeout> | null = null;
let hasHydratedFromServer = false;

function normalizeDraft(parsed: any): CustomPlanDraft {
  return {
    degreeIds: Array.isArray(parsed?.degreeIds) ? parsed.degreeIds : [],
    customDegrees: Array.isArray(parsed?.customDegrees) ? parsed.customDegrees : [],
    diplomaIds: Array.isArray(parsed?.diplomaIds) ? parsed.diplomaIds : [],
    customDiplomas: Array.isArray(parsed?.customDiplomas) ? parsed.customDiplomas : [],
    courseIds: Array.isArray(parsed?.courseIds) ? parsed.courseIds : [],
    customCourses: Array.isArray(parsed?.customCourses) ? parsed.customCourses : [],
    subjectIds: Array.isArray(parsed?.subjectIds) ? parsed.subjectIds : [],
    customSubjects: Array.isArray(parsed?.customSubjects) ? parsed.customSubjects : []
  };
}

export function loadCustomPlanDraft(): CustomPlanDraft {
  if (typeof window === 'undefined') return EMPTY_DRAFT;
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return EMPTY_DRAFT;
    return normalizeDraft(JSON.parse(raw));
  } catch {
    return EMPTY_DRAFT;
  }
}

export function saveCustomPlanDraft(next: CustomPlanDraft, skipRemote = false): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(DRAFT_EVENT, { detail: next }));
  if (!skipRemote) {
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      apiClient.saveCustomPlanDraft(next).catch(() => {});
    }, 350);
  }
}

export function toggleDraftCatalogItem(
  kind: 'degreeIds' | 'diplomaIds' | 'courseIds' | 'subjectIds',
  id: string
): CustomPlanDraft {
  const current = loadCustomPlanDraft();
  const list = current[kind];
  const nextList = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  const next = { ...current, [kind]: nextList };
  saveCustomPlanDraft(next);
  return next;
}

export function addDraftCustomText(
  kind: 'customDegrees' | 'customDiplomas' | 'customCourses' | 'customSubjects',
  value: string
): CustomPlanDraft {
  const clean = value.trim();
  const current = loadCustomPlanDraft();
  if (!clean) return current;
  const list = current[kind];
  if (list.includes(clean)) return current;
  const next = { ...current, [kind]: [...list, clean] };
  saveCustomPlanDraft(next);
  return next;
}

export function clearCustomPlanDraft(): void {
  if (syncTimer) {
    clearTimeout(syncTimer);
    syncTimer = null;
  }
  saveCustomPlanDraft(EMPTY_DRAFT, true);
  if (typeof window !== 'undefined') {
    apiClient.clearCustomPlanDraft().catch(() => {});
  }
}

export function countDraftItems(draft: CustomPlanDraft): number {
  return (
    draft.degreeIds.length +
    draft.customDegrees.length +
    draft.diplomaIds.length +
    draft.customDiplomas.length +
    draft.courseIds.length +
    draft.customCourses.length +
    draft.subjectIds.length +
    draft.customSubjects.length
  );
}

export function openCustomPlanBuilder(mode: 'build' | 'modify' = 'build', focusCategory?: 'degrees' | 'diplomas' | 'courses' | 'subjects') {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('open-custom-plan-builder', { detail: { mode, focusCategory } }));
}

export function useCustomPlanDraft() {
  const [draft, setDraft] = useState<CustomPlanDraft>(() => loadCustomPlanDraft());

  useEffect(() => {
    const sync = () => setDraft(loadCustomPlanDraft());
    window.addEventListener(DRAFT_EVENT, sync);
    window.addEventListener('storage', sync);

    if (!hasHydratedFromServer) {
      hasHydratedFromServer = true;
      apiClient.getCustomPlanDraft()
        .then((remote) => {
          if (!remote) return;
          const remoteDraft = normalizeDraft(remote);
          const localDraft = loadCustomPlanDraft();
          const remoteCount = countDraftItems(remoteDraft);
          const localCount = countDraftItems(localDraft);
          if (remoteCount > 0 && localCount === 0) {
            saveCustomPlanDraft(remoteDraft, true);
          } else if (localCount > 0 && remoteCount === 0) {
            apiClient.saveCustomPlanDraft(localDraft).catch(() => {});
          }
        })
        .catch(() => {});
    }

    return () => {
      window.removeEventListener(DRAFT_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return {
    draft,
    totalCount: countDraftItems(draft),
    toggleCatalog: toggleDraftCatalogItem,
    addCustomText: addDraftCustomText,
    updateDraft: saveCustomPlanDraft,
    clearDraft: clearCustomPlanDraft
  };
}
