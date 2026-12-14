"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  X,
  Trash2,
  Loader2,
  RotateCcw,
  CalendarX2,
  AlertTriangle,
} from "lucide-react";
import {
  approveLessonAction,
  declineLessonAction,
  deleteGroupClassAction,
  adminCancelLessonAction,
  adminRestoreLessonAction,
  adminPermanentDeleteLessonAction,
} from "@/actions/admin";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import StatusAlert, { StatusAlertState } from "./StatusAlert";

export function ApproveDeclineButtons({
  lessonId,
  studentId,
}: {
  lessonId: string;
  studentId?: string;
}) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState<string | null>(null);
  const [alertState, setAlertState] = useState<StatusAlertState>({
    isOpen: false,
    status: "success",
    title: "",
    message: "",
  });

  const handleAction = async (
    formData: FormData,
    actionFunc: any,
    actionName: string,
  ) => {
    setIsSubmitting(actionName);
    try {
      const result = await actionFunc(formData);
      if (result?.error) {
        setAlertState({
          isOpen: true,
          status: "error",
          title: "Action Failed",
          message: result.error,
        });
      } else {
        setAlertState({
          isOpen: true,
          status: "success",
          title: "Success",
          message: `Lesson successfully ${actionName}d.`,
        });
      }
    } catch (err: any) {
      setAlertState({
        isOpen: true,
        status: "error",
        title: "System Error",
        message: err.message || "An unexpected error occurred.",
      });
    } finally {
      setIsSubmitting(null);
    }
  };

  const handleClose = () => {
    const isError = alertState.status === "error";
    setAlertState((prev) => ({ ...prev, isOpen: false }));
    if (!isError) router.refresh();
  };

  return (
    <>
      <div className="flex items-center gap-2 shrink-0 w-full xl:w-auto">
        <form
          action={(formData) =>
            handleAction(formData, declineLessonAction, "decline")
          }
          className="flex-1 xl:flex-none"
        >
          <input type="hidden" name="lesson_id" value={lessonId} />
          {studentId && (
            <input type="hidden" name="student_id" value={studentId} />
          )}
          <button
            type="submit"
            disabled={isSubmitting !== null}
            className="w-full flex items-center justify-center gap-1 px-3 py-2 bg-background border border-border text-destructive hover:bg-destructive/10 rounded-lg transition-colors font-medium text-sm cursor-pointer shadow-sm disabled:opacity-50"
          >
            {isSubmitting === "decline" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <X size={16} />
            )}{" "}
            Decline
          </button>
        </form>
        <form
          action={(formData) =>
            handleAction(formData, approveLessonAction, "approve")
          }
          className="flex-1 xl:flex-none"
        >
          <input type="hidden" name="lesson_id" value={lessonId} />
          {studentId && (
            <input type="hidden" name="student_id" value={studentId} />
          )}
          <button
            type="submit"
            disabled={isSubmitting !== null}
            className="w-full flex items-center justify-center gap-1 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors font-medium text-sm shadow-md cursor-pointer disabled:opacity-50"
          >
            {isSubmitting === "approve" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Check size={16} />
            )}{" "}
            Approve
          </button>
        </form>
      </div>
      <StatusAlert {...alertState} onClose={handleClose} />
    </>
  );
}

