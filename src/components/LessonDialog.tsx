"use client";

import { useState, useMemo, useEffect } from "react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  DialogHeader,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";

import {
  scheduleLessonAction,
  cancelLessonAction,
  updateLessonTimeAction,
  getAvailableGroupClassesAction,
  joinGroupClassAction,
  getBusySlotsForDateAction,
} from "@/actions/lessons";

import {
  Clock,
  CalendarX2,
  CalendarPlus,
  Timer,
  User,
  Users,
  Loader2,
} from "lucide-react";
import {
  generateTimeSlots,
  isDateInPast,
  createUtcTimestamp,
  formatStudioDate,
  formatStudioTimeRange,
  formatStudioTime24,
  formatSlot12h,
  formatSlotRange12h,
  getStudioCalendarDate,
  getSlotAvailability,
  type BusySlot,
} from "@/lib/time-utils";
import StatusAlert, { StatusAlertState } from "./StatusAlert";
import {
  InfoViewProvider,
  InfoViewBox,
  useInfoView,
  type InfoHint,
} from "./InfoView";

const colorPalettes = [
  {
    bg: "bg-blue-50/80 dark:bg-blue-500/10",
    border: "border-blue-200 dark:border-blue-500/30",
    text: "text-blue-900 dark:text-blue-200",
    accent: "text-blue-500 dark:text-blue-400",
    badge: "bg-blue-100 dark:bg-blue-500/30 text-blue-700 dark:text-blue-200",
  },
  {
    bg: "bg-emerald-50/80 dark:bg-emerald-500/10",
    border: "border-emerald-200 dark:border-emerald-500/30",
    text: "text-emerald-900 dark:text-emerald-200",
    accent: "text-emerald-500 dark:text-emerald-400",
    badge:
      "bg-emerald-100 dark:bg-emerald-500/30 text-emerald-700 dark:text-emerald-200",
  },
  {
    bg: "bg-amber-50/80 dark:bg-amber-500/10",
    border: "border-amber-200 dark:border-amber-500/30",
    text: "text-amber-900 dark:text-amber-200",
    accent: "text-amber-500 dark:text-amber-400",
    badge:
      "bg-amber-100 dark:bg-amber-500/30 text-amber-700 dark:text-amber-200",
  },
  {
    bg: "bg-fuchsia-50/80 dark:bg-fuchsia-500/10",
    border: "border-fuchsia-200 dark:border-fuchsia-500/30",
    text: "text-fuchsia-900 dark:text-fuchsia-200",
    accent: "text-fuchsia-500 dark:text-fuchsia-400",
    badge:
      "bg-fuchsia-100 dark:bg-fuchsia-500/30 text-fuchsia-700 dark:text-fuchsia-200",
  },
  {
    bg: "bg-cyan-50/80 dark:bg-cyan-500/10",
    border: "border-cyan-200 dark:border-cyan-500/30",
    text: "text-cyan-900 dark:text-cyan-200",
    accent: "text-cyan-500 dark:text-cyan-400",
    badge: "bg-cyan-100 dark:bg-cyan-500/30 text-cyan-700 dark:text-cyan-200",
  },
  {
    bg: "bg-rose-50/80 dark:bg-rose-500/10",
    border: "border-rose-200 dark:border-rose-500/30",
    text: "text-rose-900 dark:text-rose-200",
    accent: "text-rose-500 dark:text-rose-400",
    badge: "bg-rose-100 dark:bg-rose-500/30 text-rose-700 dark:text-rose-200",
  },
];

const groupPalette = {
  bg: "bg-violet-500/10 dark:bg-violet-500/15",
  border: "border-violet-400/50 dark:border-violet-500/40",
  text: "text-violet-950 dark:text-violet-100",
  accent: "text-violet-600 dark:text-violet-400",
  badge:
    "bg-violet-500/20 text-violet-800 dark:text-violet-200 border border-violet-500/30",
};

const DURATION_OPTIONS = ["30", "60", "90", "120"];

export default function LessonDialog(props: any) {
  return (
    <InfoViewProvider
      defaultHint={{
        title: "Quick Tip",
        text: "Hover over any date, duration, or time slot to see details.",
        tone: "default",
      }}
    >
      <LessonDialogContent {...props} />
    </InfoViewProvider>
  );
}

