import { useState, useEffect } from 'react';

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

export function loadCustomPlanDraft(): CustomPlanDraft {
  if (typeof window === 'undefined') return EMPTY_DRAFT;
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return EMPTY_DRAFT;
    const parsed = JSON.parse(raw);
    return {
      degreeIds: Array.isArray(parsed.degreeIds) ? parsed.degreeIds : [],
      customDegrees: Array.isArray(parsed.customDegrees) ? parsed.customDegrees : [],
      diplomaIds: Array.isArray(parsed.diplomaIds) ? parsed.diplomaIds : [],
      customDiplomas: Array.isArray(parsed.customDiplomas) ? parsed.customDiplomas : [],
      courseIds: Array.isArray(parsed.courseIds) ? parsed.courseIds : [],
      customCourses: Array.isArray(parsed.customCourses) ? parsed.customCourses : [],
      subjectIds: Array.isArray(parsed.subjectIds) ? parsed.subjectIds : [],
      customSubjects: Array.isArray(parsed.customSubjects) ? parsed.customSubjects : []
    };
  } catch {
    return EMPTY_DRAFT;
  }
}

export function saveCustomPlanDraft(next: CustomPlanDraft): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(DRAFT_EVENT, { detail: next }));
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
  saveCustomPlanDraft(EMPTY_DRAFT);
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
