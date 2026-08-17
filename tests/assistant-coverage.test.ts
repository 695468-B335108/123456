import { describe, expect, it } from "vitest";
import { evaluateAssistantCoverage } from "@/domain/rules/assistant-coverage";
import type { CoursePerson, ScheduleEntry, ShiftDefinition } from "@/domain/types";

const people: CoursePerson[] = [
  { id: "doctor-a", displayName: "醫師 A（虛構）", role: "doctor" },
  { id: "doctor-b", displayName: "醫師 B（虛構）", role: "doctor" },
  { id: "assistant-front", displayName: "櫃台助理（虛構）", role: "assistant", assistantRole: "front-desk" },
  { id: "assistant-chairside", displayName: "跟診助理（虛構）", role: "assistant", assistantRole: "chairside" },
  { id: "assistant-floating", displayName: "流動助理（虛構）", role: "assistant", assistantRole: "floating" },
  { id: "assistant-support", displayName: "支援助理（虛構）", role: "assistant", assistantRole: "support" },
];
const shifts: ShiftDefinition[] = [
  { id: "morning", label: "早診", start: "09:00", end: "12:00" },
];
const date = "2026-07-20";

function shiftEntry(personId: string, shiftIds = ["morning"]): ScheduleEntry {
  return {
    id: `${date}_${personId}`,
    date,
    personId,
    state: "shift",
    shiftIds,
    updatedAt: 1,
  };
}

describe("assistant category coverage rule", () => {
  it("has no issues when no doctor is scheduled that shift", () => {
    const issues = evaluateAssistantCoverage([], people, [date], shifts);
    expect(issues).toEqual([]);
  });

  it("warns on all three categories when a doctor is scheduled with zero assistants", () => {
    const issues = evaluateAssistantCoverage([shiftEntry("doctor-a")], people, [date], shifts);
    expect(issues).toHaveLength(3);
    expect(issues.map((issue) => issue.category).sort()).toEqual(["chairside", "floating", "front-desk"]);
    expect(issues.every((issue) => issue.actualCount === 0 && issue.requiredCount === 1)).toBe(true);
  });

  it("clears all warnings when one doctor is fully covered", () => {
    const issues = evaluateAssistantCoverage(
      [
        shiftEntry("doctor-a"),
        shiftEntry("assistant-front"),
        shiftEntry("assistant-chairside"),
        shiftEntry("assistant-floating"),
      ],
      people,
      [date],
      shifts,
    );
    expect(issues).toEqual([]);
  });

  it("doubles front-desk and chairside requirements for two doctors, keeps floating at one", () => {
    const issues = evaluateAssistantCoverage(
      [shiftEntry("doctor-a"), shiftEntry("doctor-b"), shiftEntry("assistant-floating")],
      people,
      [date],
      shifts,
    );
    const frontDesk = issues.find((issue) => issue.category === "front-desk");
    const chairside = issues.find((issue) => issue.category === "chairside");
    expect(frontDesk).toMatchObject({ actualCount: 0, requiredCount: 2 });
    expect(chairside).toMatchObject({ actualCount: 0, requiredCount: 2 });
    expect(issues.find((issue) => issue.category === "floating")).toBeUndefined();
  });

  it("lets a support assistant fill a category shortfall", () => {
    const issues = evaluateAssistantCoverage(
      [
        shiftEntry("doctor-a"),
        shiftEntry("assistant-chairside"),
        shiftEntry("assistant-floating"),
        shiftEntry("assistant-support"),
      ],
      people,
      [date],
      shifts,
    );
    expect(issues.find((issue) => issue.category === "front-desk")).toBeUndefined();
  });
});