export function AdminCancelLessonButton({
  lessonId,
  studentName,
  lessonDate,
  lessonTime,
}: {
  lessonId: string;
  studentName?: string;
  lessonDate?: string;
  lessonTime?: string;
}) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alertState, setAlertState] = useState<StatusAlertState>({
    isOpen: false,
    status: "success",
    title: "",
    message: "",
  });

  const handleConfirmCancel = async () => {
    setIsSubmitting(true);
    const formData = new FormData();
    formData.append("lesson_id", lessonId);
    const result = await adminCancelLessonAction(formData);
    setIsSubmitting(false);

    if (result?.error) {
      setAlertState({
        isOpen: true,
        status: "error",
        title: "Failed",
        message: result.error,
      });
    } else {
      setConfirmOpen(false);
      setAlertState({
        isOpen: true,
        status: "canceled",
        title: "Canceled",
        message: "Lesson moved to Trash Can.",
      });
    }
  };

  const handleClose = () => {
    const isError = alertState.status === "error";
    setAlertState((prev) => ({ ...prev, isOpen: false }));
    if (!isError) router.refresh();
  };

  return (
    <>
      <div className="ml-auto w-full sm:w-auto flex justify-end">
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          disabled={isSubmitting}
          className="flex items-center justify-center gap-2 w-full sm:w-auto p-3 sm:px-5 bg-destructive/10 hover:bg-destructive text-destructive hover:text-white rounded-xl transition-all cursor-pointer disabled:opacity-50 font-bold text-sm shadow-sm border border-destructive/20"
          title="Cancel Lesson"
        >
          <CalendarX2 size={20} />
          <span className="hidden sm:inline">Cancel Lesson</span>
        </button>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="theme-dashboard sm:max-w-md p-6 bg-background border-border text-foreground z-[60]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive text-xl font-bold">
              <AlertTriangle size={22} /> Cancel Approved Lesson?
            </DialogTitle>
            <DialogDescription className="pt-2 text-sm text-muted-foreground leading-relaxed">
              Are you sure you want to cancel{" "}
              <strong className="text-foreground">
                {studentName ? `${studentName}'s` : "this"} 1-on-1 lesson
              </strong>
              {lessonDate && lessonTime
                ? ` on ${lessonDate} at ${lessonTime}`
                : ""}
              ? It will be moved to the Trash Can (you can still restore it from
              there).
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col sm:flex-row items-center gap-3 mt-4 w-full">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmOpen(false)}
              disabled={isSubmitting}
              className="w-full sm:flex-1 border-border hover:bg-muted text-foreground cursor-pointer"
            >
              Keep Lesson
            </Button>
            <Button
              type="button"
              onClick={handleConfirmCancel}
              disabled={isSubmitting}
              className="w-full sm:flex-1 bg-destructive hover:bg-destructive/90 text-destructive-foreground cursor-pointer font-bold"
            >
              {isSubmitting ? (
                <Loader2 size={16} className="animate-spin mr-2" />
              ) : (
                <CalendarX2 size={16} className="mr-2" />
              )}
              {isSubmitting ? "Canceling..." : "Yes, Cancel"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <StatusAlert {...alertState} onClose={handleClose} />
    </>
  );
}

export function AdminTrashButtons({
  lessonId,
  status,
}: {
  lessonId: string;
  status?: string;
}) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState<string | null>(null);
  const [alertState, setAlertState] = useState<StatusAlertState>({
    isOpen: false,
    status: "success",
    title: "",
    message: "",
  });

  const handleClose = () => {
    const isError = alertState.status === "error";
    setAlertState((prev) => ({ ...prev, isOpen: false }));
    if (!isError) router.refresh();
  };

  const isParentCanceled = status?.startsWith("canceled");

  return (
    <>
      <div className="flex items-center gap-2 shrink-0">
        {!isParentCanceled && (
          <>
            <form
              action={async (formData) => {
                setIsSubmitting("restore");
                const result = await adminRestoreLessonAction(formData);
                setIsSubmitting(null);
                if (result?.error)
                  setAlertState({
                    isOpen: true,
                    status: "error",
                    title: "Failed",
                    message: result.error,
                  });
                else
                  setAlertState({
                    isOpen: true,
                    status: "success",
                    title: "Restored",
                    message: "Lesson moved back to schedule.",
                  });
              }}
            >
              <input type="hidden" name="lesson_id" value={lessonId} />
              <button
                type="submit"
                disabled={isSubmitting !== null}
                className="p-2 text-muted-foreground hover:bg-primary/10 hover:text-primary rounded-md transition-colors cursor-pointer disabled:opacity-50"
                title="Restore Lesson"
              >
                {isSubmitting === "restore" ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <RotateCcw size={18} />
                )}
              </button>
            </form>
            <div className="w-px h-4 bg-border"></div>
          </>
        )}
        <form
          action={async (formData) => {
            setIsSubmitting("delete");
            const result = await adminPermanentDeleteLessonAction(formData);
            setIsSubmitting(null);
            if (result?.error)
              setAlertState({
                isOpen: true,
                status: "error",
                title: "Failed",
                message: result.error,
              });
            else
              setAlertState({
                isOpen: true,
                status: "canceled",
                title: "Deleted",
                message: "Lesson permanently erased.",
              });
          }}
        >
          <input type="hidden" name="lesson_id" value={lessonId} />
          <button
            type="submit"
            disabled={isSubmitting !== null}
            className="p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-md transition-colors cursor-pointer disabled:opacity-50"
            title="Delete Permanently"
          >
            {isSubmitting === "delete" ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Trash2 size={18} />
            )}
          </button>
        </form>
      </div>
      <StatusAlert {...alertState} onClose={handleClose} />
    </>
  );
}

