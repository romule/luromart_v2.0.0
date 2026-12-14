import { addMinutes, parse, format } from "date-fns";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

export const STUDIO_TIMEZONE = "America/Halifax";

export interface BusySlot {
  start_time: string;
  end_time: string;
  slot_type: "lesson" | "group";
}

export interface SlotAvailability {
  maxMinutes: number;
  blockedBy: "group" | "lesson" | null;
}

export interface MergedLesson {
  [key: string]: any;
  id: string;
  lesson_date: string;
  duration: number;
  mergedLessonIds: string[];
  mergedLessons: any[];
  isMerged: boolean;
}

export function generateTimeSlots(
  startTime = "09:00",
  endTime = "20:00",
  intervalMinutes = 30,
): string[] {
  const slots: string[] = [];
  const start = parse(startTime, "HH:mm", new Date());
  const end = parse(endTime, "HH:mm", new Date());

  let current = start;
  while (current <= end) {
    slots.push(format(current, "HH:mm"));
    current = addMinutes(current, intervalMinutes);
  }

  return slots;
}

export function isDateInPast(date: Date): boolean {
  const todayInStudio = formatInTimeZone(
    new Date(),
    STUDIO_TIMEZONE,
    "yyyy-MM-dd",
  );
  const compareDay = format(date, "yyyy-MM-dd");
  return compareDay <= todayInStudio;
}

export function createUtcTimestamp(date: Date, timeString: string): string {
  const dateString = format(date, "yyyy-MM-dd");
  const localDateTimeString = `${dateString} ${timeString}:00`;
  const utcDate = fromZonedTime(localDateTimeString, STUDIO_TIMEZONE);
  return utcDate.toISOString();
}

export function getSlotAvailability(
  date: Date,
  slotTime: string,
  busySlots: BusySlot[],
): SlotAvailability {
  const slotStartMs = new Date(createUtcTimestamp(date, slotTime)).getTime();
  let nextBusyStartMs = Infinity;

  for (const block of busySlots) {
    const blockStartMs = new Date(block.start_time).getTime();
    const blockEndMs = new Date(block.end_time).getTime();

    if (slotStartMs >= blockStartMs && slotStartMs < blockEndMs) {
      return { maxMinutes: 0, blockedBy: block.slot_type };
    }

    if (blockStartMs > slotStartMs && blockStartMs < nextBusyStartMs) {
      nextBusyStartMs = blockStartMs;
    }
  }

  if (nextBusyStartMs === Infinity) {
    return { maxMinutes: Infinity, blockedBy: null };
  }

  const freeMinutes = Math.floor((nextBusyStartMs - slotStartMs) / 60000);
  return { maxMinutes: Math.max(0, freeMinutes), blockedBy: null };
}

/**
 * Visually merges consecutive (0-min gap) 1-on-1 lessons for the same student
 * on the same studio day and status into one continuous block.
 * Any gap (e.g., 30+ min break) keeps them as separate cards.
 */
export function mergeConsecutiveLessons(
  lessons: any[],
  options?: { sortOrder?: "asc" | "desc"; ignoreStatus?: boolean },
): MergedLesson[] {
  if (!lessons || lessons.length === 0) return [];

  const sortOrder = options?.sortOrder ?? "asc";
  const ignoreStatus = options?.ignoreStatus ?? false;

  const sorted = [...lessons].sort(
    (a, b) =>
      new Date(a.lesson_date).getTime() - new Date(b.lesson_date).getTime(),
  );

  const result: MergedLesson[] = [];
  const lastByStudent = new Map<string, MergedLesson>();

  for (const lesson of sorted) {
    const startMs = new Date(lesson.lesson_date).getTime();
    const duration = Number(lesson.duration) || 60;
    const endMs = startMs + duration * 60000;
    const dayKey = formatInTimeZone(
      new Date(lesson.lesson_date),
      STUDIO_TIMEZONE,
      "yyyy-MM-dd",
    );

    const prev = lesson.student_id
      ? lastByStudent.get(lesson.student_id)
      : undefined;

    if (prev && !lesson.group_class_id && !prev.group_class_id) {
      const prevStartMs = new Date(prev.lesson_date).getTime();
      const prevEndMs = prevStartMs + (Number(prev.duration) || 60) * 60000;
      const prevDayKey = formatInTimeZone(
        new Date(prev.lesson_date),
        STUDIO_TIMEZONE,
        "yyyy-MM-dd",
      );

      if (
        prevDayKey === dayKey &&
        (ignoreStatus || prev.status === lesson.status) &&
        startMs <= prevEndMs
      ) {
        const combinedEndMs = Math.max(prevEndMs, endMs);
        prev.duration = Math.round((combinedEndMs - prevStartMs) / 60000);
        prev.mergedLessonIds.push(lesson.id);
        prev.mergedLessons.push(lesson);
        prev.isMerged = true;
        continue;
      }
    }

    const entry: MergedLesson = {
      ...lesson,
      duration,
      mergedLessonIds: [lesson.id],
      mergedLessons: [lesson],
      isMerged: false,
    };

    result.push(entry);
    if (lesson.student_id && !lesson.group_class_id) {
      lastByStudent.set(lesson.student_id, entry);
    }
  }

  return sortOrder === "desc" ? result.reverse() : result;
}

export function formatStudioDate(
  utcString: string,
  pattern = "EEE, MMM d",
): string {
  return formatInTimeZone(new Date(utcString), STUDIO_TIMEZONE, pattern);
}

export function formatStudioTime(utcString: string): string {
  return formatInTimeZone(new Date(utcString), STUDIO_TIMEZONE, "hh:mm a");
}

export function formatStudioTimeRange(
  utcString: string,
  durationMins?: number | null,
): string {
  const start = new Date(utcString);
  const mins = Number(durationMins) || 60;
  const end = new Date(start.getTime() + mins * 60000);
  return `${formatInTimeZone(start, STUDIO_TIMEZONE, "hh:mm a")} – ${formatInTimeZone(end, STUDIO_TIMEZONE, "hh:mm a")}`;
}

export function formatStudioTime24(utcString: string): string {
  return formatInTimeZone(new Date(utcString), STUDIO_TIMEZONE, "HH:mm");
}

export function formatSlot12h(slot: string): string {
  return format(parse(slot, "HH:mm", new Date()), "h:mm a");
}

export function formatSlotRange12h(slot: string, durationMins: number): string {
  const start = parse(slot, "HH:mm", new Date());
  const end = addMinutes(start, durationMins);
  return `${format(start, "h:mm a")} – ${format(end, "h:mm a")}`;
}

export function getStudioCalendarDate(utcString: string): Date {
  const [year, month, day] = formatInTimeZone(
    new Date(utcString),
    STUDIO_TIMEZONE,
    "yyyy-MM-dd",
  )
    .split("-")
    .map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
}

export function formatUtcToLocalDisplay(utcString: string): string {
  return formatStudioTime(utcString);
}
