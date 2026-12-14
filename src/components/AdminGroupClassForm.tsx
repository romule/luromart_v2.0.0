"use client";

import { useState, useMemo, useEffect } from "react";
import { addMinutes, format, parse } from "date-fns";
import { useRouter } from "next/navigation";
import { CalendarPlus, Clock, Timer, Users, Plus, Loader2 } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import StatusAlert, { StatusAlertState } from "./StatusAlert";
import {
  InfoViewProvider,
  InfoViewBox,
  useInfoView,
  type InfoHint,
} from "./InfoView";
import {
  generateTimeSlots,
  isDateInPast,
  createUtcTimestamp,
  getSlotAvailability,
  type BusySlot,
} from "@/lib/time-utils";
import { createGroupClassAction } from "@/actions/admin";
import { getBusySlotsForDateAction } from "@/actions/lessons";

const DURATION_OPTIONS = ["30", "60", "90", "120"];

function formatSlot12h(slot: string) {
  return format(parse(slot, "HH:mm", new Date()), "h:mm a");
}

function formatSlotRange12h(slot: string, durationMins: number) {
  const start = parse(slot, "HH:mm", new Date());
  const end = addMinutes(start, durationMins);
  return `${format(start, "h:mm a")} – ${format(end, "h:mm a")}`;
}

export default function AdminGroupClassForm(props: { onSuccess?: () => void }) {
  return (
    <InfoViewProvider
      defaultHint={{
        title: "Quick Tip",
        text: "Hover over any field, duration, or time slot to see details.",
        tone: "default",
      }}
    >
      <AdminGroupClassFormContent {...props} />
    </InfoViewProvider>
  );
}

