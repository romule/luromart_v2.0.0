"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Globe,
  GraduationCap,
  ShoppingBag,
  Home,
  UserRound,
  Paintbrush,
  Images,
  Mail,
  BookOpen,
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
  BellRing,
  CheckCheck,
  Loader2,
} from "lucide-react";
import {
  ApproveDeclineButtons,
  DeleteGroupButton,
  AdminCancelLessonButton,
  AdminTrashButtons,
} from "@/components/AdminActionButtons";
import AdminGroupClassForm from "@/components/AdminGroupClassForm";
import AdminStudentsDirectory from "@/components/AdminStudentsDirectory";
import AdminHomeworkDirectory from "@/components/AdminHomeworkDirectory";
import AdminMainPageEditor from "@/components/AdminMainPageEditor";
import {
  DEFAULT_MAIN_PAGE_CONTENT,
  type MainPageContent,
} from "@/lib/site-content";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  formatStudioDate,
  formatStudioTimeRange,
  mergeConsecutiveLessons,
} from "@/lib/time-utils";
import {
  classifyAdminNotification,
  computeSchoolAlertCounts,
  type AdminNotifItem,
} from "@/lib/notifications";
import { acknowledgeAdminNotificationsBatchAction } from "@/actions/admin";

type AdminPillar = "website" | "school" | "store" | null;
type WebsitePage =
  | "main"
  | "about"
  | "services"
  | "portfolio"
  | "contacts"
  | null;
type SchoolSection = "lessons" | "homework" | "directory" | null;
type LessonCategory = "individual" | "group" | null;
type LessonStatus = "pending" | "scheduled" | "past" | "canceled" | null;

const WEBSITE_PAGES: Array<{
  id: Exclude<WebsitePage, null>;
  label: string;
  route: string;
  description: string;
  icon: React.ReactNode;
}> = [
  {
    id: "main",
    label: "Main",
    route: "/",
    description:
      "Hero headline, artist tagline, featured background artwork, and primary call-to-action.",
    icon: <Home size={16} className="shrink-0" />,
  },
  {
    id: "about",
    label: "About Me",
    route: "/about",
    description:
      "Artist biography, exhibition history, story paragraphs, and portrait photo.",
    icon: <UserRound size={16} className="shrink-0" />,
  },
  {
    id: "services",
    label: "My Services",
    route: "/services",
    description:
      "Commission offerings, painting & illustration service cards, and inquiry prompts.",
    icon: <Paintbrush size={16} className="shrink-0" />,
  },
  {
    id: "portfolio",
    label: "My Works",
    route: "/portfolio",
    description:
      "Gallery artwork uploads, titles, categories, display ordering, and lightbox details.",
    icon: <Images size={16} className="shrink-0" />,
  },
  {
    id: "contacts",
    label: "Contacts",
    route: "/contacts",
    description:
      "Public email, studio phone number, Instagram & Facebook links, and footer credits.",
    icon: <Mail size={16} className="shrink-0" />,
  },
];

function AlertBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-extrabold leading-none shadow-xs">
      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
      {count > 99 ? "99+" : count}
    </span>
  );
}

function RailDot({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-destructive text-destructive-foreground text-[9px] font-extrabold leading-none flex items-center justify-center ring-2 ring-card animate-pulse">
      {count > 9 ? "9+" : count}
    </span>
  );
}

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
  const timeRangeStr = formatStudioTimeRange(
    lesson.lesson_date,
    lesson.duration,
  );
  const { studentName, parentName } = extractStudentAndParent(lesson);
  const mergedCount = lesson.mergedLessonIds?.length || 1;
  const isMerged = mergedCount > 1;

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
              <Clock size={15} className={accentColor} /> {timeRangeStr}
            </span>
          </div>
          <span className={`text-xs font-bold ${accentColor}`}>
            ({lesson.duration || 60}m)
          </span>
          {isMerged && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
              {mergedCount} back-to-back
            </span>
          )}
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
          mergedLessons={lesson.mergedLessons}
          studentId={lesson.student_id}
          studentName={studentName}
          lessonDate={dateStr}
        />
      )}
      {variant === "scheduled" && (
        <AdminCancelLessonButton
          lessonId={lesson.id}
          mergedLessons={lesson.mergedLessons}
          studentName={studentName}
          lessonDate={dateStr}
          lessonTime={timeRangeStr}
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
  const timeRangeStr = formatStudioTimeRange(group.class_date, group.duration);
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
                <Clock size={15} className="text-violet-500" /> {timeRangeStr}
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
  const timeRangeStr = formatStudioTimeRange(
    lesson.lesson_date,
    lesson.duration,
  );
  const { studentName, parentName } = extractStudentAndParent(lesson);

  return (
    <div className="flex flex-col xl:flex-row xl:items-center justify-between p-4 bg-muted/30 border border-border border-dashed rounded-xl shadow-sm gap-4 transition-all">
      <div className="flex flex-col gap-1.5">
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
              <Clock size={15} className="text-destructive" /> {timeRangeStr}
            </span>
          </div>
          <span className="text-xs font-bold text-destructive">
            ({lesson.duration || 60}m)
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-md bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/25">
            <Users size={10} /> {lesson.topic || "Group Class"}
          </span>
        </div>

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
          studentName={studentName}
          lessonDate={dateStr}
        />
      ) : (
        <AdminTrashButtons lessonId={lesson.id} status={lesson.status} />
      )}
    </div>
  );
}

