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

export function formatStudioDate(
  utcString: string,
  pattern = "EEE, MMM d",
): string {
  return formatInTimeZone(new Date(utcString), STUDIO_TIMEZONE, pattern);
}

export function formatStudioTime(utcString: string): string {
  return formatInTimeZone(new Date(utcString), STUDIO_TIMEZONE, "hh:mm a");
}

export function formatStudioTime24(utcString: string): string {
  return formatInTimeZone(new Date(utcString), STUDIO_TIMEZONE, "HH:mm");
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