function AdminGroupClassFormContent({ onSuccess }: { onSuccess?: () => void }) {
  const router = useRouter();
  const { bindInfo, clearHint } = useInfoView();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alertState, setAlertState] = useState<StatusAlertState>({
    isOpen: false,
    status: "success",
    title: "",
    message: "",
  });

  const [title, setTitle] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState("");
  const [duration, setDuration] = useState("60");
  const [capacity, setCapacity] = useState("10");
  const [busySlots, setBusySlots] = useState<BusySlot[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  const timeSlots = useMemo(() => generateTimeSlots("09:00", "20:00", 30), []);
  const selectedDateKey = selectedDate
    ? format(selectedDate, "yyyy-MM-dd")
    : "";

  useEffect(() => {
    if (!selectedDateKey) {
      setBusySlots([]);
      setIsLoadingSlots(false);
      return;
    }

    let cancelled = false;
    setIsLoadingSlots(true);

    getBusySlotsForDateAction(selectedDateKey).then((res) => {
      if (cancelled) return;
      setBusySlots(res?.data || []);
      setIsLoadingSlots(false);
    });

    return () => {
      cancelled = true;
    };
  }, [selectedDateKey]);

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

  const durationNum = Number(duration) || 60;
  const selectedTimeMaxMinutes =
    selectedTime && slotAvailabilityMap[selectedTime]
      ? slotAvailabilityMap[selectedTime].maxMinutes
      : Infinity;

  useEffect(() => {
    if (isLoadingSlots || !selectedDate || !selectedTime) return;
    const avail = slotAvailabilityMap[selectedTime];
    if (avail && avail.maxMinutes < durationNum) {
      setSelectedTime("");
    }
  }, [
    isLoadingSlots,
    selectedDate,
    selectedTime,
    durationNum,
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
      title: `Class Duration — ${dur} min`,
      text: `Sets the group class length to ${dur} minutes.`,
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
            text: `Another group class is already scheduled at this time.`,
            tone: "muted",
          }
        : {
            title: `${label12h} — Already Booked`,
            text: `An individual lesson is already scheduled at this time.`,
            tone: "muted",
          };
    }
    if (avail.maxMinutes < durationNum) {
      return {
        title: `${label12h} — Max ${avail.maxMinutes}m`,
        text: `You can schedule up to ${avail.maxMinutes} min starting at ${label12h}. Switch duration to ${avail.maxMinutes}m to unlock.`,
        tone: "warning",
      };
    }
    return {
      title: `Start at ${label12h}`,
      text: `Group class will run ${formatSlotRange12h(slot, durationNum)} (${durationNum}m).`,
      tone: "info",
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !selectedDate || !selectedTime) {
      setAlertState({
        isOpen: true,
        status: "error",
        title: "Missing Fields",
        message: "Please fill out all fields.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("duration", duration);
      formData.append("max_capacity", capacity);
      formData.append(
        "utc_timestamp",
        createUtcTimestamp(selectedDate, selectedTime),
      );

      const result = await createGroupClassAction(formData);

      if (result?.error) {
        setAlertState({
          isOpen: true,
          status: "error",
          title: "Conflict Detected",
          message: result.error,
        });
      } else {
        setAlertState({
          isOpen: true,
          status: "success",
          title: "Class Created!",
          message: "The group class is now live and bookable.",
        });
        setTitle("");
        setSelectedDate(undefined);
        setSelectedTime("");
        setBusySlots([]);
        clearHint();
      }
    } catch (err: any) {
      setAlertState({
        isOpen: true,
        status: "error",
        title: "System Error",
        message: err.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-6 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div
            className="sm:col-span-2 flex flex-col gap-2"
            {...bindInfo({
              title: "Class Title",
              text: "Public name shown to parents when browsing and joining group classes.",
              tone: "info",
            })}
          >
            <label className="h-5 text-sm font-semibold text-foreground flex items-center gap-2 leading-none">
              <Users className="h-4 w-4 text-muted-foreground shrink-0" />
              <span>Class Title</span>
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Watercolor Basics (Ages 8-12)"
              className="bg-background border-input text-foreground"
            />
          </div>
          <div
            className="flex flex-col gap-2"
            {...bindInfo({
              title: "Max Capacity",
              text: "Maximum number of students allowed to enroll in this session.",
              tone: "info",
            })}
          >
            <label className="h-5 text-sm font-semibold text-foreground flex items-center gap-2 leading-none">
              <Users className="h-4 w-4 text-muted-foreground shrink-0" />
              <span>Max Capacity</span>
            </label>
            <Input
              type="number"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              min="1"
              className="bg-background border-input text-foreground"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* LEFT COLUMN: Calendar + Duration + Dynamic Info View Box */}
          <div className="flex flex-col gap-4">
            <div
              className="flex flex-col gap-2.5"
              {...bindInfo({
                title: "Class Date",
                text: "Pick a future studio date (Atlantic Time) to check open time slots.",
                tone: "info",
              })}
            >
              <label className="h-5 text-sm font-semibold text-foreground flex items-center gap-2 leading-none">
                <CalendarPlus className="h-4 w-4 text-muted-foreground shrink-0" />
                <span>Step 1: Select Date</span>
              </label>
              <div className="flex justify-center border border-border rounded-xl p-2 bg-muted/50 shadow-sm">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(d) => {
                    setSelectedDate(d);
                    setSelectedTime("");
                    clearHint();
                  }}
                  disabled={isDateInPast}
                  className="bg-transparent cursor-pointer text-foreground"
                />
              </div>
            </div>

            {selectedDate && (
              <div className="flex flex-col gap-4 animate-in fade-in duration-200">
                <div className="flex flex-col gap-2.5">
                  <label className="h-5 text-sm font-semibold text-foreground flex items-center gap-2 leading-none">
                    <Timer className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span>Step 2: Select Duration</span>
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {DURATION_OPTIONS.map((dur) => {
                      const disabled = isDurationDisabled(dur);
                      const isActive = duration === dur;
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
                              setDuration(dur);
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
            )}
          </div>

          {/* RIGHT COLUMN: Flush-aligned Time Grid */}
          {selectedDate && (
            <div className="flex flex-col gap-2.5 animate-in fade-in duration-300">
              <div className="h-5 shrink-0 flex items-center justify-between gap-2">
                <label className="text-sm font-semibold text-foreground flex items-center gap-2 leading-none">
                  <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span>Step 3: Select Time</span>
                </label>
                {isLoadingSlots && (
                  <span className="text-xs text-muted-foreground flex items-center gap-1 leading-none">
                    <Loader2 size={12} className="animate-spin" /> Checking...
                  </span>
                )}
              </div>

              <div className="relative flex-1 min-h-[280px] md:min-h-0">
                <div className="h-full max-h-[280px] md:max-h-none md:absolute md:inset-0 overflow-y-auto pr-2 border border-border p-2.5 rounded-xl bg-muted/20">
                  {isLoadingSlots ? (
                    <div className="h-full flex items-center justify-center py-12 text-muted-foreground text-xs gap-2">
                      <Loader2
                        size={16}
                        className="animate-spin text-primary"
                      />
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
                          !isOccupied && avail.maxMinutes < durationNum;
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
                                setSelectedTime((prev) =>
                                  prev === slot ? "" : slot,
                                );
                              }}
                              className={`w-full min-h-[44px] py-1.5 px-2 text-sm font-medium rounded-xl border flex flex-col items-center justify-center leading-tight transition-colors ${
                                disabled
                                  ? "bg-muted/40 border-border/40 text-muted-foreground/45 cursor-not-allowed"
                                  : isSelected
                                    ? "bg-primary text-primary-foreground border-primary shadow-md cursor-pointer"
                                    : "bg-background border-border hover:bg-muted text-foreground cursor-pointer"
                              }`}
                            >
                              <span
                                className={isOccupied ? "line-through" : ""}
                              >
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
          )}
        </div>

        <div
          {...bindInfo(
            !title || !selectedDate || !selectedTime
              ? {
                  title: "Complete All Fields",
                  text: "Enter a title, pick a date, and choose an open start time to publish.",
                  tone: "muted",
                }
              : {
                  title: "Publish Group Class",
                  text: `Creates "${title}" (${durationNum}m, up to ${capacity} students) on ${format(selectedDate, "EEE, MMM d")} at ${formatSlot12h(selectedTime)}.`,
                  tone: "info",
                },
          )}
        >
          <Button
            type="submit"
            disabled={
              isSubmitting || isLoadingSlots || !selectedDate || !selectedTime
            }
            className="w-full flex items-center justify-center gap-2 mt-4 bg-primary hover:bg-primary/90 text-primary-foreground h-12 text-lg rounded-xl transition-colors cursor-pointer shadow-md"
          >
            {isSubmitting ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Plus size={18} />
            )}{" "}
            {isSubmitting ? "Creating..." : "Schedule Group Class"}
          </Button>
        </div>
      </form>
      <StatusAlert
        {...alertState}
        onClose={() => {
          const isError = alertState.status === "error";
          setAlertState((prev) => ({ ...prev, isOpen: false }));
          if (!isError) {
            onSuccess?.();
            router.refresh();
          }
        }}
      />
    </>
  );
}