function SectionActivityBanner({
  notifs,
  onMarkSeen,
  isClearing,
}: {
  notifs: AdminNotifItem[];
  onMarkSeen: (ids: string[]) => void;
  isClearing: boolean;
}) {
  if (notifs.length === 0) return null;

  const dismissibleIds = notifs
    .filter((n) => n.status === "canceled" || n.status.startsWith("notif_"))
    .map((n) => n.id);

  const describeNotif = (n: AdminNotifItem) => {
    const s = Array.isArray(n.students) ? n.students[0] : n.students;
    const name = s?.name || "Student";
    if (n.status === "pending") return `${name} has a pending request`;
    if (n.status === "notif_parent_new_lesson")
      return `${name} requested a new 1-on-1`;
    if (n.status === "notif_parent_rescheduled")
      return `${name} rescheduled a 1-on-1`;
    if (n.status === "notif_parent_joined_group")
      return `${name} joined ${n.topic || "a group"}`;
    if (n.status === "notif_homework_completed")
      return `${name} finished homework`;
    if (n.status === "notif_new_student") return `${name} registered`;
    if (n.status === "canceled")
      return n.group_class_id
        ? `${name} left ${n.topic || "group"}`
        : `${name} canceled a 1-on-1`;
    return `${name} update`;
  };

  return (
    <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-destructive/8 border border-destructive/25 text-xs">
      <div className="flex items-center gap-2 min-w-0">
        <BellRing
          size={14}
          className="text-destructive shrink-0 animate-pulse"
        />
        <span className="font-bold text-foreground shrink-0">
          {notifs.length} {notifs.length === 1 ? "alert" : "alerts"}:
        </span>
        <span className="text-muted-foreground truncate">
          {notifs.slice(0, 2).map(describeNotif).join(" • ")}
          {notifs.length > 2 ? ` +${notifs.length - 2} more` : ""}
        </span>
      </div>
      {dismissibleIds.length > 0 && (
        <button
          type="button"
          disabled={isClearing}
          onClick={() => onMarkSeen(dismissibleIds)}
          className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-lg bg-background hover:bg-muted border border-border text-foreground font-bold cursor-pointer shrink-0 disabled:opacity-50"
        >
          {isClearing ? (
            <Loader2 size={12} className="animate-spin" />
          ) : (
            <CheckCheck size={12} />
          )}
          Mark seen
        </button>
      )}
    </div>
  );
}

