export const MODULE_IDS = [
  "students",
  "classes",
  "attendance",
  "grades",
  "lessons",
  "timetable",
  "tasks",
  "notes",
  "planner",
] as const;

export type ModuleId = (typeof MODULE_IDS)[number];
