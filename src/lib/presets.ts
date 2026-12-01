/**
 * Default tags and intent terms (PRD v0.3 §F02, §F03).
 * Tags are local search shortcuts, not verified Threads Topic Tags.
 */

export type Mode = "job" | "talent";

export const MODES: readonly Mode[] = ["job", "talent"];

export interface TagCategory {
  label: string;
  tags: string[];
  modes: Mode[];
}

export const TAG_CATEGORIES: TagCategory[] = [
  { label: "徵才", tags: ["徵才", "招募", "徵人"], modes: ["job"] },
  { label: "求職", tags: ["求職", "找工作"], modes: ["talent"] },
  { label: "科技", tags: ["AI", "軟體工程師"], modes: ["job", "talent"] },
  { label: "產品", tags: ["產品經理", "專案經理", "PM"], modes: ["job", "talent"] },
  { label: "新創", tags: ["新創"], modes: ["job", "talent"] },
  { label: "工作型態", tags: ["遠端工作", "兼職", "接案"], modes: ["job", "talent"] },
];

/** Default intent term appended to every query in each mode (user-editable). */
export const DEFAULT_INTENT: Record<Mode, string> = { job: "徵才", talent: "求職" };

export const MODE_LABEL: Record<Mode, string> = { job: "找工作", talent: "找人才" };
