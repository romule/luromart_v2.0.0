"use client";

import { useState, useMemo } from "react";
import {
  BookOpenCheck,
  User,
  Users,
  Clock,
  Calendar,
  Timer,
  PlusCircle,
  Trash2,
  FolderOpen,
  History,
  ChevronRight,
  ChevronLeft,
  LayoutDashboard,
} from "lucide-react";
import {
  ApproveDeclineButtons,
  DeleteGroupButton,
  AdminCancelLessonButton,
  AdminTrashButtons,
} from "@/components/AdminActionButtons";
import AdminGroupClassForm from "@/components/AdminGroupClassForm";
import AdminStudentsDirectory from "@/components/AdminStudentsDirectory";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatStudioDate, formatStudioTime } from "@/lib/time-utils";

type MainSection = "lessons" | "directory" | null;
type LessonCategory = "individual" | "group" | null;
type LessonStatus = "pending" | "scheduled" | "past" | "canceled" | null;

function extractStudentAndParent(lesson: any) {
  const studentObj = Array.isArray(lesson.students)
    ? lesson.students[0]
    : lesson.students;
  const parentObj = studentObj?.parents
    ? Array.isArray(studentObj.parents)
      ? studentObj.parents[0]
      : studentObj.parents
    : null;
  return {
    studentName: studentObj?.name || "Unknown Student",
    parentName: parentObj?.name || "Unknown Parent",
  };
}

