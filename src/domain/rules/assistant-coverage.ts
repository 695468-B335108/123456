import type { AssistantRole, CoursePerson, ScheduleEntry, ShiftDefinition } from "../types";

type AssistantCategory = Exclude<AssistantRole, "support">;

export interface CoverageIssue {
  date: string;
  shiftId: string;
  shiftLabel: string;
  category: AssistantCategory;
  categoryLabel: string;
  actualCount: number;
  requiredCount: number;
  message: "人力不足";
}

const CATEGORY_LABELS: Record<AssistantCategory, string> = {
  "front-desk": "櫃台助理",
  chairside: "跟診助理",
  floating: "流動助理",
};

/**
 * 對每個可見日期與班別，依當診醫師人數檢查櫃台／跟診／流動助理是否足額。
 * 「支援助理」可彈性補位任一類別的缺口（近似估算，非嚴謹指派演算法）。
 * 這是純顯示警示，不會自動替任何人排班。
 */
export function evaluateAssistantCoverage(
  entries: ScheduleEntry[],
  people: CoursePerson[],
  dates: string[],
  shifts: ShiftDefinition[],
): CoverageIssue[] {
  const doctorIds = new Set(people.filter((person) => person.role === "doctor").map((person) => person.id));

  function assistantIdsOf(role: AssistantRole): Set<string> {
    return new Set(
      people
        .filter((person) => person.role === "assistant" && person.assistantRole === role)
        .map((person) => person.id),
    );
  }

  const frontDeskIds = assistantIdsOf("front-desk");
  const chairsideIds = assistantIdsOf("chairside");
  const floatingIds = assistantIdsOf("floating");
  const supportIds = assistantIdsOf("support");

  function countScheduled(date: string, shiftId: string, ids: Set<string>): number {
    return entries.filter(
      (entry) =>
        entry.date === date &&
        entry.state === "shift" &&
        (entry.shiftIds?.includes(shiftId) ?? false) &&
        ids.has(entry.personId),
    ).length;
  }

  return dates.flatMap((date) =>
    shifts.flatMap((shift) => {
      const doctorCount = countScheduled(date, shift.id, doctorIds);
      if (doctorCount === 0) return [];

      const requirements: Array<{ category: AssistantCategory; requiredCount: number; ids: Set<string> }> = [
        { category: "front-desk", requiredCount: doctorCount, ids: frontDeskIds },
        { category: "chairside", requiredCount: doctorCount, ids: chairsideIds },
        { category: "floating", requiredCount: 1, ids: floatingIds },
      ];

      return requirements.flatMap(({ category, requiredCount, ids }) => {
        const actualCount = countScheduled(date, shift.id, ids) + countScheduled(date, shift.id, supportIds);
        return actualCount < requiredCount
          ? [
              {
                date,
                shiftId: shift.id,
                shiftLabel: shift.label,
                category,
                categoryLabel: CATEGORY_LABELS[category],
                actualCount,
                requiredCount,
                message: "人力不足" as const,
              },
            ]
          : [];
      });
    }),
  );
}
