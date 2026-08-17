"use client";

import { courseProfile } from "@/course/clinic.config";
import { addDays, formatDay, formatWeekRange, startOfWeek, todayString, weekDates, weekdayOf, weekOfMonth } from "@/domain/dates";
import { findEntry } from "@/domain/schedule";
import type { CoursePerson, ScheduleEntry } from "@/domain/types";
import { useMemo, useState } from "react";
import { useSchedule } from "./ScheduleProvider";
import { CoverageWarnings } from "./CoverageWarnings";
import { SyncBadge } from "./SyncBadge";

interface SelectedCell {
  date: string;
  personId: string;
}

function shiftLabelsOf(entry: ScheduleEntry): string {
  return (entry.shiftIds ?? [])
    .map((id) => courseProfile.shifts.find((item) => item.id === id)?.label ?? id)
    .join("、");
}

function EntryLabel({ entry, isRecurringOff }: { entry: ScheduleEntry | undefined; isRecurringOff?: boolean }) {
  if (!entry && isRecurringOff) return <span className="leave-label leave-auto">休假（固定）</span>;
  if (!entry) return <span className="empty-label">＋ 排班</span>;
  if (entry.state === "leave") return <span className="leave-label">休假</span>;
  return (
    <span className="shift-label-group">
      {(entry.shiftIds ?? []).map((id) => {
        const shift = courseProfile.shifts.find((item) => item.id === id);
        return (
          <span className={`shift-label shift-${id}`} key={id}>
            {shift?.label ?? id}
          </span>
        );
      })}
    </span>
  );
}

function isSameCell(a: SelectedCell, b: SelectedCell): boolean {
  return a.date === b.date && a.personId === b.personId;
}

function hasAvailabilityOn(person: CoursePerson, date: string): boolean {
  const weekday = weekdayOf(date);
  return (person.availability ?? []).some(
    (item) => item.weekday === weekday && (!item.weeksOfMonth || item.weeksOfMonth.includes(weekOfMonth(date))),
  );
}

function isAutoOff(person: CoursePerson, date: string): boolean {
  if (person.recurringOff?.includes(weekdayOf(date))) return true;
  if (person.availability && !hasAvailabilityOn(person, date)) return true;
  return false;
}

function PersonRows({
  people,
  dates,
  entries,
  selected,
  onSelect,
}: {
  people: CoursePerson[];
  dates: string[];
  entries: ScheduleEntry[];
  selected: SelectedCell[];
  onSelect(cell: SelectedCell): void;
}) {
  return people.map((person) => (
    <tr key={person.id}>
      <th scope="row">
        <span>{person.displayName}</span>
        <small>{person.role === "doctor" ? "醫師" : "助理"}</small>
        {person.availability && (
          <small className="availability-note">
            示範可排：{person.availability.map((item) => {
              const weekdays = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];
              const shift = courseProfile.shifts.find((value) => value.id === item.shiftId);
              const label = `${weekdays[item.weekday]}${shift?.label ?? item.shiftId}`;
              if (!item.weeksOfMonth) return label;
              return `${label}（第${item.weeksOfMonth.join("、")}週）`;
            }).join("、")}
          </small>
        )}
        {person.scheduleNote && (
          <small className="schedule-note">{person.scheduleNote}</small>
        )}
      </th>
      {dates.map((date) => {
        const entry = findEntry(entries, date, person.id);
        const isRecurringOff = !entry && isAutoOff(person, date);
        const isSelected = selected.some((item) => isSameCell(item, { date, personId: person.id }));
        return (
          <td key={date}>
            <button
              className={`schedule-cell ${entry ? `has-${entry.state}` : isRecurringOff ? "has-leave" : ""} ${isSelected ? "is-selected" : ""}`}
              onClick={() => onSelect({ date, personId: person.id })}
              aria-label={`${person.displayName} ${formatDay(date)}：${entry?.state === "leave" ? "休假" : entry ? shiftLabelsOf(entry) : isRecurringOff ? "休假（固定）" : "空白"}`}
            >
              <EntryLabel entry={entry} isRecurringOff={isRecurringOff} />
            </button>
          </td>
        );
      })}
    </tr>
  ));
}