function LessonDialogContent({ lesson, mode, studentId, studentName }: any) {
  const router = useRouter();
  const { bindInfo, clearHint } = useInfoView();

  const segments: any[] =
    lesson?.mergedLessons?.length > 1
      ? lesson.mergedLessons
      : lesson
        ? [lesson]
        : [];
  const isMergedBlock = segments.length > 1;
  const allMergedIds: string[] =
    lesson?.mergedLessonIds?.length > 0
      ? lesson.mergedLessonIds
      : lesson?.id
        ? [lesson.id]
        : [];

  const [open, setOpen] = useState(false);
  const [selectedSessionKey, setSelectedSessionKey] = useState<string>("0");
  const [lessonType, setLessonType] = useState<"individual" | "group" | null>(
    null,
  );
  const [availableGroups, setAvailableGroups] = useState<any[]>([]);
  const [isLoadingGroups, setIsLoadingGroups] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [selectedDuration, setSelectedDuration] = useState<string>("60");
  const [busySlots, setBusySlots] = useState<BusySlot[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  const [alertState, setAlertState] = useState<StatusAlertState>({
    isOpen: false,
    status: "success",
    title: "",
    message: "",
  });

  const isCancelingWholeBlock = isMergedBlock && selectedSessionKey === "ALL";
  const activeSegmentIndex = isCancelingWholeBlock
    ? 0
    : Math.min(
        Number(selectedSessionKey) || 0,
        Math.max(0, segments.length - 1),
      );
  const activeSegment = segments[activeSegmentIndex] || lesson;

  const timeSlots = useMemo(() => generateTimeSlots("09:00", "20:00", 30), []);

  const shouldFetchSlots =
    open &&
    Boolean(selectedDate) &&
    !isCancelingWholeBlock &&
    ((mode === "upcoming" && !lesson?.group_class_id) ||
      (mode === "mobile-schedule" && lessonType === "individual"));

  const selectedDateKey = selectedDate
    ? format(selectedDate, "yyyy-MM-dd")
    : "";
  const excludeLessonId = mode === "upcoming" ? activeSegment?.id : undefined;

  useEffect(() => {
    if (!shouldFetchSlots || !selectedDateKey) {
      setBusySlots([]);
      setIsLoadingSlots(false);
      return;
    }

    let cancelled = false;
    setIsLoadingSlots(true);

    getBusySlotsForDateAction(selectedDateKey, excludeLessonId).then((res) => {
      if (cancelled) return;
      setBusySlots(res?.data || []);
      setIsLoadingSlots(false);
    });

    return () => {
      cancelled = true;
    };
  }, [shouldFetchSlots, selectedDateKey, excludeLessonId]);

  const slotAvailabilityMap = useMemo(() => {
    const map: Record<
      string,
      { maxMinutes: number; blockedBy: "group" | "lesson" | null }
    > = {};
    if (!selectedDate) return map;
    for (const slot of timeSlots) {
      map[slot] = getSlotAvailability(selectedDate, slot, busySlots);
    }
    return map;
  }, [selectedDate, timeSlots, busySlots]);

  const selectedDurationNum = Number(selectedDuration) || 60;

  const selectedTimeMaxMinutes =
    selectedTime && slotAvailabilityMap[selectedTime]
      ? slotAvailabilityMap[selectedTime].maxMinutes
      : Infinity;

  useEffect(() => {
    if (isLoadingSlots || !selectedDate || !selectedTime) return;
    const avail = slotAvailabilityMap[selectedTime];
    if (avail && avail.maxMinutes < selectedDurationNum) {
      setSelectedTime("");
    }
  }, [
    isLoadingSlots,
    selectedDate,
    selectedTime,
    selectedDurationNum,
    slotAvailabilityMap,
  ]);

  const isDurationDisabled = (durStr: string) => {
    const dur = Number(durStr);
    if (!selectedDate || isLoadingSlots) return false;
    if (selectedTime) {
      return dur > selectedTimeMaxMinutes;
    }
    return !timeSlots.some(
      (slot) => (slotAvailabilityMap[slot]?.maxMinutes ?? Infinity) >= dur,
    );
  };

  const handleDateSelect = (newDate: Date | undefined) => {
    setSelectedDate(newDate);
    setSelectedTime("");
    clearHint();
  };

  const loadSegmentIntoForm = (index: number) => {
    const seg = segments[index];
    if (!seg) return;
    setSelectedSessionKey(String(index));
    setSelectedDate(getStudioCalendarDate(seg.lesson_date));
    setSelectedTime(formatStudioTime24(seg.lesson_date));
    setSelectedDuration(seg.duration?.toString() || "60");
    clearHint();
  };

  const handleSessionDropdownChange = (val: string) => {
    if (val === "ALL") {
      setSelectedSessionKey("ALL");
      clearHint();
      return;
    }
    loadSegmentIntoForm(Number(val));
  };

  const getSelectedSessionLabel = () => {
    if (selectedSessionKey === "ALL") {
      return `Entire Block (Cancel all ${segments.length} sessions)`;
    }
    const seg = segments[activeSegmentIndex];
    if (!seg) return "Select session";
    return `Session ${activeSegmentIndex + 1}: ${formatStudioTimeRange(seg.lesson_date, seg.duration)} (${seg.duration || 60}m)`;
  };

  const closeAlert = () => {
    const isError = alertState.status === "error";
    setAlertState((prev) => ({ ...prev, isOpen: false }));
    if (!isError) {
      setOpen(false);
      clearHint();
      router.refresh();
    }
  };

  const handleSelectGroupPath = async () => {
    setLessonType("group");
    setIsLoadingGroups(true);
    const result = await getAvailableGroupClassesAction();
    if (result?.data) setAvailableGroups(result.data);
    setIsLoadingGroups(false);
  };

  const getDurationHint = (dur: string, disabled: boolean): InfoHint => {
    if (disabled && selectedTime) {
      return {
        title: `Only ${selectedTimeMaxMinutes}m Fits`,
        text: `Only ${selectedTimeMaxMinutes}m is free at ${formatSlot12h(selectedTime)}. Tap that time again to unselect it or pick a shorter duration.`,
        tone: "warning",
      };
    }
    if (disabled) {
      return {
        title: `${dur}m Unavailable`,
        text: `No ${dur}-minute window is open on this date. Try a shorter duration or another day.`,
        tone: "warning",
      };
    }
    return {
      title: `Lesson Length — ${dur} min`,
      text: `Sets the total length of the lesson to ${dur} minutes.`,
      tone: "info",
    };
  };

  const getSlotHint = (
    slot: string,
    avail: { maxMinutes: number; blockedBy: "group" | "lesson" | null },
  ): InfoHint => {
    const label12h = formatSlot12h(slot);
    if (avail.maxMinutes === 0) {
      return avail.blockedBy === "group"
        ? {
            title: `${label12h} — Group Class`,
            text: `Reserved for a scheduled studio group class and cannot be booked.`,
            tone: "muted",
          }
        : {
            title: `${label12h} — Already Booked`,
            text: `This time is already taken by another lesson.`,
            tone: "muted",
          };
    }
    if (avail.maxMinutes < selectedDurationNum) {
      return {
        title: `${label12h} — Max ${avail.maxMinutes}m`,
        text: `You can book a lesson for up to ${avail.maxMinutes} min here before the next class. Switch duration to ${avail.maxMinutes}m to unlock.`,
        tone: "warning",
      };
    }
    return {
      title: `Start at ${label12h}`,
      text: `Lesson will run ${formatSlotRange12h(slot, selectedDurationNum)} (${selectedDurationNum}m).`,
      tone: "info",
    };
  };

  const renderDurationAndInfoBox = (label: string) => (
    <div className="flex flex-col gap-4 animate-in fade-in duration-200">
      <div className="flex flex-col gap-2.5">
        <label className="h-5 text-sm font-semibold flex items-center gap-2 text-foreground leading-none">
          <Timer className="h-4 w-4 text-muted-foreground shrink-0" />
          <span>{label}</span>
        </label>
        <div className="grid grid-cols-4 gap-2">
          {DURATION_OPTIONS.map((dur) => {
            const disabled = isDurationDisabled(dur);
            const isActive = selectedDuration === dur;
            return (
              <div
                key={dur}
                className="w-full"
                {...bindInfo(getDurationHint(dur, disabled))}
              >
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    if (disabled) return;
                    setSelectedDuration(dur);
                  }}
                  className={`w-full h-10 text-sm font-medium rounded-xl border flex items-center justify-center transition-colors ${
                    disabled
                      ? "bg-muted/40 border-border/50 text-muted-foreground/40 line-through cursor-not-allowed"
                      : isActive
                        ? "bg-primary text-primary-foreground border-primary shadow-md cursor-pointer"
                        : "bg-background border-border hover:bg-muted text-foreground cursor-pointer"
                  }`}
                >
                  {dur}m
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <InfoViewBox />
    </div>
  );

  const renderTimeGrid = (label: string) => (
    <div className="flex flex-col gap-2.5 animate-in fade-in duration-300">
      <div className="h-5 shrink-0 flex items-center justify-between gap-2">
        <label className="text-sm font-semibold flex items-center gap-2 text-foreground leading-none">
          <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
          <span>{label}</span>
        </label>
        {isLoadingSlots && (
          <span className="text-xs text-muted-foreground flex items-center gap-1 leading-none">
            <Loader2 size={12} className="animate-spin" /> Checking...
          </span>
        )}
      </div>

      <div className="relative flex-1 min-h-[280px] md:min-h-0">
        <div className="h-full max-h-[280px] md:max-h-none md:absolute md:inset-0 overflow-y-auto pr-2 border border-border bg-muted/20 p-2.5 rounded-xl">
          {isLoadingSlots ? (
            <div className="h-full flex items-center justify-center py-12 text-muted-foreground text-xs gap-2">
              <Loader2 size={16} className="animate-spin text-primary" />
              Loading available slots...
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 pb-1">
              {timeSlots.map((slot) => {
                const avail = slotAvailabilityMap[slot] || {
                  maxMinutes: Infinity,
                  blockedBy: null,
                };
                const isOccupied = avail.maxMinutes === 0;
                const isTooShort =
                  !isOccupied && avail.maxMinutes < selectedDurationNum;
                const disabled = isOccupied || isTooShort;
                const isSelected = selectedTime === slot;

                const subLabel = isOccupied
                  ? avail.blockedBy === "group"
                    ? "Group"
                    : "Booked"
                  : isTooShort
                    ? `Max ${avail.maxMinutes}m`
                    : null;

                return (
                  <div
                    key={slot}
                    className="w-full"
                    {...bindInfo(getSlotHint(slot, avail))}
                  >
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        if (disabled) return;
                        setSelectedTime((prev) => (prev === slot ? "" : slot));
                      }}
                      className={`w-full min-h-[44px] py-1.5 px-2 text-sm font-medium rounded-xl border flex flex-col items-center justify-center leading-tight transition-colors ${
                        disabled
                          ? "bg-muted/40 border-border/40 text-muted-foreground/45 cursor-not-allowed"
                          : isSelected
                            ? "bg-primary text-primary-foreground border-primary shadow-md cursor-pointer"
                            : "bg-background border-border hover:bg-muted text-foreground cursor-pointer"
                      }`}
                    >
                      <span className={isOccupied ? "line-through" : ""}>
                        {formatSlot12h(slot)}
                      </span>
                      {subLabel && (
                        <span
                          className={`text-[10px] font-semibold mt-0.5 ${
                            isOccupied
                              ? "text-muted-foreground/60"
                              : "text-amber-600/80 dark:text-amber-400/80"
                          }`}
                        >
                          {subLabel}
                        </span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (mode === "view") {
    const lessonDate = formatStudioDate(lesson.lesson_date, "EEE, MMM d, yyyy");
    const lessonTimeRange = formatStudioTimeRange(
      lesson.lesson_date,
      lesson.duration,
    );
    const isGroupClass =
      Boolean(lesson.group_class_id) || lesson.lesson_type === "group";

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger className="w-full p-4 text-left border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all shadow-sm bg-slate-50 dark:bg-slate-900 group cursor-pointer flex justify-between items-center">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-bold text-sm text-slate-700 dark:text-slate-200 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                {lessonDate}
                {isGroupClass && lesson.topic ? ` • ${lesson.topic}` : ""}
              </p>
              {isMergedBlock && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                  {segments.length} back-to-back
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <Clock size={12} className="text-slate-400 dark:text-slate-500" />
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {lessonTimeRange}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            {lesson.duration > 0 && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                {lesson.duration}m
              </span>
            )}
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
              Done
            </span>
          </div>
        </DialogTrigger>
        <DialogContent className="theme-dashboard sm:max-w-md bg-background border-border text-foreground">
          <DialogHeader>
            <DialogTitle className="text-xl border-b border-border pb-4 flex items-center gap-2">
              {isGroupClass ? (
                <Users size={20} className="text-violet-500" />
              ) : (
                <User size={20} className="text-primary" />
              )}
              {isGroupClass ? "Group Class Details" : "1-on-1 Lesson Details"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">
                  Date & Time
                </h4>
                <p className="text-sm font-medium">
                  {lessonDate}
                  <br />
                  {lessonTimeRange}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">
                  Duration
                </h4>
                <p className="text-sm font-medium">
                  {lesson.duration > 0 ? `${lesson.duration} minutes` : "—"}
                  {isMergedBlock ? ` (${segments.length} sessions)` : ""}
                </p>
              </div>
            </div>
            {lesson.topic && (
              <div>
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">
                  Topic
                </h4>
                <p className="text-sm font-medium">{lesson.topic}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (mode === "upcoming") {
    const d = new Date(lesson.lesson_date);
    const lessonDateStr = formatStudioDate(lesson.lesson_date, "EEE, MMM d");
    const lessonTimeRangeStr = formatStudioTimeRange(
      lesson.lesson_date,
      lesson.duration,
    );

    const nowMs = Date.now();
    const startMs = d.getTime();
    const endMs = startMs + (lesson.duration || 60) * 60000;

    const isOngoing = nowMs >= startMs && nowMs < endMs;
    const isPending = lesson.status === "pending";
    const isGroupClass = Boolean(lesson.group_class_id);

    const persistentColorId =
      lesson.color_id !== undefined && lesson.color_id !== null
        ? lesson.color_id
        : 0;
    const palette = colorPalettes[persistentColorId % colorPalettes.length];

    const pendingPalette = {
      bg: "bg-slate-50 dark:bg-slate-900/50",
      border: "border-slate-300 dark:border-slate-700 border-dashed",
      text: "text-slate-600 dark:text-slate-300",
      accent: "text-slate-400 dark:text-slate-500",
      badge:
        "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300",
    };

    const activePalette = isGroupClass
      ? groupPalette
      : isPending
        ? pendingPalette
        : palette;

    const cardClasses = isOngoing
      ? "w-full text-left rounded-xl transition-all cursor-pointer shadow-md group border-2 border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 ring-4 ring-indigo-500/20 overflow-hidden"
      : `w-full text-left border rounded-xl transition-all cursor-pointer shadow-sm group overflow-hidden ${activePalette.bg} ${activePalette.border} hover:opacity-85`;

    const statusPill = (
      <span
        className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
          isPending
            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"
            : "bg-emerald-100 dark:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300"
        }`}
      >
        {isPending ? "Pending Approval" : "Confirmed"}
      </span>
    );

    return (
      <>
        <Dialog
          open={open}
          onOpenChange={(val) => {
            setOpen(val);
            clearHint();
            if (val) {
              loadSegmentIntoForm(0);
            }
          }}
        >
          <DialogTrigger className={cardClasses}>
            {studentName ? (
              <div className="flex items-stretch w-full">
                <div
                  className={`w-1/4 min-w-[84px] p-3 flex flex-col justify-center items-center border-r ${
                    isOngoing
                      ? "border-indigo-200 dark:border-indigo-500/30"
                      : isGroupClass
                        ? "border-violet-400/40 bg-violet-500/15"
                        : isPending
                          ? "border-slate-200 dark:border-slate-700 bg-slate-100/30 dark:bg-slate-800/30"
                          : palette.border + " bg-black/5 dark:bg-white/5"
                  }`}
                >
                  <p
                    className={`font-extrabold text-xs sm:text-sm text-center truncate w-full ${isOngoing ? "text-indigo-800 dark:text-indigo-200" : activePalette.text}`}
                    title={studentName}
                  >
                    {studentName}
                  </p>
                </div>
                <div className="flex-1 flex justify-between items-center gap-3 w-3/4 p-3 sm:p-4">
                  <div className="flex flex-col gap-0.5 min-w-0">
                    {isGroupClass && lesson.topic && (
                      <p className="text-xs font-bold text-foreground truncate">
                        {lesson.topic}
                      </p>
                    )}
                    <div className="flex items-center gap-2 flex-wrap">
                      <p
                        className={`font-bold text-sm ${isOngoing ? "text-indigo-700 dark:text-indigo-300" : activePalette.text}`}
                      >
                        {isOngoing ? "ONGOING" : lessonDateStr}
                      </p>
                      {isMergedBlock && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                          {segments.length} back-to-back
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Clock
                        size={12}
                        className={`${isOngoing ? "text-indigo-500 dark:text-indigo-400 animate-pulse" : activePalette.accent}`}
                      />
                      <p
                        className={`text-xs font-medium ${isOngoing ? "text-indigo-700 dark:text-indigo-300" : activePalette.text}`}
                      >
                        {lessonTimeRangeStr}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    {lesson.duration > 0 && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isOngoing ? "bg-indigo-200 dark:bg-indigo-500/30 text-indigo-800 dark:text-indigo-200" : activePalette.badge}`}
                      >
                        {lesson.duration}m
                      </span>
                    )}
                    {statusPill}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex justify-between items-center gap-3 w-full p-4">
                <div className="flex flex-col gap-0.5 text-left min-w-0">
                  {isGroupClass && lesson.topic && (
                    <p className="text-xs font-bold text-foreground truncate">
                      {lesson.topic}
                    </p>
                  )}
                  <div className="flex items-center gap-2 flex-wrap">
                    <p
                      className={`font-bold text-sm ${isOngoing ? "text-indigo-700 dark:text-indigo-300" : activePalette.text}`}
                    >
                      {isOngoing ? "ONGOING" : lessonDateStr}
                    </p>
                    {isMergedBlock && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                        {segments.length} back-to-back
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Clock
                      size={12}
                      className={`${isOngoing ? "text-indigo-500 dark:text-indigo-400 animate-pulse" : activePalette.accent}`}
                    />
                    <p
                      className={`text-xs font-medium ${isOngoing ? "text-indigo-700 dark:text-indigo-300" : activePalette.text}`}
                    >
                      {lessonTimeRangeStr}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  {lesson.duration > 0 && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isOngoing ? "bg-indigo-200 dark:bg-indigo-500/30 text-indigo-800 dark:text-indigo-200" : activePalette.badge}`}
                    >
                      {lesson.duration}m
                    </span>
                  )}
                  {statusPill}
                </div>
              </div>
            )}
          </DialogTrigger>

          <DialogContent
            className={`theme-dashboard ${isGroupClass || isCancelingWholeBlock ? "sm:max-w-md" : "sm:max-w-3xl"} w-[95%] p-6 max-h-[90vh] overflow-y-auto rounded-xl bg-background border-border text-foreground`}
          >
            <DialogHeader>
              <DialogTitle className="text-xl font-bold mb-2 flex items-center gap-2">
                {isGroupClass ? (
                  <>
                    <Users size={20} className="text-violet-500" /> Group Class
                    Details
                  </>
                ) : (
                  <>
                    <User size={20} className="text-primary" /> Manage 1-on-1
                    Lesson
                  </>
                )}
              </DialogTitle>
            </DialogHeader>

            {isGroupClass ? (
              <div className="space-y-5 pt-1">
                <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/30 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-base text-foreground flex items-center gap-2">
                      <Users size={16} className="text-violet-500" />
                      {lesson.topic || "Group Class"}
                    </p>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                      Confirmed
                    </span>
                  </div>
                  <p className="text-sm text-foreground/90 font-medium">
                    {formatStudioDate(lesson.lesson_date, "EEE, MMM d, yyyy")} •{" "}
                    {lessonTimeRangeStr} ({lesson.duration || 60}m)
                  </p>
                  <p className="text-xs text-muted-foreground pt-1">
                    Group classes follow a fixed studio schedule and cannot be
                    rescheduled individually.
                  </p>
                </div>

                <form
                  action={async (formData) => {
                    if (isSubmitting) return;
                    setIsSubmitting(true);
                    formData.append("lesson_id", lesson.id);
                    formData.append("student_id", studentId);
                    const result = await cancelLessonAction(formData);
                    setIsSubmitting(false);
                    if (result?.error)
                      setAlertState({
                        isOpen: true,
                        status: "error",
                        title: "Error",
                        message: result.error,
                      });
                    else
                      setAlertState({
                        isOpen: true,
                        status: "canceled",
                        title: "Canceled",
                        message: "Removed from this group class.",
                      });
                  }}
                >
                  <Button
                    type="submit"
                    variant="destructive"
                    disabled={isSubmitting}
                    className="w-full h-11 rounded-xl cursor-pointer"
                  >
                    <CalendarX2 size={16} className="mr-2" />
                    {isSubmitting ? "Wait..." : "Leave Group Class"}
                  </Button>
                </form>
              </div>
            ) : (
              <>
                {isMergedBlock && (
                  <div className="space-y-1.5 pb-3 border-b border-border">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                      Select session to change or cancel
                    </label>
                    <Select
                      value={selectedSessionKey}
                      onValueChange={(val) =>
                        val && handleSessionDropdownChange(val)
                      }
                    >
                      <SelectTrigger className="w-full h-10 rounded-xl bg-background font-medium text-foreground">
                        <SelectValue>{getSelectedSessionLabel()}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {segments.map((seg, idx) => (
                          <SelectItem key={seg.id} value={String(idx)}>
                            Session {idx + 1}:{" "}
                            {formatStudioTimeRange(
                              seg.lesson_date,
                              seg.duration,
                            )}{" "}
                            ({seg.duration || 60}m)
                          </SelectItem>
                        ))}
                        <SelectItem value="ALL">
                          Entire Block (Cancel all {segments.length} sessions)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {isCancelingWholeBlock ? (
                  <div className="space-y-4 pt-2">
                    <div className="p-4 rounded-xl bg-destructive/5 border border-destructive/25 space-y-2">
                      <p className="text-sm font-bold text-foreground">
                        {lessonDateStr} • {lessonTimeRangeStr} (
                        {lesson.duration}m total)
                      </p>
                      <ul className="space-y-1 text-xs text-muted-foreground">
                        {segments.map((seg, idx) => (
                          <li key={seg.id}>
                            Session {idx + 1}:{" "}
                            {formatStudioTimeRange(
                              seg.lesson_date,
                              seg.duration,
                            )}{" "}
                            ({seg.duration || 60}m)
                          </li>
                        ))}
                      </ul>
                    </div>

                    <form
                      action={async () => {
                        if (isSubmitting) return;
                        setIsSubmitting(true);
                        let result: any = null;
                        for (const id of allMergedIds) {
                          const fd = new FormData();
                          fd.append("lesson_id", id);
                          fd.append("student_id", studentId);
                          result = await cancelLessonAction(fd);
                          if (result?.error) break;
                        }
                        setIsSubmitting(false);
                        if (result?.error)
                          setAlertState({
                            isOpen: true,
                            status: "error",
                            title: "Error",
                            message: result.error,
                          });
                        else
                          setAlertState({
                            isOpen: true,
                            status: "canceled",
                            title: "Canceled",
                            message: `All ${segments.length} back-to-back sessions have been canceled.`,
                          });
                      }}
                    >
                      <Button
                        type="submit"
                        variant="destructive"
                        disabled={isSubmitting}
                        className="w-full h-11 rounded-xl cursor-pointer font-bold"
                      >
                        <CalendarX2 size={16} className="mr-2" />
                        {isSubmitting
                          ? "Wait..."
                          : `Cancel Entire Block (${segments.length} Sessions)`}
                      </Button>
                    </form>
                  </div>
                ) : (
                  <>
                    <div className="flex gap-3 pb-4 mb-2 border-b border-border">
                      <div
                        className="flex-1"
                        {...bindInfo({
                          title: "Save New Schedule",
                          text: isMergedBlock
                            ? `Reschedules Session ${activeSegmentIndex + 1} and notifies the studio for approval.`
                            : "Reschedules this lesson and notifies the studio for approval.",
                          tone: "info",
                        })}
                      >
                        <Button
                          type="submit"
                          form={`update-form-${activeSegment.id}`}
                          disabled={
                            isSubmitting ||
                            isLoadingSlots ||
                            !selectedDate ||
                            !selectedTime
                          }
                          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-11 rounded-xl shadow-md cursor-pointer"
                        >
                          {isSubmitting
                            ? "Wait..."
                            : isMergedBlock
                              ? `Update Session ${activeSegmentIndex + 1}`
                              : "Update Details"}
                        </Button>
                      </div>
                      <form
                        action={async (formData) => {
                          if (isSubmitting) return;
                          setIsSubmitting(true);
                          formData.append("lesson_id", activeSegment.id);
                          formData.append("student_id", studentId);
                          const result = await cancelLessonAction(formData);
                          setIsSubmitting(false);
                          if (result?.error)
                            setAlertState({
                              isOpen: true,
                              status: "error",
                              title: "Error",
                              message: result.error,
                            });
                          else
                            setAlertState({
                              isOpen: true,
                              status: "canceled",
                              title: "Canceled",
                              message: "Lesson has been canceled.",
                            });
                        }}
                        className="flex-1"
                        {...bindInfo({
                          title: isMergedBlock
                            ? `Cancel Session ${activeSegmentIndex + 1}`
                            : "Cancel Lesson",
                          text: "Cancels this booking and frees the time slot immediately.",
                          tone: "warning",
                        })}
                      >
                        <Button
                          type="submit"
                          variant="destructive"
                          disabled={isSubmitting}
                          className="w-full h-11 rounded-xl cursor-pointer"
                        >
                          <CalendarX2 size={16} className="mr-2" />
                          {isMergedBlock
                            ? `Cancel Session ${activeSegmentIndex + 1}`
                            : "Cancel"}
                        </Button>
                      </form>
                    </div>

                    <form
                      id={`update-form-${activeSegment.id}`}
                      action={async (formData) => {
                        if (isSubmitting || !selectedDate || !selectedTime)
                          return;
                        setIsSubmitting(true);
                        try {
                          formData.append("lesson_id", activeSegment.id);
                          formData.append("student_id", studentId);
                          formData.append(
                            "date_part",
                            format(selectedDate, "yyyy-MM-dd"),
                          );
                          formData.append("time", selectedTime);
                          formData.append("duration", selectedDuration);
                          formData.append(
                            "utc_timestamp",
                            createUtcTimestamp(selectedDate, selectedTime),
                          );
                          const result = await updateLessonTimeAction(formData);
                          if (result?.error)
                            setAlertState({
                              isOpen: true,
                              status: "error",
                              title: "Conflict",
                              message: result.error,
                            });
                          else
                            setAlertState({
                              isOpen: true,
                              status: "success",
                              title: "Updated!",
                              message: "Schedule changed.",
                            });
                        } finally {
                          setIsSubmitting(false);
                        }
                      }}
                      className="space-y-6 pt-2"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                        <div className="flex flex-col gap-4">
                          <div
                            className="flex flex-col gap-2.5"
                            {...bindInfo({
                              title: "Lesson Date",
                              text: "Choose a future studio date (Atlantic Time) to check open slots.",
                              tone: "info",
                            })}
                          >
                            <label className="h-5 text-sm font-semibold flex items-center gap-2 text-foreground leading-none">
                              <CalendarPlus className="h-4 w-4 text-muted-foreground shrink-0" />
                              <span>Update Date</span>
                            </label>
                            <div className="flex justify-center border border-border rounded-xl p-2 bg-muted/50 shadow-sm">
                              <Calendar
                                mode="single"
                                selected={selectedDate}
                                onSelect={handleDateSelect}
                                disabled={isDateInPast}
                                className="bg-transparent cursor-pointer text-foreground"
                              />
                            </div>
                          </div>
                          {selectedDate &&
                            renderDurationAndInfoBox("Update Duration")}
                        </div>

                        {selectedDate && renderTimeGrid("Update Time")}
                      </div>
                    </form>
                  </>
                )}
              </>
            )}
          </DialogContent>
        </Dialog>
        <StatusAlert {...alertState} onClose={closeAlert} />
      </>
    );
  }

  if (mode === "mobile-schedule") {
    const bookingTitle =
      lessonType === "individual"
        ? "Book a 1-on-1 Lesson"
        : lessonType === "group"
          ? "Join a Group Class"
          : "Book a Lesson";

    return (
      <>
        <Dialog
          open={open}
          onOpenChange={(val) => {
            setOpen(val);
            clearHint();
            if (val) {
              setSelectedDate(undefined);
              setSelectedTime("");
              setSelectedDuration("60");
              setBusySlots([]);
              setLessonType(null);
            }
          }}
        >
          <DialogTrigger className="w-full sm:w-auto h-11 px-6 bg-primary text-primary-foreground rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-primary/90 active:scale-95 transition-all shadow-sm cursor-pointer whitespace-nowrap">
            <CalendarPlus size={18} /> Schedule Lesson
          </DialogTrigger>

          <DialogContent className="theme-dashboard sm:max-w-3xl w-[95%] max-h-[90vh] overflow-y-auto rounded-xl bg-background border-border text-foreground">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">
                {bookingTitle}
              </DialogTitle>
            </DialogHeader>
            {!lessonType && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                <button
                  onClick={() => setLessonType("individual")}
                  className="flex flex-col items-center justify-center gap-3 p-6 border-2 border-border rounded-2xl hover:border-primary hover:bg-muted group cursor-pointer transition-colors"
                >
                  <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <User
                      className="text-muted-foreground group-hover:text-primary"
                      size={24}
                    />
                  </div>
                  <div className="text-center">
                    <h3 className="font-bold text-foreground">1-on-1 Lesson</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      Book a private session
                    </p>
                  </div>
                </button>
                <button
                  onClick={handleSelectGroupPath}
                  className="flex flex-col items-center justify-center gap-3 p-6 border-2 border-border rounded-2xl hover:border-primary hover:bg-muted group cursor-pointer transition-colors"
                >
                  <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <Users
                      className="text-muted-foreground group-hover:text-primary"
                      size={24}
                    />
                  </div>
                  <div className="text-center">
                    <h3 className="font-bold text-foreground">Group Class</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      Join an upcoming group
                    </p>
                  </div>
                </button>
              </div>
            )}

            {lessonType === "individual" && (
              <form
                action={async (formData) => {
                  if (isSubmitting || !selectedDate || !selectedTime) return;
                  setIsSubmitting(true);
                  try {
                    formData.append("student_id", studentId);
                    formData.append("date", format(selectedDate, "yyyy-MM-dd"));
                    formData.append("time", selectedTime);
                    formData.append("duration", selectedDuration);
                    formData.append(
                      "utc_timestamp",
                      createUtcTimestamp(selectedDate, selectedTime),
                    );
                    const result = await scheduleLessonAction(formData);
                    if (result?.error)
                      setAlertState({
                        isOpen: true,
                        status: "error",
                        title: "Conflict",
                        message: result.error,
                      });
                    else
                      setAlertState({
                        isOpen: true,
                        status: "success",
                        title: "Request Sent!",
                        message: "The lesson is pending admin approval.",
                      });
                  } catch (err: any) {
                    setAlertState({
                      isOpen: true,
                      status: "error",
                      title: "System Error",
                      message: err.message || "An error occurred.",
                    });
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                className="space-y-6 pt-2"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                  <div className="flex flex-col gap-4">
                    <div
                      className="flex flex-col gap-2.5"
                      {...bindInfo({
                        title: "Step 1 — Lesson Date",
                        text: "Pick a future studio date (Atlantic Time) to load open slots.",
                        tone: "info",
                      })}
                    >
                      <label className="h-5 text-sm font-semibold flex items-center gap-2 text-foreground leading-none">
                        <CalendarPlus className="h-4 w-4 text-muted-foreground shrink-0" />
                        <span>Step 1: Select Date</span>
                      </label>
                      <div className="flex justify-center border border-border rounded-xl p-2 bg-muted/50 shadow-sm">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={handleDateSelect}
                          disabled={isDateInPast}
                          className="bg-transparent cursor-pointer text-foreground"
                        />
                      </div>
                    </div>
                    {selectedDate &&
                      renderDurationAndInfoBox("Step 2: Select Duration")}
                  </div>

                  {selectedDate && renderTimeGrid("Step 3: Select Time")}
                </div>
                <div className="flex gap-3 pt-4 border-t border-border mt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setLessonType(null);
                      clearHint();
                    }}
                    className="h-12 px-6 rounded-xl border-border hover:bg-muted cursor-pointer text-foreground"
                  >
                    Back
                  </Button>
                  <div
                    className="flex-1"
                    {...bindInfo(
                      !selectedDate || !selectedTime
                        ? {
                            title: "Select Date & Time",
                            text: "Pick a date and an available time slot to submit your request.",
                            tone: "muted",
                          }
                        : {
                            title: "Send Lesson Request",
                            text: `Requests a ${selectedDurationNum}m lesson on ${format(selectedDate, "EEE, MMM d")} at ${formatSlot12h(selectedTime)}.`,
                            tone: "info",
                          },
                    )}
                  >
                    <Button
                      type="submit"
                      disabled={
                        isSubmitting ||
                        isLoadingSlots ||
                        !selectedDate ||
                        !selectedTime
                      }
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 text-lg rounded-xl shadow-md cursor-pointer"
                    >
                      {isSubmitting ? "Sending..." : "Request Schedule"}
                    </Button>
                  </div>
                </div>
              </form>
            )}

            {lessonType === "group" && (
              <div className="flex flex-col py-4 space-y-4">
                <h3 className="text-lg font-bold mb-2 text-foreground">
                  Available Group Classes
                </h3>
                {isLoadingGroups ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin"></div>
                    <p className="text-sm text-muted-foreground mt-4 font-medium">
                      Fetching schedule...
                    </p>
                  </div>
                ) : availableGroups.length > 0 ? (
                  <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2">
                    {availableGroups.map((group) => (
                      <div
                        key={group.id}
                        className="p-4 border border-violet-500/30 rounded-xl bg-violet-500/5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-violet-500 transition-colors"
                      >
                        <div>
                          <h4 className="font-bold text-foreground">
                            {group.title}
                          </h4>
                          <div className="flex items-center gap-3 mt-1.5 text-xs font-medium text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <CalendarPlus size={12} />{" "}
                              {formatStudioDate(group.class_date, "EEE, MMM d")}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock size={12} />{" "}
                              {formatStudioTimeRange(
                                group.class_date,
                                group.duration,
                              )}
                            </span>
                            <span className="flex items-center gap-1">
                              <Timer size={12} /> {group.duration}m
                            </span>
                          </div>
                        </div>
                        <form
                          action={async (formData) => {
                            if (isSubmitting) return;
                            setIsSubmitting(true);
                            try {
                              formData.append("student_id", studentId);
                              formData.append("group_class_id", group.id);
                              formData.append("class_date", group.class_date);
                              formData.append(
                                "duration",
                                group.duration.toString(),
                              );
                              formData.append("title", group.title);
                              const result =
                                await joinGroupClassAction(formData);
                              if (result?.error)
                                setAlertState({
                                  isOpen: true,
                                  status: "error",
                                  title: "Enrollment Failed",
                                  message: result.error,
                                });
                              else
                                setAlertState({
                                  isOpen: true,
                                  status: "success",
                                  title: "Enrolled in Group Class!",
                                  message: `Confirmed spot in "${group.title}".`,
                                });
                            } finally {
                              setIsSubmitting(false);
                            }
                          }}
                        >
                          <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg px-6 shadow-md cursor-pointer"
                          >
                            {isSubmitting ? "Joining..." : "Join Class"}
                          </Button>
                        </form>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 bg-muted/50 rounded-xl border border-dashed border-border">
                    <Users
                      size={32}
                      className="text-muted-foreground/50 mb-2"
                    />
                    <p className="text-sm text-muted-foreground">
                      No group classes are currently scheduled.
                    </p>
                  </div>
                )}
                <div className="w-full pt-4 mt-2 border-t border-border flex justify-start">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setLessonType(null)}
                    className="h-11 px-6 rounded-xl border-border hover:bg-muted cursor-pointer text-foreground"
                  >
                    Back
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
        <StatusAlert {...alertState} onClose={closeAlert} />
      </>
    );
  }

  return null;
}