export default function AdminTabs({
  individualBuckets,
  groupBuckets,
  studentDirectory,
  homeworkItems = [],
  adminNotifications = [],
  mainPageContent = DEFAULT_MAIN_PAGE_CONTENT,
  initialNav,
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
  homeworkItems?: any[];
  adminNotifications?: AdminNotifItem[];
  mainPageContent?: MainPageContent;
  initialNav?: {
    pillar?: string;
    section?: string;
    category?: string;
    status?: string;
  };
}) {
  const router = useRouter();
  const [pillar, setPillar] = useState<AdminPillar>(null);
  const [websitePage, setWebsitePage] = useState<WebsitePage>(null);
  const [schoolSection, setSchoolSection] = useState<SchoolSection>(null);
  const [lessonCategory, setLessonCategory] = useState<LessonCategory>(null);
  const [lessonStatus, setLessonStatus] = useState<LessonStatus>(null);
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [isClearingNotifs, setIsClearingNotifs] = useState(false);

  // Sync deep-link clicks from the Ring Bell ("Open" / "Review")
  useEffect(() => {
    if (!initialNav?.pillar) return;
    if (
      initialNav.pillar === "website" ||
      initialNav.pillar === "school" ||
      initialNav.pillar === "store"
    ) {
      setPillar(initialNav.pillar);
    }
    if (
      initialNav.section === "lessons" ||
      initialNav.section === "homework" ||
      initialNav.section === "directory"
    ) {
      setSchoolSection(initialNav.section);
    } else if (initialNav.pillar === "school") {
      setSchoolSection(null);
    }
    if (
      initialNav.category === "individual" ||
      initialNav.category === "group"
    ) {
      setLessonCategory(initialNav.category);
    } else {
      setLessonCategory(null);
    }
    if (
      initialNav.status === "pending" ||
      initialNav.status === "scheduled" ||
      initialNav.status === "past" ||
      initialNav.status === "canceled"
    ) {
      setLessonStatus(initialNav.status);
    } else {
      setLessonStatus(null);
    }
  }, [
    initialNav?.pillar,
    initialNav?.section,
    initialNav?.category,
    initialNav?.status,
  ]);

  const alerts = useMemo(
    () => computeSchoolAlertCounts(adminNotifications),
    [adminNotifications],
  );

  const getNotifsFor = (filter: {
    section: "lessons" | "homework" | "directory";
    category?: "individual" | "group";
    status?: "pending" | "scheduled" | "canceled";
  }) =>
    adminNotifications.filter((n) => {
      const r = classifyAdminNotification(n);
      if (r.section !== filter.section) return false;
      if (filter.category && r.category !== filter.category) return false;
      if (filter.status && r.status !== filter.status) return false;
      return true;
    });

  const handleMarkSectionSeen = async (ids: string[]) => {
    if (ids.length === 0) return;
    setIsClearingNotifs(true);
    await acknowledgeAdminNotificationsBatchAction(ids);
    setIsClearingNotifs(false);
    router.refresh();
  };

  const mergedIndividual = useMemo(
    () => ({
      pending: mergeConsecutiveLessons(individualBuckets.pending, {
        sortOrder: "asc",
      }),
      scheduled: mergeConsecutiveLessons(individualBuckets.scheduled, {
        sortOrder: "asc",
      }),
      past: mergeConsecutiveLessons(individualBuckets.past, {
        sortOrder: "desc",
        ignoreStatus: true,
      }),
      canceled: individualBuckets.canceled,
    }),
    [individualBuckets],
  );

  const isPillarCollapsed =
    (pillar === "school" && schoolSection !== null) ||
    (pillar === "website" && websitePage !== null);

  const isSchoolSectionCollapsed =
    pillar === "school" &&
    schoolSection === "lessons" &&
    lessonCategory !== null;

  const activeIndividualCount =
    mergedIndividual.pending.length + mergedIndividual.scheduled.length;
  const activeGroupCount =
    groupBuckets.pending.length + groupBuckets.scheduled.length;

  const mixedActiveFeed = useMemo(() => {
    const items = [
      ...mergedIndividual.pending.map((l) => ({
        kind: "individual-pending" as const,
        sortMs: new Date(l.lesson_date).getTime(),
        data: l,
      })),
      ...mergedIndividual.scheduled.map((l) => ({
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
  }, [mergedIndividual, groupBuckets]);

  const activeBuckets =
    lessonCategory === "individual"
      ? mergedIndividual
      : lessonCategory === "group"
        ? groupBuckets
        : null;

  const statusItems = [
    {
      id: "pending" as const,
      label: "Pending",
      icon: <Clock size={16} className="text-amber-500" />,
      count: activeBuckets?.pending.length || 0,
      alertCount:
        lessonCategory === "individual"
          ? alerts.individualPending
          : alerts.groupPending,
    },
    {
      id: "scheduled" as const,
      label: "Scheduled",
      icon: <Calendar size={16} className="text-emerald-500" />,
      count: activeBuckets?.scheduled.length || 0,
      alertCount:
        lessonCategory === "individual"
          ? alerts.individualScheduled
          : alerts.groupScheduled,
    },
    {
      id: "past" as const,
      label: "Past",
      icon: <History size={16} className="text-muted-foreground" />,
      count: activeBuckets?.past.length || 0,
      alertCount: 0,
    },
    {
      id: "canceled" as const,
      label: "Canceled",
      icon: <Trash2 size={16} className="text-destructive" />,
      count: activeBuckets?.canceled.length || 0,
      alertCount:
        lessonCategory === "individual"
          ? alerts.individualCanceled
          : alerts.groupCanceled,
    },
  ];

  const handleSelectPillar = (next: AdminPillar) => {
    setPillar(next);
    setWebsitePage(null);
    setSchoolSection(null);
    setLessonCategory(null);
    setLessonStatus(null);
  };

  const handleSelectSchoolSection = (next: SchoolSection) => {
    setSchoolSection(next);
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
    if (!pillar) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 animate-in fade-in duration-300">
          <div className="w-16 h-16 rounded-2xl bg-muted/70 border border-border flex items-center justify-center mb-4">
            <LayoutDashboard size={30} className="text-muted-foreground/70" />
          </div>
          <h2 className="text-xl font-bold text-foreground">
            Welcome to Admin Panel
          </h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-sm">
            Choose <strong className="text-foreground">Website</strong>,{" "}
            <strong className="text-foreground">School</strong>, or{" "}
            <strong className="text-foreground">Store</strong> from the left
            sidebar to manage Luromart Studio.
          </p>
          {alerts.schoolTotal > 0 && (
            <button
              type="button"
              onClick={() => handleSelectPillar("school")}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-destructive/10 hover:bg-destructive/15 border border-destructive/30 text-destructive text-xs font-bold cursor-pointer transition-colors"
            >
              <BellRing size={14} className="animate-pulse" />
              {alerts.schoolTotal} unread update
              {alerts.schoolTotal > 1 ? "s" : ""} in School
            </button>
          )}
        </div>
      );
    }

    if (pillar === "website") {
      if (!websitePage) {
        return (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 animate-in fade-in duration-200">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
              <Globe size={26} className="text-primary" />
            </div>
            <h2 className="text-xl font-bold text-foreground">
              Website Content Manager
            </h2>
            <p className="text-sm text-muted-foreground mt-2 max-w-sm">
              Select a public page from the left column to edit its text,
              artwork, and contact details.
            </p>
          </div>
        );
      }

      const activePageMeta = WEBSITE_PAGES.find((p) => p.id === websitePage)!;
      return (
        <div className="flex flex-col flex-1 min-h-0 gap-5 animate-in fade-in duration-200">
          <div className="shrink-0 flex items-center justify-between pb-4 border-b border-border gap-3">
            <div className="flex items-center gap-2.5">
              <span className="text-primary">{activePageMeta.icon}</span>
              <div>
                <h2 className="font-bold text-xl text-foreground leading-tight">
                  {activePageMeta.label} Page
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Public route:{" "}
                  <code className="px-1.5 py-0.5 rounded bg-muted text-foreground font-mono text-[11px]">
                    {activePageMeta.route}
                  </code>
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
              CMS Ready
            </span>
          </div>

          {websitePage === "main" ? (
            <AdminMainPageEditor initialContent={mainPageContent} />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 rounded-2xl border border-dashed border-border bg-muted/25">
              <div className="w-12 h-12 rounded-xl bg-background border border-border flex items-center justify-center text-primary mb-3 shadow-xs">
                {activePageMeta.icon}
              </div>
              <h3 className="font-bold text-base text-foreground">
                {activePageMeta.label} Editor
              </h3>
              <p className="text-sm text-muted-foreground mt-1.5 max-w-md">
                {activePageMeta.description}
              </p>
            </div>
          )}
        </div>
      );
    }

    if (pillar === "store") {
      return (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 animate-in fade-in duration-200">
          <div className="w-16 h-16 rounded-2xl bg-muted/70 border border-border flex items-center justify-center mb-4">
            <ShoppingBag size={28} className="text-muted-foreground/70" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Online Store</h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-sm">
            Product listings, custom portrait commissions, paint-by-numbers
            kits, analytics, and order tracking will live here.
          </p>
        </div>
      );
    }

    if (pillar === "school") {
      if (!schoolSection) {
        return (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 animate-in fade-in duration-200">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
              <GraduationCap size={26} className="text-primary" />
            </div>
            <h2 className="text-xl font-bold text-foreground">Art School</h2>
            <p className="text-sm text-muted-foreground mt-2 max-w-sm">
              Pick <strong className="text-foreground">Lessons</strong>,{" "}
              <strong className="text-foreground">Homework</strong>, or{" "}
              <strong className="text-foreground">Student Directory</strong>{" "}
              from the left column.
            </p>
          </div>
        );
      }

      if (schoolSection === "homework") {
        const hwNotifs = getNotifsFor({ section: "homework" });
        const activeCount = homeworkItems.filter(
          (h) => h.status === "pending_homework",
        ).length;
        return (
          <div className="flex flex-col flex-1 min-h-0 gap-4 animate-in fade-in duration-200">
            <div className="shrink-0 flex items-center justify-between pb-4 border-b border-border gap-3">
              <div className="flex items-center gap-2">
                <BookOpen size={20} className="text-primary" />
                <h2 className="font-bold text-xl text-foreground">Homework</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-400">
                  {activeCount} Active
                </span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-muted text-muted-foreground">
                  {homeworkItems.length} Total
                </span>
              </div>
            </div>
            <SectionActivityBanner
              notifs={hwNotifs}
              onMarkSeen={handleMarkSectionSeen}
              isClearing={isClearingNotifs}
            />
            <AdminHomeworkDirectory
              homeworkItems={homeworkItems}
              students={studentDirectory}
            />
          </div>
        );
      }

      if (schoolSection === "directory") {
        const dirNotifs = getNotifsFor({ section: "directory" });
        return (
          <div className="flex flex-col flex-1 min-h-0 gap-4 animate-in fade-in duration-200">
            <div className="shrink-0 flex items-center justify-between pb-4 border-b border-border">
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
            <SectionActivityBanner
              notifs={dirNotifs}
              onMarkSeen={handleMarkSectionSeen}
              isClearing={isClearingNotifs}
            />
            <AdminStudentsDirectory students={studentDirectory} />
          </div>
        );
      }

      if (schoolSection === "lessons" && !lessonCategory) {
        const lessonNotifs = getNotifsFor({ section: "lessons" });
        return (
          <div className="flex flex-col flex-1 min-h-0 gap-4 animate-in fade-in duration-200">
            <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
              <div>
                <h2 className="font-bold text-xl text-foreground flex items-center gap-2">
                  <BookOpenCheck size={20} className="text-primary" /> All
                  Active Lessons
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Mixed view of active 1-on-1 and Group sessions. Pick a
                  category on the left to filter by status.
                </p>
              </div>
              {renderLaunchGroupDialog()}
            </div>

            <SectionActivityBanner
              notifs={lessonNotifs}
              onMarkSeen={handleMarkSectionSeen}
              isClearing={isClearingNotifs}
            />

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

      if (schoolSection === "lessons" && lessonCategory === "individual") {
        const heading = lessonStatus
          ? `Individual — ${lessonStatus.charAt(0).toUpperCase() + lessonStatus.slice(1)}`
          : "All Active Individual Classes";

        const showPending = !lessonStatus || lessonStatus === "pending";
        const showScheduled = !lessonStatus || lessonStatus === "scheduled";
        const showPast = lessonStatus === "past";
        const showCanceled = lessonStatus === "canceled";

        const sectionNotifs =
          lessonStatus === "past"
            ? []
            : getNotifsFor({
                section: "lessons",
                category: "individual",
                status: lessonStatus || undefined,
              });

        return (
          <div className="flex flex-col flex-1 min-h-0 gap-4 animate-in fade-in duration-200">
            <div className="shrink-0 flex items-center justify-between pb-4 border-b border-border">
              <h2 className="font-bold text-xl text-foreground flex items-center gap-2">
                <User size={20} className="text-primary" /> {heading}
              </h2>
            </div>

            <SectionActivityBanner
              notifs={sectionNotifs}
              onMarkSeen={handleMarkSectionSeen}
              isClearing={isClearingNotifs}
            />

            <div className="flex-1 min-h-0 overflow-y-auto pr-1.5 pb-1 space-y-6 max-h-[60dvh] lg:max-h-none">
              {showPending && (
                <div className="space-y-3">
                  {!lessonStatus && (
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      Pending Requests ({mergedIndividual.pending.length})
                    </h3>
                  )}
                  {mergedIndividual.pending.length > 0
                    ? mergedIndividual.pending.map((l) => (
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
                      Scheduled Classes ({mergedIndividual.scheduled.length})
                    </h3>
                  )}
                  {mergedIndividual.scheduled.length > 0
                    ? mergedIndividual.scheduled.map((l) => (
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
                  {mergedIndividual.past.length > 0
                    ? mergedIndividual.past.map((l) => (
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
                  {mergedIndividual.canceled.length > 0
                    ? mergedIndividual.canceled.map((l) => (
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

      if (schoolSection === "lessons" && lessonCategory === "group") {
        const heading = lessonStatus
          ? `Group Classes — ${lessonStatus.charAt(0).toUpperCase() + lessonStatus.slice(1)}`
          : "Active Group Classes";

        const sectionNotifs =
          lessonStatus === "past"
            ? []
            : getNotifsFor({
                section: "lessons",
                category: "group",
                status: lessonStatus || undefined,
              });

        return (
          <div className="flex flex-col flex-1 min-h-0 gap-4 animate-in fade-in duration-200">
            <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
              <h2 className="font-bold text-xl text-foreground flex items-center gap-2">
                <Users size={20} className="text-violet-500" /> {heading}
              </h2>
              {renderLaunchGroupDialog()}
            </div>

            <SectionActivityBanner
              notifs={sectionNotifs}
              onMarkSeen={handleMarkSectionSeen}
              isClearing={isClearingNotifs}
            />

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
                      <GroupClassCard
                        key={g.id}
                        group={g}
                        variant="scheduled"
                      />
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
            onClick={() => handleSelectPillar("website")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              pillar === "website"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-card text-muted-foreground border border-border"
            }`}
          >
            <Globe size={16} /> Website
          </button>
          <button
            type="button"
            onClick={() => handleSelectPillar("school")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              pillar === "school"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-card text-muted-foreground border border-border"
            }`}
          >
            <GraduationCap size={16} /> School
            <AlertBadge count={alerts.schoolTotal} />
          </button>
          <button
            type="button"
            onClick={() => handleSelectPillar("store")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              pillar === "store"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-card text-muted-foreground border border-border"
            }`}
          >
            <ShoppingBag size={16} /> Store
          </button>
        </div>

        {pillar === "website" && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {WEBSITE_PAGES.map((page) => (
              <button
                key={page.id}
                type="button"
                onClick={() => setWebsitePage(page.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                  websitePage === page.id
                    ? "bg-primary/15 text-primary border-primary/30"
                    : "bg-card text-muted-foreground border-border"
                }`}
              >
                {page.icon} {page.label}
              </button>
            ))}
          </div>
        )}

        {pillar === "school" && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => handleSelectSchoolSection("lessons")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                schoolSection === "lessons"
                  ? "bg-primary/15 text-primary border-primary/30"
                  : "bg-card text-muted-foreground border-border"
              }`}
            >
              <BookOpenCheck size={14} /> Lessons
              <AlertBadge count={alerts.lessonsTotal} />
            </button>
            <button
              type="button"
              onClick={() => handleSelectSchoolSection("homework")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                schoolSection === "homework"
                  ? "bg-primary/15 text-primary border-primary/30"
                  : "bg-card text-muted-foreground border-border"
              }`}
            >
              <BookOpen size={14} /> Homework
              <AlertBadge count={alerts.homeworkTotal} />
            </button>
            <button
              type="button"
              onClick={() => handleSelectSchoolSection("directory")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                schoolSection === "directory"
                  ? "bg-primary/15 text-primary border-primary/30"
                  : "bg-card text-muted-foreground border-border"
              }`}
            >
              <FolderOpen size={14} /> Student Directory
              <AlertBadge count={alerts.directoryTotal} />
            </button>
          </div>
        )}

        {pillar === "school" && schoolSection === "lessons" && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => handleSelectCategory("individual")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                lessonCategory === "individual"
                  ? "bg-primary/15 text-primary border-primary/30"
                  : "bg-card text-muted-foreground border-border"
              }`}
            >
              Individual ({activeIndividualCount})
              <AlertBadge count={alerts.individualTotal} />
            </button>
            <button
              type="button"
              onClick={() => handleSelectCategory("group")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                lessonCategory === "group"
                  ? "bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/30"
                  : "bg-card text-muted-foreground border-border"
              }`}
            >
              Group ({activeGroupCount})
              <AlertBadge count={alerts.groupTotal} />
            </button>
          </div>
        )}

        {pillar === "school" &&
          schoolSection === "lessons" &&
          lessonCategory && (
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
                  {st.alertCount > 0 ? (
                    <AlertBadge count={st.alertCount} />
                  ) : (
                    <span className="px-1.5 py-0.5 rounded bg-muted text-[10px]">
                      {st.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
      </div>

      {/* DESKTOP PROGRESSIVE MAC-FINDER COLUMNS + RIGHT WORKSPACE */}
      <div className="flex-1 min-h-0 flex items-stretch gap-3 min-h-[520px] lg:min-h-0">
        {/* COLUMN 1: TOP-LEVEL PILLARS (Website / School / Store) */}
        <aside
          className={`hidden lg:flex flex-col shrink-0 rounded-2xl bg-card border border-border p-2 gap-1.5 transition-all duration-300 ease-out overflow-x-hidden overflow-y-auto ${
            isPillarCollapsed ? "w-[60px]" : "w-52"
          }`}
        >
          {isPillarCollapsed ? (
            <button
              type="button"
              onClick={() => {
                setWebsitePage(null);
                setSchoolSection(null);
                setLessonCategory(null);
                setLessonStatus(null);
              }}
              title="Expand Main Navigation"
              className="flex items-center justify-center h-9 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer mb-1 shrink-0"
            >
              <ChevronLeft size={16} />
            </button>
          ) : (
            <p className="px-3 pt-1.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground shrink-0">
              Workspace
            </p>
          )}

          {[
            {
              id: "website" as const,
              label: "Website",
              icon: <Globe size={18} className="shrink-0" />,
              hasChildren: true,
              alertCount: 0,
            },
            {
              id: "school" as const,
              label: "School",
              icon: <GraduationCap size={18} className="shrink-0" />,
              hasChildren: true,
              alertCount: alerts.schoolTotal,
            },
            {
              id: "store" as const,
              label: "Store",
              icon: <ShoppingBag size={18} className="shrink-0" />,
              hasChildren: false,
              alertCount: 0,
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectPillar(item.id)}
              title={
                item.alertCount > 0
                  ? `${item.label} (${item.alertCount} new)`
                  : item.label
              }
              className={`relative flex items-center rounded-xl transition-all duration-200 cursor-pointer h-11 shrink-0 ${
                isPillarCollapsed
                  ? "justify-center px-0"
                  : "justify-between px-3.5"
              } ${
                pillar === item.id
                  ? "bg-primary/12 text-primary font-bold shadow-xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground font-medium"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="relative">
                  {item.icon}
                  {isPillarCollapsed && <RailDot count={item.alertCount} />}
                </span>
                {!isPillarCollapsed && (
                  <span className="text-sm truncate">{item.label}</span>
                )}
              </span>
              {!isPillarCollapsed && (
                <span className="flex items-center gap-1.5 shrink-0">
                  <AlertBadge count={item.alertCount} />
                  {item.hasChildren && (
                    <ChevronRight
                      size={15}
                      className={`shrink-0 transition-transform ${
                        pillar === item.id
                          ? "translate-x-0.5 text-primary"
                          : "opacity-50"
                      }`}
                    />
                  )}
                </span>
              )}
            </button>
          ))}
        </aside>

        {/* COLUMN 2A: WEBSITE PAGES SUB-GROUP */}
        <div
          className={`hidden lg:flex flex-col shrink-0 transition-all duration-300 ease-out overflow-hidden ${
            pillar === "website"
              ? "w-52 opacity-100"
              : "w-0 opacity-0 pointer-events-none -ml-3"
          }`}
        >
          <div className="w-52 h-full rounded-2xl bg-card border border-border p-2 flex flex-col gap-1.5 overflow-y-auto">
            <p className="px-3 pt-1.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground shrink-0">
              Website Pages
            </p>
            {WEBSITE_PAGES.map((page) => (
              <button
                key={page.id}
                type="button"
                onClick={() => setWebsitePage(page.id)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all cursor-pointer shrink-0 ${
                  websitePage === page.id
                    ? "bg-primary/12 text-primary font-bold shadow-xs"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground font-medium"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  {page.icon}
                  <span className="truncate">{page.label}</span>
                </span>
                <ChevronRight size={14} className="opacity-45 shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* COLUMN 2B: SCHOOL SECTIONS (Lessons / Homework / Student Directory) */}
        <div
          className={`hidden lg:flex flex-col shrink-0 transition-all duration-300 ease-out overflow-hidden ${
            pillar === "school"
              ? isSchoolSectionCollapsed
                ? "w-[60px] opacity-100"
                : "w-56 opacity-100"
              : "w-0 opacity-0 pointer-events-none -ml-3"
          }`}
        >
          <div
            className={`h-full rounded-2xl bg-card border border-border p-2 flex flex-col gap-1.5 overflow-x-hidden overflow-y-auto transition-all duration-300 ${
              isSchoolSectionCollapsed ? "w-[60px]" : "w-56"
            }`}
          >
            {isSchoolSectionCollapsed ? (
              <button
                type="button"
                onClick={() => handleSelectCategory(null)}
                title="Expand School Menu"
                className="flex items-center justify-center h-9 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer mb-1 shrink-0"
              >
                <ChevronLeft size={16} />
              </button>
            ) : (
              <p className="px-3 pt-1.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground shrink-0">
                School
              </p>
            )}

            <button
              type="button"
              onClick={() => handleSelectSchoolSection("lessons")}
              title={
                alerts.lessonsTotal > 0
                  ? `Lessons (${alerts.lessonsTotal} new)`
                  : "Lessons"
              }
              className={`relative flex items-center rounded-xl transition-all duration-200 cursor-pointer h-11 shrink-0 ${
                isSchoolSectionCollapsed
                  ? "justify-center px-0"
                  : "justify-between px-3.5"
              } ${
                schoolSection === "lessons"
                  ? "bg-primary/12 text-primary font-bold shadow-xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground font-medium"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span className="relative">
                  <BookOpenCheck size={18} className="shrink-0" />
                  {isSchoolSectionCollapsed && (
                    <RailDot count={alerts.lessonsTotal} />
                  )}
                </span>
                {!isSchoolSectionCollapsed && (
                  <span className="text-sm truncate">Lessons</span>
                )}
              </span>
              {!isSchoolSectionCollapsed && (
                <span className="flex items-center gap-1.5 shrink-0">
                  <AlertBadge count={alerts.lessonsTotal} />
                  <ChevronRight
                    size={14}
                    className={`shrink-0 transition-transform ${
                      schoolSection === "lessons"
                        ? "translate-x-0.5 text-primary"
                        : "opacity-50"
                    }`}
                  />
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSelectSchoolSection("homework")}
              title={
                alerts.homeworkTotal > 0
                  ? `Homework (${alerts.homeworkTotal} new)`
                  : "Homework"
              }
              className={`relative flex items-center rounded-xl transition-all duration-200 cursor-pointer h-11 shrink-0 ${
                isSchoolSectionCollapsed
                  ? "justify-center px-0"
                  : "justify-between px-3.5"
              } ${
                schoolSection === "homework"
                  ? "bg-primary/12 text-primary font-bold shadow-xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground font-medium"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span className="relative">
                  <BookOpen size={18} className="shrink-0" />
                  {isSchoolSectionCollapsed && (
                    <RailDot count={alerts.homeworkTotal} />
                  )}
                </span>
                {!isSchoolSectionCollapsed && (
                  <span className="text-sm truncate">Homework</span>
                )}
              </span>
              {!isSchoolSectionCollapsed && (
                <AlertBadge count={alerts.homeworkTotal} />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSelectSchoolSection("directory")}
              title={
                alerts.directoryTotal > 0
                  ? `Student Directory (${alerts.directoryTotal} new)`
                  : "Student Directory"
              }
              className={`relative flex items-center rounded-xl transition-all duration-200 cursor-pointer h-11 shrink-0 ${
                isSchoolSectionCollapsed
                  ? "justify-center px-0"
                  : "justify-between px-3.5"
              } ${
                schoolSection === "directory"
                  ? "bg-primary/12 text-primary font-bold shadow-xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground font-medium"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span className="relative">
                  <FolderOpen size={18} className="shrink-0" />
                  {isSchoolSectionCollapsed && (
                    <RailDot count={alerts.directoryTotal} />
                  )}
                </span>
                {!isSchoolSectionCollapsed && (
                  <span className="text-sm truncate">Student Directory</span>
                )}
              </span>
              {!isSchoolSectionCollapsed && (
                <AlertBadge count={alerts.directoryTotal} />
              )}
            </button>
          </div>
        </div>

        {/* COLUMN 3: LESSONS CATEGORY (Individual / Group) */}
        <div
          className={`hidden lg:flex flex-col shrink-0 transition-all duration-300 ease-out overflow-hidden ${
            pillar === "school" && schoolSection === "lessons"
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
              <span className="flex items-center gap-2 truncate">
                <User size={15} className="shrink-0" />
                <span className="truncate">Individual</span>
              </span>
              <span className="flex items-center gap-1 shrink-0">
                {alerts.individualTotal > 0 ? (
                  <AlertBadge count={alerts.individualTotal} />
                ) : (
                  <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground">
                    {activeIndividualCount}
                  </span>
                )}
                <ChevronRight size={13} className="opacity-50" />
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
              <span className="flex items-center gap-2 truncate">
                <Users size={15} className="shrink-0" />
                <span className="truncate">Group</span>
              </span>
              <span className="flex items-center gap-1 shrink-0">
                {alerts.groupTotal > 0 ? (
                  <AlertBadge count={alerts.groupTotal} />
                ) : (
                  <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground">
                    {activeGroupCount}
                  </span>
                )}
                <ChevronRight size={13} className="opacity-50" />
              </span>
            </button>
          </div>
        </div>

        {/* COLUMN 4: LESSON STATUS (Pending / Scheduled / Past / Canceled) */}
        <div
          className={`hidden lg:flex flex-col shrink-0 transition-all duration-300 ease-out overflow-hidden ${
            pillar === "school" &&
            schoolSection === "lessons" &&
            lessonCategory !== null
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
                <span className="flex items-center gap-2">
                  {st.icon}
                  <span>{st.label}</span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  <AlertBadge count={st.alertCount} />
                  <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground">
                    {st.count}
                  </span>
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