function IndividualLessonCard({
  lesson,
  variant,
  showTypeBadge = false,
}: {
  lesson: any;
  variant: "pending" | "scheduled" | "past" | "canceled";
  showTypeBadge?: boolean;
}) {
  const dateStr = formatStudioDate(lesson.lesson_date, "EEE, MMM d");
  const timeStr = formatStudioTime(lesson.lesson_date);
  const { studentName, parentName } = extractStudentAndParent(lesson);

  const cardStyles = {
    pending:
      "border-2 border-amber-300/70 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-900/15",
    scheduled:
      "border border-emerald-300/60 dark:border-emerald-800/50 bg-emerald-50/60 dark:bg-emerald-900/15",
    past: "border border-border bg-muted/30",
    canceled:
      "border border-dashed border-border bg-muted/30 opacity-85 hover:opacity-100",
  }[variant];

  const accentColor = {
    pending: "text-amber-700 dark:text-amber-400",
    scheduled: "text-emerald-700 dark:text-emerald-400",
    past: "text-muted-foreground",
    canceled: "text-destructive",
  }[variant];

  return (
    <div
      className={`flex flex-col xl:flex-row xl:items-center justify-between p-4 rounded-xl shadow-sm gap-4 transition-all ${cardStyles}`}
    >
      <div className="flex flex-col gap-1.5">
        {/* ROW 1: Bold Date & Time Header */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {showTypeBadge && (
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/25">
              <User size={10} /> 1-on-1
            </span>
          )}
          <div
            className={`flex items-center gap-2.5 font-bold text-base text-foreground flex-wrap ${
              variant === "canceled"
                ? "line-through decoration-destructive/60"
                : ""
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={15} className={accentColor} /> {dateStr}
            </span>
            <span className="text-muted-foreground/50 font-normal">•</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={15} className={accentColor} /> {timeStr}
            </span>
          </div>
          <span className={`text-xs font-bold ${accentColor}`}>
            ({lesson.duration || 60}m)
          </span>
          {variant === "pending" && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-300">
              Pending
            </span>
          )}
          {variant === "past" && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">
              Completed
            </span>
          )}
          {variant === "canceled" && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">
              {lesson.status === "declined" ? "Declined" : "Canceled"}
            </span>
          )}
        </div>

        {/* ROW 2: Student & Parent Info */}
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground flex-wrap">
          <User size={14} className="shrink-0 opacity-75" />
          <span className="font-semibold text-foreground/85">
            {studentName}
          </span>
          <span>(Child of {parentName})</span>
        </div>
      </div>

      {variant === "pending" && (
        <ApproveDeclineButtons
          lessonId={lesson.id}
          studentId={lesson.student_id}
        />
      )}
      {variant === "scheduled" && (
        <AdminCancelLessonButton
          lessonId={lesson.id}
          studentName={studentName}
          lessonDate={dateStr}
          lessonTime={timeStr}
        />
      )}
      {variant === "canceled" && (
        <AdminTrashButtons lessonId={lesson.id} status={lesson.status} />
      )}
    </div>
  );
}

function GroupClassCard({
  group,
  variant,
  showTypeBadge = false,
}: {
  group: any;
  variant: "scheduled" | "past";
  showTypeBadge?: boolean;
}) {
  const dateStr = formatStudioDate(group.class_date, "EEE, MMM d");
  const timeStr = formatStudioTime(group.class_date);
  const enrolledCount = group.lessons?.length || 0;

  return (
    <div
      className={`flex flex-col p-5 rounded-xl shadow-sm gap-4 transition-colors border ${
        variant === "scheduled"
          ? "bg-violet-500/5 border-violet-500/30 hover:border-violet-500/60"
          : "bg-muted/30 border-border"
      }`}
    >
      <div className="flex flex-col sm:flex-row items-start justify-between w-full gap-4">
        <div className="space-y-1.5">
          {/* ROW 1: Bold Date & Time Header */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {showTypeBadge && (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-md bg-violet-500/20 text-violet-700 dark:text-violet-300 border border-violet-500/30">
                <Users size={10} /> Group
              </span>
            )}
            <div className="flex items-center gap-2.5 font-bold text-base text-foreground flex-wrap">
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={15} className="text-violet-500" /> {dateStr}
              </span>
              <span className="text-muted-foreground/50 font-normal">•</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock size={15} className="text-violet-500" /> {timeStr}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-violet-600 dark:text-violet-400">
              <Timer size={13} /> {group.duration}m
            </span>
            {variant === "past" && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">
                Past
              </span>
            )}
          </div>

          {/* ROW 2: Group Class Title */}
          <h4 className="font-semibold text-sm sm:text-base text-foreground/85 flex items-center gap-1.5">
            <Users size={14} className="text-violet-500 shrink-0" />
            {group.title}
          </h4>
        </div>

        {variant === "scheduled" && (
          <DeleteGroupButton
            classId={group.id}
            classTitle={group.title}
            enrolledCount={enrolledCount}
          />
        )}
      </div>

      <div className="w-full pt-1">
        <Dialog>
          <DialogTrigger className="w-full text-sm font-bold bg-violet-500/10 text-violet-700 dark:text-violet-300 px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 hover:bg-violet-500/20 transition-colors cursor-pointer border border-violet-500/20">
            <Users size={16} /> View Roster ({enrolledCount}/
            {group.max_capacity})
          </DialogTrigger>
          <DialogContent className="theme-dashboard sm:max-w-md bg-background border-border">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-foreground">
                Class Roster
              </DialogTitle>
            </DialogHeader>
            <div className="mt-2 space-y-4">
              <h4 className="font-semibold text-primary pb-2 border-b border-border">
                {group.title}
              </h4>
              {enrolledCount > 0 ? (
                <ul className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                  {group.lessons.map((l: any, i: number) => {
                    const { studentName, parentName } =
                      extractStudentAndParent(l);
                    return (
                      <li
                        key={l.id || i}
                        className="p-3 bg-muted/50 rounded-lg border border-border flex flex-col gap-1"
                      >
                        <span className="font-bold text-foreground text-sm flex items-center gap-2">
                          <User size={14} className="text-primary" />{" "}
                          {studentName}
                        </span>
                        <span className="text-xs text-muted-foreground font-medium pl-5">
                          Parent: {parentName}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 bg-muted/50 rounded-xl border border-dashed border-border">
                  <Users size={24} className="text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground italic">
                    No students are enrolled yet.
                  </p>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

function GroupEnrollmentRowCard({
  lesson,
  variant,
}: {
  lesson: any;
  variant: "pending" | "canceled";
}) {
  const dateStr = formatStudioDate(lesson.lesson_date, "EEE, MMM d");
  const timeStr = formatStudioTime(lesson.lesson_date);
  const { studentName, parentName } = extractStudentAndParent(lesson);

  return (
    <div className="flex flex-col xl:flex-row xl:items-center justify-between p-4 bg-muted/30 border border-border border-dashed rounded-xl shadow-sm gap-4 transition-all">
      <div className="flex flex-col gap-1.5">
        {/* ROW 1: Bold Date & Time Header */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div
            className={`flex items-center gap-2.5 font-bold text-base text-foreground flex-wrap ${
              variant === "canceled"
                ? "line-through decoration-destructive/60"
                : ""
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={15} className="text-destructive" /> {dateStr}
            </span>
            <span className="text-muted-foreground/50 font-normal">•</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={15} className="text-destructive" /> {timeStr}
            </span>
          </div>
          <span className="text-xs font-bold text-destructive">
            ({lesson.duration || 60}m)
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-md bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/25">
            <Users size={10} /> {lesson.topic || "Group Class"}
          </span>
        </div>

        {/* ROW 2: Student & Parent Info */}
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground flex-wrap">
          <User size={14} className="shrink-0 opacity-75" />
          <span className="font-semibold text-foreground/85">
            {studentName}
          </span>
          <span>(Child of {parentName})</span>
        </div>
      </div>

      {variant === "pending" ? (
        <ApproveDeclineButtons
          lessonId={lesson.id}
          studentId={lesson.student_id}
        />
      ) : (
        <AdminTrashButtons lessonId={lesson.id} status={lesson.status} />
      )}
    </div>
  );
}

export default function AdminTabs({
  individualBuckets,
  groupBuckets,
  studentDirectory,
}: {
  individualBuckets: {
    pending: any[];
    scheduled: any[];
    past: any[];
    canceled: any[];
  };
  groupBuckets: {
    pending: any[];
    scheduled: any[];
    past: any[];
    canceled: any[];
  };
  studentDirectory: any[];
}) {
  const [mainSection, setMainSection] = useState<MainSection>(null);
  const [lessonCategory, setLessonCategory] = useState<LessonCategory>(null);
  const [lessonStatus, setLessonStatus] = useState<LessonStatus>(null);
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);

  const isMainRailCollapsed =
    mainSection === "lessons" && lessonCategory !== null;

  const activeIndividualCount =
    individualBuckets.pending.length + individualBuckets.scheduled.length;
  const activeGroupCount =
    groupBuckets.pending.length + groupBuckets.scheduled.length;

  const mixedActiveFeed = useMemo(() => {
    const items = [
      ...individualBuckets.pending.map((l) => ({
        kind: "individual-pending" as const,
        sortMs: new Date(l.lesson_date).getTime(),
        data: l,
      })),
      ...individualBuckets.scheduled.map((l) => ({
        kind: "individual-scheduled" as const,
        sortMs: new Date(l.lesson_date).getTime(),
        data: l,
      })),
      ...groupBuckets.scheduled.map((g) => ({
        kind: "group-scheduled" as const,
        sortMs: new Date(g.class_date).getTime(),
        data: g,
      })),
    ];
    return items.sort((a, b) => a.sortMs - b.sortMs);
  }, [individualBuckets, groupBuckets]);

  const activeBuckets =
    lessonCategory === "individual"
      ? individualBuckets
      : lessonCategory === "group"
        ? groupBuckets
        : null;

  const statusItems = [
    {
      id: "pending" as const,
      label: "Pending",
      icon: <Clock size={16} className="text-amber-500" />,
      count: activeBuckets?.pending.length || 0,
    },
    {
      id: "scheduled" as const,
      label: "Scheduled",
      icon: <Calendar size={16} className="text-emerald-500" />,
      count: activeBuckets?.scheduled.length || 0,
    },
    {
      id: "past" as const,
      label: "Past",
      icon: <History size={16} className="text-muted-foreground" />,
      count: activeBuckets?.past.length || 0,
    },
    {
      id: "canceled" as const,
      label: "Canceled",
      icon: <Trash2 size={16} className="text-destructive" />,
      count: activeBuckets?.canceled.length || 0,
    },
  ];

  const handleSelectMain = (section: MainSection) => {
    setMainSection(section);
    setLessonCategory(null);
    setLessonStatus(null);
  };

  const handleSelectCategory = (cat: LessonCategory) => {
    setLessonCategory(cat);
    setLessonStatus(null);
  };

  const renderLaunchGroupDialog = () => (
    <Dialog open={isCreateGroupOpen} onOpenChange={setIsCreateGroupOpen}>
      <DialogTrigger className="bg-primary hover:bg-primary/90 text-primary-foreground px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap">
        <PlusCircle size={16} /> Launch New Group
      </DialogTrigger>
      <DialogContent className="theme-dashboard sm:max-w-3xl bg-background border-border max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Create Group Schedule</DialogTitle>
        </DialogHeader>
        <AdminGroupClassForm onSuccess={() => setIsCreateGroupOpen(false)} />
      </DialogContent>
    </Dialog>
  );

  const renderEmptyState = (text: string) => (
    <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-xl border border-dashed border-border text-center px-4">
      <p className="text-sm text-muted-foreground italic">{text}</p>
    </div>
  );

  const renderRightContent = () => {
    if (!mainSection) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 animate-in fade-in duration-300">
          <div className="w-16 h-16 rounded-2xl bg-muted/70 border border-border flex items-center justify-center mb-4">
            <LayoutDashboard size={30} className="text-muted-foreground/70" />
          </div>
          <h2 className="text-xl font-bold text-foreground">
            Select a Workspace Section
          </h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-sm">
            Choose <strong className="text-foreground">Lessons</strong> or{" "}
            <strong className="text-foreground">Student Directory</strong> from
            the left panel to view and manage your studio.
          </p>
        </div>
      );
    }

    if (mainSection === "directory") {
      return (
        <div className="flex flex-col flex-1 min-h-0 animate-in fade-in duration-200">
          <div className="shrink-0 flex items-center justify-between pb-4 mb-5 border-b border-border">
            <div className="flex items-center gap-2">
              <FolderOpen size={20} className="text-primary" />
              <h2 className="font-bold text-xl text-foreground">
                Student Directory
              </h2>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-muted text-muted-foreground">
              {studentDirectory.length} Students
            </span>
          </div>
          <AdminStudentsDirectory students={studentDirectory} />
        </div>
      );
    }

    if (mainSection === "lessons" && !lessonCategory) {
      return (
        <div className="flex flex-col flex-1 min-h-0 gap-5 animate-in fade-in duration-200">
          <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
            <div>
              <h2 className="font-bold text-xl text-foreground flex items-center gap-2">
                <BookOpenCheck size={20} className="text-primary" /> All Active
                Lessons
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Mixed view of active 1-on-1 and Group sessions. Pick a category
                on the left to filter by status.
              </p>
            </div>
            {renderLaunchGroupDialog()}
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto pr-1.5 pb-1 flex flex-col gap-3 max-h-[60dvh] lg:max-h-none">
            {mixedActiveFeed.length > 0
              ? mixedActiveFeed.map((item) => {
                  if (item.kind === "individual-pending") {
                    return (
                      <IndividualLessonCard
                        key={`ip-${item.data.id}`}
                        lesson={item.data}
                        variant="pending"
                        showTypeBadge={true}
                      />
                    );
                  }
                  if (item.kind === "individual-scheduled") {
                    return (
                      <IndividualLessonCard
                        key={`is-${item.data.id}`}
                        lesson={item.data}
                        variant="scheduled"
                        showTypeBadge={true}
                      />
                    );
                  }
                  return (
                    <GroupClassCard
                      key={`gs-${item.data.id}`}
                      group={item.data}
                      variant="scheduled"
                      showTypeBadge={true}
                    />
                  );
                })
              : renderEmptyState(
                  "No pending requests or upcoming classes right now.",
                )}
          </div>
        </div>
      );
    }

    if (mainSection === "lessons" && lessonCategory === "individual") {
      const heading = lessonStatus
        ? `Individual — ${lessonStatus.charAt(0).toUpperCase() + lessonStatus.slice(1)}`
        : "All Active Individual Classes";

      const showPending = !lessonStatus || lessonStatus === "pending";
      const showScheduled = !lessonStatus || lessonStatus === "scheduled";
      const showPast = lessonStatus === "past";
      const showCanceled = lessonStatus === "canceled";

      return (
        <div className="flex flex-col flex-1 min-h-0 gap-5 animate-in fade-in duration-200">
          <div className="shrink-0 flex items-center justify-between pb-4 border-b border-border">
            <h2 className="font-bold text-xl text-foreground flex items-center gap-2">
              <User size={20} className="text-primary" /> {heading}
            </h2>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto pr-1.5 pb-1 space-y-6 max-h-[60dvh] lg:max-h-none">
            {showPending && (
              <div className="space-y-3">
                {!lessonStatus && (
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Pending Requests ({individualBuckets.pending.length})
                  </h3>
                )}
                {individualBuckets.pending.length > 0
                  ? individualBuckets.pending.map((l) => (
                      <IndividualLessonCard
                        key={l.id}
                        lesson={l}
                        variant="pending"
                      />
                    ))
                  : renderEmptyState("No pending 1-on-1 requests.")}
              </div>
            )}

            {showScheduled && (
              <div className="space-y-3">
                {!lessonStatus && (
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Scheduled Classes ({individualBuckets.scheduled.length})
                  </h3>
                )}
                {individualBuckets.scheduled.length > 0
                  ? individualBuckets.scheduled.map((l) => (
                      <IndividualLessonCard
                        key={l.id}
                        lesson={l}
                        variant="scheduled"
                      />
                    ))
                  : renderEmptyState("No upcoming 1-on-1 classes scheduled.")}
              </div>
            )}

            {showPast && (
              <div className="space-y-3">
                {individualBuckets.past.length > 0
                  ? individualBuckets.past.map((l) => (
                      <IndividualLessonCard
                        key={l.id}
                        lesson={l}
                        variant="past"
                      />
                    ))
                  : renderEmptyState("No past 1-on-1 lessons recorded yet.")}
              </div>
            )}

            {showCanceled && (
              <div className="space-y-3">
                {individualBuckets.canceled.length > 0
                  ? individualBuckets.canceled.map((l) => (
                      <IndividualLessonCard
                        key={l.id}
                        lesson={l}
                        variant="canceled"
                      />
                    ))
                  : renderEmptyState("No canceled 1-on-1 lessons.")}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (mainSection === "lessons" && lessonCategory === "group") {
      const heading = lessonStatus
        ? `Group Classes — ${lessonStatus.charAt(0).toUpperCase() + lessonStatus.slice(1)}`
        : "Active Group Classes";

      return (
        <div className="flex flex-col flex-1 min-h-0 gap-5 animate-in fade-in duration-200">
          <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
            <h2 className="font-bold text-xl text-foreground flex items-center gap-2">
              <Users size={20} className="text-violet-500" /> {heading}
            </h2>
            {renderLaunchGroupDialog()}
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto pr-1.5 pb-1 space-y-4 max-h-[60dvh] lg:max-h-none">
            {lessonStatus === "pending" &&
              (groupBuckets.pending.length > 0
                ? groupBuckets.pending.map((l) => (
                    <GroupEnrollmentRowCard
                      key={l.id}
                      lesson={l}
                      variant="pending"
                    />
                  ))
                : renderEmptyState(
                    "No pending group requests — students enroll directly into open group classes.",
                  ))}

            {(!lessonStatus || lessonStatus === "scheduled") &&
              (groupBuckets.scheduled.length > 0
                ? groupBuckets.scheduled.map((g) => (
                    <GroupClassCard key={g.id} group={g} variant="scheduled" />
                  ))
                : renderEmptyState("No upcoming group classes scheduled."))}

            {lessonStatus === "past" &&
              (groupBuckets.past.length > 0
                ? groupBuckets.past.map((g) => (
                    <GroupClassCard key={g.id} group={g} variant="past" />
                  ))
                : renderEmptyState("No past group classes yet."))}

            {lessonStatus === "canceled" &&
              (groupBuckets.canceled.length > 0
                ? groupBuckets.canceled.map((l) => (
                    <GroupEnrollmentRowCard
                      key={l.id}
                      lesson={l}
                      variant="canceled"
                    />
                  ))
                : renderEmptyState("No canceled group enrollments."))}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col w-full rounded-3xl border border-border bg-muted/45 dark:bg-card/40 p-3 sm:p-4 shadow-sm">
      {/* MOBILE BREADCRUMB NAV (< lg) */}
      <div className="shrink-0 flex flex-col gap-2 mb-3 lg:hidden">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => handleSelectMain("lessons")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              mainSection === "lessons"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-card text-muted-foreground border border-border"
            }`}
          >
            <BookOpenCheck size={16} /> Lessons
          </button>
          <button
            type="button"
            onClick={() => handleSelectMain("directory")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              mainSection === "directory"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-card text-muted-foreground border border-border"
            }`}
          >
            <FolderOpen size={16} /> Student Directory
          </button>
        </div>

        {mainSection === "lessons" && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => handleSelectCategory("individual")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                lessonCategory === "individual"
                  ? "bg-primary/15 text-primary border-primary/30"
                  : "bg-card text-muted-foreground border-border"
              }`}
            >
              Individual ({activeIndividualCount})
            </button>
            <button
              type="button"
              onClick={() => handleSelectCategory("group")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                lessonCategory === "group"
                  ? "bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/30"
                  : "bg-card text-muted-foreground border-border"
              }`}
            >
              Group ({activeGroupCount})
            </button>
          </div>
        )}

        {mainSection === "lessons" && lessonCategory && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {statusItems.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() =>
                  setLessonStatus((prev) => (prev === st.id ? null : st.id))
                }
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer border transition-colors ${
                  lessonStatus === st.id
                    ? "bg-primary/15 text-primary border-primary/30"
                    : "bg-card text-muted-foreground border-border"
                }`}
              >
                {st.label}
                <span className="px-1.5 py-0.5 rounded bg-muted text-[10px]">
                  {st.count}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* DESKTOP FIXED-HEIGHT COLUMNS + INTERNAL SCROLL WINDOW */}
      <div className="flex-1 min-h-0 flex items-stretch gap-3 min-h-[520px] lg:min-h-0">
        {/* COLUMN 1: MAIN MENU */}
        <aside
          className={`hidden lg:flex flex-col shrink-0 rounded-2xl bg-card border border-border p-2 gap-1.5 transition-all duration-300 ease-out overflow-x-hidden overflow-y-auto ${
            isMainRailCollapsed ? "w-[62px]" : "w-56"
          }`}
        >
          {isMainRailCollapsed && (
            <button
              type="button"
              onClick={() => handleSelectCategory(null)}
              title="Expand Main Menu"
              className="flex items-center justify-center h-9 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer mb-1 shrink-0"
            >
              <ChevronLeft size={16} />
            </button>
          )}

          <button
            type="button"
            onClick={() => handleSelectMain("lessons")}
            title="Lessons"
            className={`flex items-center rounded-xl transition-all duration-200 cursor-pointer h-11 shrink-0 ${
              isMainRailCollapsed
                ? "justify-center px-0"
                : "justify-between px-3.5"
            } ${
              mainSection === "lessons"
                ? "bg-primary/12 text-primary font-bold shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground font-medium"
            }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <BookOpenCheck size={19} className="shrink-0" />
              {!isMainRailCollapsed && (
                <span className="text-sm truncate">Lessons</span>
              )}
            </span>
            {!isMainRailCollapsed && (
              <ChevronRight
                size={15}
                className={`shrink-0 transition-transform ${mainSection === "lessons" ? "translate-x-0.5 text-primary" : "opacity-50"}`}
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleSelectMain("directory")}
            title="Student Directory"
            className={`flex items-center rounded-xl transition-all duration-200 cursor-pointer h-11 shrink-0 ${
              isMainRailCollapsed
                ? "justify-center px-0"
                : "justify-between px-3.5"
            } ${
              mainSection === "directory"
                ? "bg-primary/12 text-primary font-bold shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground font-medium"
            }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <FolderOpen size={19} className="shrink-0" />
              {!isMainRailCollapsed && (
                <span className="text-sm truncate">Student Directory</span>
              )}
            </span>
          </button>
        </aside>

        {/* COLUMN 2: LESSONS SUB-GROUP */}
        <div
          className={`hidden lg:flex flex-col shrink-0 transition-all duration-300 ease-out overflow-hidden ${
            mainSection === "lessons"
              ? "w-48 opacity-100"
              : "w-0 opacity-0 pointer-events-none -ml-3"
          }`}
        >
          <div className="w-48 h-full rounded-2xl bg-card border border-border p-2 flex flex-col gap-1.5 overflow-y-auto">
            <p className="px-3 pt-1.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground shrink-0">
              Lesson Type
            </p>
            <button
              type="button"
              onClick={() => handleSelectCategory("individual")}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all cursor-pointer shrink-0 ${
                lessonCategory === "individual"
                  ? "bg-primary/12 text-primary font-bold shadow-xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground font-medium"
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <User size={16} className="shrink-0" />
                <span className="truncate">Individual</span>
              </span>
              <span className="flex items-center gap-1 shrink-0">
                <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground">
                  {activeIndividualCount}
                </span>
                <ChevronRight size={14} className="opacity-50" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectCategory("group")}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all cursor-pointer shrink-0 ${
                lessonCategory === "group"
                  ? "bg-violet-500/15 text-violet-700 dark:text-violet-300 font-bold shadow-xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground font-medium"
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Users size={16} className="shrink-0" />
                <span className="truncate">Group</span>
              </span>
              <span className="flex items-center gap-1 shrink-0">
                <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground">
                  {activeGroupCount}
                </span>
                <ChevronRight size={14} className="opacity-50" />
              </span>
            </button>
          </div>
        </div>

        {/* COLUMN 3: STATUS SUB-SUB-GROUP */}
        <div
          className={`hidden lg:flex flex-col shrink-0 transition-all duration-300 ease-out overflow-hidden ${
            mainSection === "lessons" && lessonCategory !== null
              ? "w-48 opacity-100"
              : "w-0 opacity-0 pointer-events-none -ml-3"
          }`}
        >
          <div className="w-48 h-full rounded-2xl bg-card border border-border p-2 flex flex-col gap-1.5 overflow-y-auto">
            <p className="px-3 pt-1.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground shrink-0">
              Status
            </p>
            {statusItems.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() =>
                  setLessonStatus((prev) => (prev === st.id ? null : st.id))
                }
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all cursor-pointer shrink-0 ${
                  lessonStatus === st.id
                    ? "bg-primary/12 text-primary font-bold shadow-xs"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground font-medium"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {st.icon}
                  <span>{st.label}</span>
                </span>
                <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground">
                  {st.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT CONTENT WINDOW */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-card rounded-2xl border border-border shadow-xs p-5 sm:p-7 overflow-hidden">
          {renderRightContent()}
        </div>
      </div>
    </div>
  );
}