export function ScheduleBoard() {
  const [monday, setMonday] = useState(() => startOfWeek(todayString()));
  const [selected, setSelected] = useState<SelectedCell[]>([]);
  const { entries, syncState, error, saveShift, saveLeave, clearEntry } = useSchedule();
  const dates = useMemo(() => weekDates(monday), [monday]);
  const doctors = courseProfile.people.filter((person) => person.role === "doctor");
  const assistants = courseProfile.people.filter((person) => person.role === "assistant");

  function toggleSelect(cell: SelectedCell) {
    setSelected((current) => {
      if (current.some((item) => isSameCell(item, cell))) {
        return current.filter((item) => !isSameCell(item, cell));
      }
      if (current.length < 2) return [...current, cell];
      return [cell];
    });
  }

  const selectedItems = selected
    .map((cell) => {
      const person = courseProfile.people.find((item) => item.id === cell.personId);
      if (!person) return null;
      const entry = findEntry(entries, cell.date, cell.personId);
      const isRecurringOff = !entry && isAutoOff(person, cell.date);
      return { cell, person, entry, isRecurringOff };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <main className="page-shell">
      <section className="hero-row">
        <div>
          <p className="eyebrow">合成資料練習環境</p>
          <h1>{courseProfile.clinicName}</h1>
          <p>點選任一格設定班別或休假，診次可複選（再點一次取消）；最多可同時選 2 格一起編輯。</p>
        </div>
        <SyncBadge />
      </section>

      {error && <div className="error-callout" role="alert">同步錯誤：{error}</div>}
      <CoverageWarnings entries={entries} dates={dates} />
      <section className="schedule-card" aria-busy={syncState === "connecting"}>
        <div className="schedule-toolbar">
          <div>
            <p className="eyebrow">週班表</p>
            <h2>{formatWeekRange(monday)}</h2>
          </div>
          <div className="toolbar-actions">
            <button className="button button-quiet" onClick={() => setMonday(addDays(monday, -7))}>← 上一週</button>
            <button className="button button-quiet" onClick={() => setMonday(startOfWeek(todayString()))}>本週</button>
            <button className="button button-quiet" onClick={() => setMonday(addDays(monday, 7))}>下一週 →</button>
            <button className="button button-quiet print-only-hide" onClick={() => window.print()}>列印</button>
          </div>
        </div>

        <div className="table-scroll" tabIndex={0} aria-label="可水平捲動的週班表">
          <table className="schedule-table">
            <thead>
              <tr>
                <th scope="col">人員</th>
                {dates.map((date) => <th scope="col" key={date}>{formatDay(date)}</th>)}
              </tr>
            </thead>
            <tbody>
              <tr className="group-row"><th colSpan={8}>醫師</th></tr>
              <PersonRows people={doctors} dates={dates} entries={entries} selected={selected} onSelect={toggleSelect} />
              <tr className="group-row"><th colSpan={8}>助理</th></tr>
              <PersonRows people={assistants} dates={dates} entries={entries} selected={selected} onSelect={toggleSelect} />
            </tbody>
          </table>
        </div>
      </section>

      <aside className={`cell-editor ${selectedItems.length > 0 ? "is-open" : ""}`} aria-live="polite">
        {selectedItems.length === 1 ? (
          <div>
            <p className="eyebrow">編輯一格</p>
            <h2>{selectedItems[0].person.displayName} · {formatDay(selectedItems[0].cell.date)}</h2>
            <p>
              目前：
              {selectedItems[0].entry || selectedItems[0].isRecurringOff ? (
                <EntryLabel entry={selectedItems[0].entry} isRecurringOff={selectedItems[0].isRecurringOff} />
              ) : (
                "尚未排班"
              )}
            </p>
          </div>
        ) : selectedItems.length === 2 ? (
          <div>
            <p className="eyebrow">編輯 2 格</p>
            <ul className="multi-select-list">
              {selectedItems.map(({ cell, person, entry, isRecurringOff }) => (
                <li key={`${cell.personId}_${cell.date}`}>
                  <strong>{person.displayName} · {formatDay(cell.date)}</strong>：
                  {entry || isRecurringOff ? <EntryLabel entry={entry} isRecurringOff={isRecurringOff} /> : "尚未排班"}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p>選擇班表中的一格開始編輯，最多可同時選 2 格。</p>
        )}
        {selectedItems.length > 0 && (
          <div className="editor-actions">
            {courseProfile.shifts.map((shift) => {
              const isActive =
                selectedItems.length === 1 && (selectedItems[0].entry?.shiftIds ?? []).includes(shift.id);
              return (
                <button
                  className={`button shift-button shift-${shift.id} ${isActive ? "is-active" : ""}`}
                  key={shift.id}
                  onClick={() => selectedItems.forEach(({ cell }) => saveShift(cell.date, cell.personId, shift.id))}
                >
                  {shift.label}<small>{shift.start}–{shift.end}</small>
                </button>
              );
            })}
            <button
              className="button leave-button"
              onClick={() => selectedItems.forEach(({ cell }) => saveLeave(cell.date, cell.personId))}
            >
              休假
            </button>
            <button
              className="button button-danger"
              onClick={() => selectedItems.forEach(({ cell }) => clearEntry(cell.date, cell.personId))}
            >
              清除
            </button>
            <button className="button button-quiet" onClick={() => setSelected([])}>關閉</button>
          </div>
        )}
      </aside>
    </main>
  );
}