export function DeleteGroupButton({
  classId,
  classTitle,
  enrolledCount = 0,
}: {
  classId: string;
  classTitle?: string;
  enrolledCount?: number;
}) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alertState, setAlertState] = useState<StatusAlertState>({
    isOpen: false,
    status: "success",
    title: "",
    message: "",
  });

  const handleConfirmDelete = async () => {
    setIsSubmitting(true);
    const formData = new FormData();
    formData.append("class_id", classId);
    const result = await deleteGroupClassAction(formData);
    setIsSubmitting(false);

    if (result?.error) {
      setAlertState({
        isOpen: true,
        status: "error",
        title: "Failed to Delete",
        message: result.error,
      });
    } else {
      setConfirmOpen(false);
      setAlertState({
        isOpen: true,
        status: "canceled",
        title: "Group Class Deleted",
        message:
          enrolledCount > 0
            ? `Group class removed and ${enrolledCount} enrolled student${enrolledCount > 1 ? "s were" : " was"} notified.`
            : "Group class removed.",
      });
    }
  };

  const handleCloseAlert = () => {
    const isError = alertState.status === "error";
    setAlertState((prev) => ({ ...prev, isOpen: false }));
    if (!isError) router.refresh();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        disabled={isSubmitting}
        className="p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-md transition-colors cursor-pointer disabled:opacity-50"
        title="Delete Group Class"
      >
        <Trash2 size={18} />
      </button>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="theme-dashboard sm:max-w-md p-6 bg-background border-border text-foreground z-[60]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive text-xl font-bold">
              <AlertTriangle size={22} /> Delete Group Class?
            </DialogTitle>
            <DialogDescription className="pt-2 text-sm text-muted-foreground leading-relaxed">
              Are you sure you want to permanently delete{" "}
              <strong className="text-foreground">
                {classTitle || "this group class"}
              </strong>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          {enrolledCount > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-semibold leading-relaxed">
              Warning: {enrolledCount} student
              {enrolledCount > 1 ? "s are" : " is"} currently enrolled. Deleting
              this class will remove their enrollment and send a cancellation
              notice to their parent
              {enrolledCount > 1 ? "s" : ""}.
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center gap-3 mt-2 w-full">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmOpen(false)}
              disabled={isSubmitting}
              className="w-full sm:flex-1 border-border hover:bg-muted text-foreground cursor-pointer"
            >
              Keep Class
            </Button>
            <Button
              type="button"
              onClick={handleConfirmDelete}
              disabled={isSubmitting}
              className="w-full sm:flex-1 bg-destructive hover:bg-destructive/90 text-destructive-foreground cursor-pointer font-bold"
            >
              {isSubmitting ? (
                <Loader2 size={16} className="animate-spin mr-2" />
              ) : (
                <Trash2 size={16} className="mr-2" />
              )}
              {isSubmitting ? "Deleting..." : "Yes, Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <StatusAlert {...alertState} onClose={handleCloseAlert} />
    </>
  );
}
