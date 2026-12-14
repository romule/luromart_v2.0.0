"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Trash2,
  AlertCircle,
  Loader2,
  FileText,
  BookOpen,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { softDeleteStudentAction } from "@/actions/students";
import LessonDialog from "@/components/LessonDialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useStatusAlert } from "@/components/StatusAlert";

export default function StudentCard({ student }: { student: any }) {
  const router = useRouter();
  const { showAlert } = useStatusAlert();
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isHomeworkOpen, setIsHomeworkOpen] = useState(false);

  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      await softDeleteStudentAction(student.id);
      setIsAlertOpen(false);
      showAlert({
        status: "canceled",
        title: "Profile Moved to Trash",
        message: `${student.name} has been moved to your Trash Can. You can restore them anytime.`,
        onClose: () => router.refresh(),
      });
    } catch (err: any) {
      showAlert({
        status: "error",
        title: "Action Failed",
        message: err?.message || "Could not remove student profile.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const getLevelStyles = (level: string) => {
    const l = (level || "").toLowerCase();
    if (l.includes("beginner"))
      return {
        dot: "bg-emerald-500",
        text: "text-emerald-600 dark:text-emerald-400",
      };
    if (l.includes("intermedia"))
      return {
        dot: "bg-amber-500",
        text: "text-amber-600 dark:text-amber-400",
      };
    if (l.includes("advanced"))
      return { dot: "bg-red-500", text: "text-red-600 dark:text-red-400" };
    return { dot: "bg-slate-500", text: "text-slate-600 dark:text-slate-400" };
  };

  const levelStyles = getLevelStyles(student.experience_level);
  let ageString = "";
  if (student.date_of_birth) {
    const ageDiffMs = Date.now() - new Date(student.date_of_birth).getTime();
    ageString = ` • ${Math.abs(new Date(ageDiffMs).getUTCFullYear() - 1970)} yrs old`;
  }

  const activeHomeworks =
    student.lessons?.filter((l: any) => l.status === "pending_homework") || [];
  const hasHomework = activeHomeworks.length > 0;

  return (
    <>
      <div className="relative grid grid-cols-1 md:grid-cols-[1fr_180px] gap-4 md:gap-6 p-5 border border-border rounded-2xl bg-muted/20 shadow-sm transition-all duration-300 items-stretch">
        {isNavigating && (
          <div className="absolute inset-0 bg-background/60 backdrop-blur-[1px] z-20 flex items-center justify-center rounded-2xl">
            <Loader2 size={24} className="animate-spin text-primary" />
          </div>
        )}

        {/* LEFT COLUMN: Student Info + Big Schedule Lesson Button Underneath */}
        <div className="flex flex-col justify-between gap-4 min-w-0">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="font-bold text-xl text-foreground leading-tight">
                {student.name} {student.surname}
              </h3>
              {hasHomework && (
                <button
                  type="button"
                  onClick={() => setIsHomeworkOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-full text-xs font-bold transition-colors cursor-pointer shadow-xs shrink-0"
                >
                  <AlertCircle size={13} /> {activeHomeworks.length} Active Task
                  {activeHomeworks.length > 1 ? "s" : ""}
                </button>
              )}
            </div>
            <p
              className={`text-sm mt-1 flex items-center gap-2 font-medium ${levelStyles.text}`}
            >
              <span
                className={`inline-block w-2 h-2 rounded-full shrink-0 ${levelStyles.dot}`}
              ></span>
              Level: {student.experience_level} {ageString}
            </p>
          </div>

          <div className="w-full">
            <LessonDialog
              mode="mobile-schedule"
              studentId={student.id}
              studentName={student.name}
              triggerClassName="w-full h-11 px-6 bg-primary text-primary-foreground rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-primary/90 active:scale-[0.99] transition-all shadow-sm cursor-pointer whitespace-nowrap"
            />
          </div>
        </div>

        {/* RIGHT COLUMN: Two Symmetrical Stacked Action Buttons */}
        <div className="grid grid-cols-2 md:grid-cols-1 gap-3 md:gap-2.5 md:border-l md:border-border/70 md:pl-6 content-between">
          <Link
            href={`/dashboard/student/${student.id}`}
            onClick={() => setIsNavigating(true)}
            className="flex items-center justify-center gap-2 h-11 w-full px-4 bg-background hover:bg-muted text-foreground border border-border transition-colors rounded-xl cursor-pointer shadow-sm text-sm font-bold whitespace-nowrap"
          >
            <FileText size={16} /> Details
          </Link>

          <button
            type="button"
            onClick={() => setIsAlertOpen(true)}
            className="flex items-center justify-center gap-2 h-11 w-full px-4 bg-background hover:bg-destructive/10 text-destructive border border-border transition-colors rounded-xl cursor-pointer shadow-sm text-sm font-bold whitespace-nowrap"
          >
            <Trash2 size={16} /> Remove
          </button>
        </div>
      </div>

      {/* HOMEWORK WARNING DIALOG */}
      <Dialog open={isHomeworkOpen} onOpenChange={setIsHomeworkOpen}>
        <DialogContent className="theme-dashboard sm:max-w-md p-6 z-[60] bg-background border-border text-foreground">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-xl font-bold">
              <BookOpen size={24} /> Practice Assignments
            </DialogTitle>
          </DialogHeader>
          <div className="p-5 bg-muted/30 border border-border rounded-xl mt-2 flex flex-col items-center justify-center gap-2 text-center">
            <Sparkles size={32} className="text-amber-500 mb-2" />
            <p className="text-base text-foreground font-medium">
              {student.name} has{" "}
              <span className="font-bold text-amber-600 dark:text-amber-400">
                {activeHomeworks.length}
              </span>{" "}
              active assignment(s).
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Head over to their Details → Homework tab to view the assignment
              and mark it as completed!
            </p>
          </div>
          <div className="flex justify-end mt-2">
            <Link
              href={`/dashboard/student/${student.id}?tab=homework`}
              onClick={() => {
                setIsHomeworkOpen(false);
                setIsNavigating(true);
              }}
              className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer h-10 px-5 rounded-lg flex items-center justify-center font-bold"
            >
              Go to Assignments <ArrowRight className="ml-2" size={16} />
            </Link>
          </div>
        </DialogContent>
      </Dialog>

      {/* DELETE DIALOG */}
      <Dialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <DialogContent className="theme-dashboard sm:max-w-md p-6 z-[60] bg-background border-border text-foreground">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive text-xl font-bold">
              <AlertCircle size={24} /> Remove Profile?
            </DialogTitle>
            <DialogDescription className="pt-2 text-base text-muted-foreground">
              Are you sure you want to remove{" "}
              <strong className="text-foreground">{student.name}</strong> from
              your active roster? This will hide their upcoming classes until
              restored.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 w-full">
            <Button
              variant="outline"
              onClick={() => setIsAlertOpen(false)}
              disabled={isDeleting}
              className="w-full sm:flex-1 border-border hover:bg-muted text-foreground cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              className="w-full sm:flex-1 bg-destructive hover:bg-destructive/90 text-destructive-foreground transition-colors cursor-pointer"
              onClick={confirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <Loader2 size={18} className="animate-spin mr-2" />
              ) : null}{" "}
              Remove
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
