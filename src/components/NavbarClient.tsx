"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LanguageSwitcher, useLocale } from "@/components/LocaleProvider";
import { PUBLIC_DICTIONARY } from "@/i18n/dictionaries";
import {
  ChevronDown,
  Palette,
  Menu,
  X,
  LogOut,
  Loader2,
  Bell,
  ArrowUpRight,
  LayoutDashboard,
} from "lucide-react";
import AuthSheet from "@/components/AuthSheet";
import {
  dismissNotificationAction,
  dismissAllParentNotificationsAction,
} from "@/actions/lessons";
import {
  acknowledgeCanceledAction,
  acknowledgeAdminNotificationsBatchAction,
} from "@/actions/admin";
import ThemeToggle from "@/components/ThemeToggle";
import { formatStudioDate, formatStudioTime } from "@/lib/time-utils";
import {
  classifyAdminNotification,
  isDismissibleAdminNotif,
} from "@/lib/notifications";

const NotificationMenu = ({
  declinedLessons,
  loadingId,
  setLoadingId,
  isAdmin,
}: any) => {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const dismissibleItems = isAdmin
    ? declinedLessons.filter((l: any) => isDismissibleAdminNotif(l.status))
    : declinedLessons;

  const handleClearAll = async () => {
    if (dismissibleItems.length === 0) return;
    setLoadingId("clear-all");
    if (isAdmin) {
      const ids = dismissibleItems.map((l: any) => l.id);
      await acknowledgeAdminNotificationsBatchAction(ids);
    } else {
      await dismissAllParentNotificationsAction();
    }
    setLoadingId(null);
    router.refresh();
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex items-center justify-center w-10 h-10 rounded-full hover:bg-muted transition-colors text-foreground cursor-pointer z-[60]"
        aria-label="Notifications"
      >
        <Bell size={22} />
        {declinedLessons.length > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-destructive text-destructive-foreground text-[10px] font-extrabold rounded-full ring-2 ring-background flex items-center justify-center animate-pulse">
            {declinedLessons.length > 9 ? "9+" : declinedLessons.length}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-[50]"
            onClick={() => setIsOpen(false)}
          ></div>
          <div className="absolute top-[calc(100%+0.5rem)] right-0 md:-right-4 w-[90vw] max-w-[370px] bg-card border border-border rounded-xl shadow-xl z-[60] py-2 animate-in fade-in zoom-in-95 duration-200">
            <div className="px-4 pb-2 mb-2 border-b border-border text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span>Notifications</span>
                {declinedLessons.length > 0 && (
                  <span className="bg-destructive/10 text-destructive px-2 py-0.5 rounded-md text-[10px] font-bold">
                    {declinedLessons.length} New
                  </span>
                )}
              </div>
              {dismissibleItems.length > 1 && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  disabled={loadingId === "clear-all"}
                  className="text-[11px] font-bold normal-case tracking-normal text-primary hover:underline cursor-pointer disabled:opacity-50"
                >
                  {loadingId === "clear-all" ? "Clearing..." : "Clear all"}
                </button>
              )}
            </div>

            {declinedLessons.length > 0 ? (
              <div
                className="max-h-[380px] overflow-y-auto px-2 space-y-2 [&::-webkit-scrollbar]:hidden"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                {declinedLessons.map((lesson: any) => {
                  const dateStr = formatStudioDate(lesson.lesson_date, "MMM d");
                  const timeStr = formatStudioTime(lesson.lesson_date);
                  const studentName =
                    (Array.isArray(lesson.students)
                      ? lesson.students[0]?.name
                      : lesson.students?.name) || "Student";

                  const isGroup =
                    Boolean(lesson.group_class_id) ||
                    lesson.lesson_type === "group" ||
                    lesson.topic?.startsWith("Group Canceled:");

                  const cleanGroupTitle = lesson.topic
                    ? lesson.topic.replace(/^Group Canceled:\s*/i, "").trim()
                    : "Group Class";

                  const adminRoute = isAdmin
                    ? classifyAdminNotification(lesson)
                    : null;

                  const canDismiss = isAdmin
                    ? isDismissibleAdminNotif(lesson.status)
                    : true;

                  let labelText = "Notification:";
                  let subjectText = `${studentName}'s 1-on-1 Lesson`;
                  let labelColor = "text-foreground";
                  let bgColor = "bg-muted/50 border-border";
                  let showTime = true;

                  if (lesson.status === "pending") {
                    labelText = isGroup
                      ? "Pending Group Request:"
                      : "Pending 1-on-1 Request:";
                    subjectText = isGroup
                      ? `${studentName} — ${cleanGroupTitle}`
                      : studentName;
                    labelColor = "text-amber-600 dark:text-amber-400";
                    bgColor = "bg-amber-500/10 border-amber-500/30";
                  } else if (lesson.status === "declined") {
                    labelText = "Declined:";
                    subjectText = `${studentName}'s 1-on-1 Lesson`;
                    labelColor = "text-destructive";
                    bgColor = "bg-destructive/10 border-destructive/30";
                  } else if (lesson.status === "notif_admin_canceled") {
                    labelText = "Admin Canceled:";
                    subjectText = `${studentName}'s 1-on-1 Lesson`;
                    labelColor = "text-destructive";
                    bgColor = "bg-destructive/10 border-destructive/30";
                  } else if (lesson.status === "notif_admin_deleted_final") {
                    labelText = isGroup
                      ? "Group Class Canceled:"
                      : "Admin Canceled:";
                    subjectText = isGroup
                      ? `${cleanGroupTitle} (${studentName})`
                      : `${studentName}'s 1-on-1 Lesson`;
                    labelColor = "text-destructive";
                    bgColor = "bg-destructive/10 border-destructive/30";
                  } else if (lesson.status === "canceled") {
                    labelText = isGroup
                      ? "Left Group Class:"
                      : "Parent Canceled:";
                    subjectText = isGroup
                      ? `${studentName} — ${cleanGroupTitle}`
                      : `${studentName}'s 1-on-1 Lesson`;
                    labelColor = "text-destructive";
                    bgColor = "bg-destructive/10 border-destructive/30";
                  } else if (lesson.status === "notif_approved") {
                    labelText = "Approved:";
                    subjectText = `${studentName}'s 1-on-1 Lesson`;
                    labelColor = "text-emerald-600 dark:text-emerald-400";
                    bgColor = "bg-emerald-500/10 border-emerald-500/30";
                  } else if (lesson.status === "notif_parent_new_lesson") {
                    labelText = "New 1-on-1 Request:";
                    subjectText = studentName;
                    labelColor = "text-amber-600 dark:text-amber-400";
                    bgColor = "bg-amber-500/10 border-amber-500/30";
                  } else if (
                    lesson.status === "notif_admin_rescheduled" ||
                    lesson.status === "notif_parent_rescheduled"
                  ) {
                    labelText =
                      lesson.status === "notif_admin_rescheduled"
                        ? "Admin Rescheduled:"
                        : "Parent Rescheduled:";
                    subjectText = `${studentName}'s 1-on-1 Lesson`;
                    labelColor = "text-amber-600 dark:text-amber-400";
                    bgColor = "bg-amber-500/10 border-amber-500/30";
                  } else if (lesson.status === "notif_parent_joined_group") {
                    labelText = "Joined Group:";
                    subjectText = `${studentName} — ${cleanGroupTitle}`;
                    labelColor = "text-violet-600 dark:text-violet-400";
                    bgColor = "bg-violet-500/10 border-violet-500/30";
                  } else if (lesson.status === "notif_homework_completed") {
                    labelText = "Homework Done:";
                    subjectText = `${studentName} completed an assignment`;
                    labelColor = "text-emerald-600 dark:text-emerald-400";
                    bgColor = "bg-emerald-500/10 border-emerald-500/30";
                  } else if (lesson.status === "notif_homework_assigned") {
                    labelText = "New Homework:";
                    subjectText = `Assigned to ${studentName}`;
                    labelColor = "text-amber-600 dark:text-amber-400";
                    bgColor = "bg-amber-500/10 border-amber-500/30";
                  } else if (lesson.status === "notif_new_student") {
                    labelText = "New Student:";
                    subjectText = `${studentName} was registered`;
                    labelColor = "text-sky-600 dark:text-sky-400";
                    bgColor = "bg-sky-500/10 border-sky-500/30";
                    showTime = false;
                  }

                  return (
                    <div
                      key={lesson.id}
                      className={`p-3 border rounded-lg ${bgColor}`}
                    >
                      {adminRoute && (
                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                          {adminRoute.breadcrumb}
                        </p>
                      )}
                      <p className="text-sm font-medium text-foreground mb-1">
                        <span className={`${labelColor} font-bold`}>
                          {labelText}
                        </span>{" "}
                        {subjectText}
                      </p>
                      <p className="text-xs text-muted-foreground mb-3">
                        {showTime
                          ? `${dateStr} at ${timeStr}${lesson.duration > 0 ? ` (${lesson.duration}m)` : ""}`
                          : dateStr}
                      </p>
                      <div className="flex items-center gap-2">
                        {adminRoute && (
                          <Link
                            href={adminRoute.href}
                            onClick={() => setIsOpen(false)}
                            className="flex-1 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold rounded-md border border-primary/20 transition-colors cursor-pointer flex justify-center items-center gap-1 h-8"
                          >
                            {lesson.status === "pending" ? "Review" : "Open"}{" "}
                            <ArrowUpRight size={12} />
                          </Link>
                        )}
                        {canDismiss && (
                          <form
                            className="flex-1"
                            action={async (formData) => {
                              setLoadingId(`dismiss-${lesson.id}`);
                              if (isAdmin)
                                await acknowledgeCanceledAction(formData);
                              else await dismissNotificationAction(formData);
                              setLoadingId(null);
                              router.refresh();
                            }}
                          >
                            <input
                              type="hidden"
                              name="lesson_id"
                              value={lesson.id}
                            />
                            <button
                              type="submit"
                              disabled={loadingId === `dismiss-${lesson.id}`}
                              className="w-full py-1.5 bg-background hover:bg-muted text-foreground text-xs font-bold rounded-md border border-border transition-colors cursor-pointer flex justify-center items-center h-8 shadow-sm"
                            >
                              {loadingId === `dismiss-${lesson.id}` ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : (
                                "Dismiss"
                              )}
                            </button>
                          </form>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 text-center text-sm text-muted-foreground">
                No new notifications.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default function NavbarClient({
  user,
  familyName = "",
  declinedLessons = [],
  isAdmin,
}: any) {
  const pathname = usePathname();
  const { tPublic, adminLocale } = useLocale();
  const isAdminPage = pathname?.startsWith("/admin");
  const navText = isAdminPage ? PUBLIC_DICTIONARY[adminLocale].nav : tPublic.nav;
  const isDashboard =
    pathname?.startsWith("/dashboard") || pathname?.startsWith("/admin");

  const [isOpen, setIsOpen] = useState(false);
  const [isPublicMenuOpen, setIsPublicMenuOpen] = useState(false);
  const [isDesktopMenuOpen, setIsDesktopMenuOpen] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  // Reset the dashboard menu silently only after landing on a public page
  useEffect(() => {
    if (!isDashboard) {
      setIsDesktopMenuOpen(false);
    }
  }, [isDashboard]);

  const closeMenu = () => {
    setIsOpen(false);
    setIsPublicMenuOpen(false);
  };

  const navLinks = [
    { name: navText.main, href: "/" },
    { name: navText.about, href: "/about" },
    { name: navText.services, href: "/services" },
    { name: navText.portfolio, href: "/portfolio" },
    { name: navText.contacts, href: "/contacts" },
  ];

  const roleSubtitle = isAdmin
    ? "Admin Panel"
    : familyName
      ? `${familyName} Family`
      : "Family";

  return (
    <>
      <nav className="theme-dashboard sticky top-0 left-0 w-full border-b border-border bg-background text-foreground z-[50] transition-colors">
        <div
          className={
            isAdminPage
              ? "w-full max-w-[1920px] mx-auto px-3 sm:px-5"
              : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
          }
        >
          <div className="flex justify-between h-16 items-center gap-3">
            <Link
              href={user ? (isAdmin ? "/admin" : "/dashboard") : "/"}
              onClick={closeMenu}
              className="flex items-center gap-2.5 group min-w-0 h-10 shrink-0"
            >
              <Palette className="w-7 h-7 text-primary shrink-0 transition-transform group-hover:scale-105" />
              {user ? (
                <div className="flex flex-col justify-center leading-none min-w-0">
                  <span className="text-[10px] sm:text-[11px] font-semibold tracking-wide text-muted-foreground leading-none whitespace-nowrap">
                    Luromart Studio Dashboard
                  </span>
                  <span className="text-sm sm:text-[15px] font-extrabold tracking-tight text-foreground leading-tight mt-0.5 truncate max-w-[175px] sm:max-w-[260px]">
                    {roleSubtitle}
                  </span>
                </div>
              ) : (
                <div className="hidden md:flex flex-col justify-center leading-none">
                  <span className="font-bold text-xl tracking-tight leading-none text-foreground whitespace-nowrap">
                    Luromart Studio
                  </span>
                </div>
              )}
            </Link>

            <div className="hidden md:flex items-center gap-4 shrink-0">
              {/* WEBSITE TABS (PUBLIC) OR LUROMART DROPDOWN (DASHBOARD) */}
              {!isDashboard ? (
                <div className="flex items-center gap-6">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      className={`text-sm font-medium transition-colors ${pathname === link.href ? "text-primary border-b-2 border-primary pb-1" : "text-foreground/70 hover:text-primary"}`}
                    >
                      {link.name}
                    </Link>
                  ))}
                </div>
              ) : (
                user && (
                  <div className="flex items-center">
                    <div
                      className={`flex items-center gap-6 overflow-hidden transition-all duration-300 ease-out ${
                        isDesktopMenuOpen
                          ? "max-w-[600px] opacity-100 mr-4"
                          : "max-w-0 opacity-0 mr-0 pointer-events-none"
                      }`}
                    >
                      {navLinks.map((link) => (
                        <Link
                          key={link.name}
                          href={link.href}
                          className={`text-sm font-medium whitespace-nowrap transition-colors ${
                            pathname === link.href
                              ? "text-primary border-b-2 border-primary pb-1"
                              : "text-foreground/70 hover:text-primary"
                          }`}
                        >
                          {link.name}
                        </Link>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsDesktopMenuOpen((prev) => !prev)}
                      title={isDesktopMenuOpen ? "Close menu" : "Website pages"}
                      aria-label="Website pages"
                      aria-expanded={isDesktopMenuOpen}
                      className={`flex items-center justify-center h-9 w-9 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                        isDesktopMenuOpen
                          ? "border-primary/40 bg-primary/10 text-primary"
                          : "border-border bg-background/70 hover:bg-muted text-foreground/80 hover:text-primary"
                      }`}
                    >
                      <Menu size={18} />
                    </button>
                  </div>
                )
              )}

              {/* VERTICAL DIVIDER BETWEEN WEBSITE TABS & INTERACTIVE ACTIONS */}
              <div className="h-6 w-px bg-border shrink-0" />

              {/* INTERACTIVE ACTION BUTTONS (EVEN SPACING) */}
              <div className="flex items-center gap-2.5">
                {!isDashboard && user && (
                  <Link
                    href={isAdmin ? "/admin" : "/dashboard"}
                    title={navText.portal}
                    aria-label={navText.portal}
                    className="group inline-flex items-center justify-center h-9 px-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-bold shadow-sm transition-all duration-300"
                  >
                    <LayoutDashboard size={16} className="shrink-0" />
                    <span className="max-w-0 overflow-hidden opacity-0 whitespace-nowrap group-hover:max-w-[140px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 ease-out">
                      {navText.portal}
                    </span>
                  </Link>
                )}

                {isDashboard && user && (
                  <NotificationMenu
                    declinedLessons={declinedLessons}
                    loadingId={loadingId}
                    setLoadingId={setLoadingId}
                    isAdmin={isAdmin}
                  />
                )}

                {user ? (
                  <form action="/auth/signout" method="post">
                    <button
                      type="submit"
                      title={navText.signOut}
                      aria-label={navText.signOut}
                      className="group inline-flex items-center justify-center h-9 px-2.5 rounded-xl border border-border bg-background/70 hover:bg-muted text-foreground/80 hover:text-primary text-sm font-medium transition-all duration-300 cursor-pointer"
                    >
                      <LogOut size={16} className="shrink-0" />
                      <span className="max-w-0 overflow-hidden opacity-0 whitespace-nowrap group-hover:max-w-[120px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 ease-out">
                        {navText.signOut}
                      </span>
                    </button>
                  </form>
                ) : (
                  <div className="[&_button]:bg-[oklch(0.505_0.213_27.518)] dark:[&_button]:bg-[oklch(0.444_0.177_26.899)] [&_button]:text-white [&_button]:hover:opacity-90 [&_button]:shadow-md [&_button]:rounded-md">
                    <AuthSheet />
                  </div>
                )}

                <ThemeToggle />
                <LanguageSwitcher />
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 md:hidden shrink-0">
              {isDashboard && user && (
                <div className="z-[60]">
                  <NotificationMenu
                    declinedLessons={declinedLessons}
                    loadingId={loadingId}
                    setLoadingId={setLoadingId}
                    isAdmin={isAdmin}
                  />
                </div>
              )}
              <div className="z-[60]">
                <ThemeToggle />
              </div>
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="text-foreground p-2 cursor-pointer z-[60]"
              >
                {isOpen ? <X size={28} /> : <Menu size={28} />}
              </button>
            </div>
          </div>
        </div>

        <div
          className={`theme-dashboard md:hidden absolute top-16 left-0 w-full bg-background border-b border-border shadow-xl px-4 pt-4 pb-8 flex-col items-center text-center gap-4 z-[40] ${isOpen ? "flex" : "hidden"}`}
        >
          {!isDashboard && (
            <div className="w-full flex flex-col gap-4 mb-4 border-b border-border pb-4">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={closeMenu}
                  className={`text-lg font-medium ${pathname === link.href ? "text-primary" : "text-foreground/80 hover:text-primary"}`}
                >
                  {link.name}
                </Link>
              ))}
              {user && (
                <Link
                  href={isAdmin ? "/admin" : "/dashboard"}
                  onClick={closeMenu}
                  className="w-full mt-4 h-14 bg-primary text-primary-foreground text-lg font-bold flex items-center justify-center rounded-xl shadow-md"
                >
                  {navText.portal}
                </Link>
              )}
            </div>
          )}

          {isDashboard && user && (
            <div className="w-full flex flex-col gap-4 mb-4 border-b border-border pb-4">
              <button
                onClick={() => setIsPublicMenuOpen(!isPublicMenuOpen)}
                className="flex items-center justify-center gap-2 text-lg font-medium text-foreground/80 mt-2"
              >
                <Palette size={20} /> Luromart{" "}
                <ChevronDown
                  size={18}
                  className={isPublicMenuOpen ? "rotate-180" : ""}
                />
              </button>
              {isPublicMenuOpen && (
                <div className="flex flex-col gap-3 bg-muted/50 p-4 rounded-xl w-[90%] mx-auto">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={closeMenu}
                      className="text-foreground/80 hover:text-primary"
                    >
                      {link.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {!user ? (
            <div className="py-4 w-full flex justify-center cursor-pointer">
              <AuthSheet onOpenDialog={() => closeMenu()} />
            </div>
          ) : (
            <form action="/auth/signout" method="post" className="w-full mt-2">
              <button
                type="submit"
                onClick={closeMenu}
                className="w-full flex items-center justify-center gap-2 text-lg font-medium text-foreground/80 hover:text-primary p-3 rounded-lg hover:bg-muted cursor-pointer"
              >
                <LogOut size={20} /> {navText.signOut}
              </button>
            </form>
          )}
        </div>
      </nav>
    </>
  );
}
