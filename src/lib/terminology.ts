export type TermKey =
  | "learner"
  | "learners"
  | "class"
  | "classes"
  | "lesson"
  | "lessons"
  | "attendance"
  | "grades";

export type TermMap = Record<TermKey, string>;

export type PresetId = "k12" | "university" | "vocational" | "cram_school" | "custom";

export interface TerminologyConfig {
  preset: PresetId;
  terms: TermMap;
}

const JA_PRESETS: Record<Exclude<PresetId, "custom">, TermMap> = {
  k12: {
    learner: "生徒",
    learners: "生徒",
    class: "クラス",
    classes: "クラス",
    lesson: "授業",
    lessons: "授業",
    attendance: "出席",
    grades: "成績",
  },
  university: {
    learner: "学生",
    learners: "学生",
    class: "講座",
    classes: "講座",
    lesson: "講義",
    lessons: "講義",
    attendance: "出席",
    grades: "成績",
  },
  vocational: {
    learner: "受講生",
    learners: "受講生",
    class: "コース",
    classes: "コース",
    lesson: "レッスン",
    lessons: "レッスン",
    attendance: "受講",
    grades: "評価",
  },
  cram_school: {
    learner: "塾生",
    learners: "塾生",
    class: "クラス",
    classes: "クラス",
    lesson: "授業",
    lessons: "授業",
    attendance: "出席",
    grades: "成績",
  },
};

const EN_PRESETS: Record<Exclude<PresetId, "custom">, TermMap> = {
  k12: {
    learner: "Student",
    learners: "Students",
    class: "Class",
    classes: "Classes",
    lesson: "Lesson",
    lessons: "Lessons",
    attendance: "Attendance",
    grades: "Grades",
  },
  university: {
    learner: "Student",
    learners: "Students",
    class: "Course",
    classes: "Courses",
    lesson: "Lecture",
    lessons: "Lectures",
    attendance: "Attendance",
    grades: "Grades",
  },
  vocational: {
    learner: "Trainee",
    learners: "Trainees",
    class: "Course",
    classes: "Courses",
    lesson: "Session",
    lessons: "Sessions",
    attendance: "Attendance",
    grades: "Evaluations",
  },
  cram_school: {
    learner: "Student",
    learners: "Students",
    class: "Class",
    classes: "Classes",
    lesson: "Lesson",
    lessons: "Lessons",
    attendance: "Attendance",
    grades: "Grades",
  },
};

export const TERM_KEYS: TermKey[] = [
  "learner",
  "learners",
  "class",
  "classes",
  "lesson",
  "lessons",
  "attendance",
  "grades",
];

export function getPresetTerms(preset: Exclude<PresetId, "custom">, locale: string): TermMap {
  return locale === "ja" ? JA_PRESETS[preset] : EN_PRESETS[preset];
}

export function getDefaultTerms(locale: string): TermMap {
  return getPresetTerms("k12", locale);
}

export function parseTerminology(raw: string | null, locale: string): TerminologyConfig {
  if (!raw) {
    return { preset: "k12", terms: getDefaultTerms(locale) };
  }
  try {
    const parsed = JSON.parse(raw) as TerminologyConfig;
    if (parsed.preset === "custom") {
      // Fill in any missing keys from k12 defaults
      const base = getDefaultTerms(locale);
      return {
        preset: "custom",
        terms: { ...base, ...parsed.terms },
      };
    }
    // For non-custom presets, always use the preset's terms for the current locale
    const presetId = parsed.preset as Exclude<PresetId, "custom">;
    return {
      preset: presetId,
      terms: getPresetTerms(presetId, locale),
    };
  } catch {
    return { preset: "k12", terms: getDefaultTerms(locale) };
  }
}

export function serializeTerminology(config: TerminologyConfig): string {
  return JSON.stringify(config);
}

/** Replace all {{term:xxx}} tokens in a string with actual terms */
export function replaceTermTokens(text: string, terms: TermMap): string {
  return text.replace(/\{\{term:(\w+)\}\}/g, (_, key: string) => {
    return terms[key as TermKey] ?? `{{term:${key}}}`;
  });
}
