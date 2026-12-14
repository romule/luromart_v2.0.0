export const ADMIN_NOTIF_STATUSES = [
  "pending",
  "canceled",
  "notif_parent_new_lesson",
  "notif_parent_rescheduled",
  "notif_parent_joined_group",
  "notif_homework_completed",
  "notif_new_student",
] as const;

export const PARENT_NOTIF_STATUSES = [
  "declined",
  "notif_approved",
  "notif_admin_rescheduled",
  "notif_admin_canceled",
  "notif_admin_deleted_final",
  "notif_homework_assigned",
] as const;

export interface AdminNotifItem {
  id: string;
  lesson_date: string;
  duration?: number | null;
  student_id?: string | null;
  status: string;
  topic?: string | null;
  lesson_type?: string | null;
  group_class_id?: string | null;
  students?:
    | { name?: string | null; is_deleted?: boolean | null }
    | Array<{ name?: string | null; is_deleted?: boolean | null }>
    | null;
}

export interface AdminNotifRoute {
  pillar: "school";
  section: "lessons" | "homework" | "directory";
  category?: "individual" | "group";
  status?: "pending" | "scheduled" | "canceled";
  breadcrumb: string;
  href: string;
}

export interface SchoolAlertCounts {
  individualPending: number;
  individualScheduled: number;
  individualCanceled: number;
  individualTotal: number;
  groupPending: number;
  groupScheduled: number;
  groupCanceled: number;
  groupTotal: number;
  lessonsTotal: number;
  homeworkTotal: number;
  directoryTotal: number;
  schoolTotal: number;
}

export function isDismissibleAdminNotif(status?: string | null): boolean {
  return status === "canceled" || Boolean(status?.startsWith("notif_"));
}

export function classifyAdminNotification(
  item: Pick<
    AdminNotifItem,
    "status" | "group_class_id" | "lesson_type" | "topic"
  >,
): AdminNotifRoute {
  const isGroup =
    Boolean(item.group_class_id) ||
    item.lesson_type === "group" ||
    Boolean(item.topic?.startsWith("Group Canceled:"));

  if (item.status === "notif_homework_completed") {
    return {
      pillar: "school",
      section: "homework",
      breadcrumb: "School › Homework",
      href: "/admin?pillar=school&section=homework",
    };
  }

  if (item.status === "notif_new_student") {
    return {
      pillar: "school",
      section: "directory",
      breadcrumb: "School › Student Directory",
      href: "/admin?pillar=school&section=directory",
    };
  }

  if (item.status === "notif_parent_joined_group") {
    return {
      pillar: "school",
      section: "lessons",
      category: "group",
      status: "scheduled",
      breadcrumb: "School › Group › Scheduled",
      href: "/admin?pillar=school&section=lessons&category=group&status=scheduled",
    };
  }

  if (item.status === "canceled") {
    if (isGroup) {
      return {
        pillar: "school",
        section: "lessons",
        category: "group",
        status: "canceled",
        breadcrumb: "School › Group › Canceled",
        href: "/admin?pillar=school&section=lessons&category=group&status=canceled",
      };
    }
    return {
      pillar: "school",
      section: "lessons",
      category: "individual",
      status: "canceled",
      breadcrumb: "School › Individual › Canceled",
      href: "/admin?pillar=school&section=lessons&category=individual&status=canceled",
    };
  }

  if (item.status === "pending" && isGroup) {
    return {
      pillar: "school",
      section: "lessons",
      category: "group",
      status: "pending",
      breadcrumb: "School › Group › Pending",
      href: "/admin?pillar=school&section=lessons&category=group&status=pending",
    };
  }

  return {
    pillar: "school",
    section: "lessons",
    category: "individual",
    status: "pending",
    breadcrumb: "School › Individual › Pending",
    href: "/admin?pillar=school&section=lessons&category=individual&status=pending",
  };
}

export function computeSchoolAlertCounts(
  notifications: AdminNotifItem[],
): SchoolAlertCounts {
  let individualPending = 0;
  let individualScheduled = 0;
  let individualCanceled = 0;
  let groupPending = 0;
  let groupScheduled = 0;
  let groupCanceled = 0;
  let homeworkTotal = 0;
  let directoryTotal = 0;

  for (const notif of notifications) {
    const route = classifyAdminNotification(notif);
    if (route.section === "homework") {
      homeworkTotal++;
    } else if (route.section === "directory") {
      directoryTotal++;
    } else if (route.category === "individual") {
      if (route.status === "pending") individualPending++;
      else if (route.status === "scheduled") individualScheduled++;
      else if (route.status === "canceled") individualCanceled++;
    } else if (route.category === "group") {
      if (route.status === "pending") groupPending++;
      else if (route.status === "scheduled") groupScheduled++;
      else if (route.status === "canceled") groupCanceled++;
    }
  }

  const individualTotal =
    individualPending + individualScheduled + individualCanceled;
  const groupTotal = groupPending + groupScheduled + groupCanceled;
  const lessonsTotal = individualTotal + groupTotal;
  const schoolTotal = lessonsTotal + homeworkTotal + directoryTotal;

  return {
    individualPending,
    individualScheduled,
    individualCanceled,
    individualTotal,
    groupPending,
    groupScheduled,
    groupCanceled,
    groupTotal,
    lessonsTotal,
    homeworkTotal,
    directoryTotal,
    schoolTotal,
  };
}
