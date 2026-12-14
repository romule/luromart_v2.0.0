"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Users,
  Clock,
  Trash2,
  BookOpen,
  CheckCircle2,
  Sparkles,
  Loader2,
} from "lucide-react";
import AddStudentDialog from "@/components/AddStudentDialog";
import StudentCard from "@/components/StudentCard";
import LessonDialog from "@/components/LessonDialog";
import TrashCard from "@/components/TrashCard";
import { Button } from "@/components/ui/button";
import { completeHomeworkAction } from "@/actions/lessons";
import { formatStudioDate, mergeConsecutiveLessons } from "@/lib/time-utils";
import { useStatusAlert } from "@/components/StatusAlert";

export default function ParentTabs({
  activeStudents,
  deletedStudents,
  upcomingIndividual,
  upcomingGroup,
  isOnboarding,
  parentSurname,
}: any) {
  const router = useRouter();
  const { showAlert } = useStatusAlert();
  const [activeTab, setActiveTab] = useState("children");
  const [completingId, setCompletingId] = useState<string | null>(null);

  const mergedIndividual = useMemo(
    () =>
      mergeConsecutiveLessons(upcomingIndividual || [], { sortOrder: "asc" }),
    [upcomingIndividual],
  );

  const { pendingHomeworks, completedHomeworks } = useMemo(() => {
    const pending: Array<{ hw: any; student: any }> = [];
    const completed: Array<{ hw: any; student: any }> = [];

    for (const student of activeStudents || []) {
      for (const l of student.lessons || []) {
        if (l.status?.startsWith("notif_")) continue;
        if (l.status === "pending_homework") {
          pending.push({ hw: l, student });
        } else if (
          l.status === "completed" &&
          (l.lesson_type === "homework" ||
            l.topic === "Completed Practice Assignment")
        ) {
          completed.push({ hw: l, student });
        }
      }
    }

    pending.sort(
      (a, b) =>
        new Date(b.hw.lesson_date).getTime() -
        new Date(a.hw.lesson_date).getTime(),
    );
    completed.sort(
      (a, b) =>
        new Date(b.hw.lesson_date).getTime() -
        new Date(a.hw.lesson_date).getTime(),
    );

    return { pendingHomeworks: pending, completedHomeworks: completed };
  }, [activeStudents]);

  const tabs = [
    { id: "children", label: "My Children", icon: <User size={18} /> },
    { id: "homework", label: "Homework", icon: <BookOpen size={18} /> },
    { id: "individual", label: "1-on-1 Classes", icon: <Clock size={18} /> },
    { id: "groups", label: "Group Classes", icon: <Users size={18} /> },
    { id: "trash", label: "Trash Can", icon: <Trash2 size={18} /> },
  ];

  return (
    <div className="flex flex-col md:flex-row gap-8 items-start w-full">
      <div
        className="w-full md:w-64 shrink-0 flex flex-row md:flex-col gap-2 overflow-x-auto pb-4 md:pb-0 [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? "bg-primary/10 text-primary shadow-sm font-bold"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 w-full bg-card rounded-2xl border border-border shadow-sm p-6 md:p-8 min-h-[500px]">
        {activeTab === "children" && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-300">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <User size={20} className="text-primary" />
                <h2 className="font-bold text-lg text-foreground">
                  Registered Profiles
                </h2>
              </div>
              <AddStudentDialog
                defaultOpen={isOnboarding}
                defaultSurname={parentSurname}
              />
            </div>
            <div
              className="flex flex-col gap-5 max-h-[640px] overflow-y-auto pr-2 [&::-webkit-scrollbar]:hidden"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {activeStudents.map((student: any) => (
                <StudentCard key={student.id} student={student} />
              ))}
              {activeStudents.length === 0 && (
                <p className="text-sm text-muted-foreground italic p-6 bg-muted/50 rounded-xl border border-dashed border-border text-center">
                  No children registered yet. Add a student to begin booking
                  classes!
                </p>
              )}
            </div>
          </div>
        )}

        {activeTab === "homework" && (
          <div className="flex flex-col gap-8 animate-in fade-in duration-300">
            {/* ACTIVE ASSIGNMENTS */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <div className="flex items-center gap-2">
                  <Sparkles size={20} className="text-amber-500" />
                  <h2 className="font-bold text-lg text-foreground">
                    Current Assignments
                  </h2>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-400">
                  {pendingHomeworks.length} Active
                </span>
              </div>

              <div className="flex flex-col gap-4 max-h-[380px] overflow-y-auto pr-1">
                {pendingHomeworks.length > 0 ? (
                  pendingHomeworks.map(({ hw, student }) => (
                    <div
                      key={hw.id}
                      className="p-5 bg-amber-500/10 border border-amber-500/30 rounded-2xl shadow-sm flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h3 className="font-bold text-amber-800 dark:text-amber-400 flex items-center gap-2">
                          <BookOpen size={16} /> {student.name}{" "}
                          {student.surname}
                        </h3>
                        <span className="text-xs font-bold text-amber-700 dark:text-amber-500 bg-amber-500/20 px-2.5 py-1 rounded-md">
                          Assigned:{" "}
                          {formatStudioDate(hw.lesson_date, "MMM d, yyyy")}
                        </span>
                      </div>
                      <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed bg-background/60 p-4 rounded-xl border border-border">
                        {hw.teacher_notes}
                      </p>
                      <div className="flex justify-end">
                        <form
                          action={async (formData) => {
                            setCompletingId(hw.id);
                            formData.append("lesson_id", hw.id);
                            formData.append("student_id", student.id);
                            const result =
                              await completeHomeworkAction(formData);
                            setCompletingId(null);
                            if (result?.error) {
                              showAlert({
                                status: "error",
                                title: "Action Failed",
                                message: result.error,
                              });
                            } else {
                              showAlert({
                                status: "success",
                                title: "Homework Completed!",
                                message: `Marked ${student.name}'s assignment as completed. The studio has been notified.`,
                                onClose: () => router.refresh(),
                              });
                            }
                          }}
                        >
                          <Button
                            type="submit"
                            disabled={completingId === hw.id}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer rounded-xl h-10 px-5 shadow-sm text-sm"
                          >
                            {completingId === hw.id ? (
                              <Loader2
                                size={15}
                                className="animate-spin mr-2"
                              />
                            ) : (
                              <CheckCircle2 size={15} className="mr-2" />
                            )}
                            Mark as Completed
                          </Button>
                        </form>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground italic p-6 bg-muted/50 rounded-xl border border-dashed border-border text-center">
                    No active homework right now. You are all caught up!
                  </p>
                )}
              </div>
            </div>

            {/* COMPLETED HOMEWORK HISTORY */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={20} className="text-emerald-500" />
                  <h2 className="font-bold text-lg text-foreground">
                    Completed Homework
                  </h2>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                  {completedHomeworks.length} Done
                </span>
              </div>

              <div className="flex flex-col gap-3 max-h-[380px] overflow-y-auto pr-1">
                {completedHomeworks.length > 0 ? (
                  completedHomeworks.map(({ hw, student }) => (
                    <div
                      key={hw.id}
                      className="p-4 bg-emerald-500/5 border border-emerald-500/25 rounded-2xl flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                          <CheckCircle2
                            size={15}
                            className="text-emerald-500 shrink-0"
                          />
                          {student.name} {student.surname}
                        </h3>
                        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-500/15 px-2.5 py-0.5 rounded-md">
                          {formatStudioDate(hw.lesson_date, "MMM d, yyyy")} •
                          Done
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed pl-6">
                        {hw.teacher_notes}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground italic p-6 bg-muted/50 rounded-xl border border-dashed border-border text-center">
                    No completed homework assignments yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "individual" && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-300">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <Clock size={20} className="text-primary" />
                <h2 className="font-bold text-lg text-foreground">
                  Pending & Scheduled
                </h2>
              </div>
            </div>
            <div
              className="flex flex-col gap-4 max-h-[600px] overflow-y-auto pr-2 [&::-webkit-scrollbar]:hidden"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {mergedIndividual.length > 0 ? (
                mergedIndividual.map((lesson: any) => (
                  <LessonDialog
                    key={lesson.id}
                    lesson={lesson}
                    mode="upcoming"
                    studentId={lesson.student_id}
                    studentName={lesson.student_name}
                  />
                ))
              ) : (
                <p className="text-sm text-muted-foreground italic p-6 bg-muted/50 rounded-xl border border-dashed border-border text-center">
                  No individual classes scheduled.
                </p>
              )}
            </div>
          </div>
        )}

        {activeTab === "groups" && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-300">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <Users size={20} className="text-primary" />
                <h2 className="font-bold text-lg text-foreground">
                  Enrolled Groups
                </h2>
              </div>
            </div>
            <div
              className="flex flex-col gap-4 max-h-[600px] overflow-y-auto pr-2 [&::-webkit-scrollbar]:hidden"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {upcomingGroup.length > 0 ? (
                upcomingGroup.map((lesson: any) => (
                  <LessonDialog
                    key={lesson.id}
                    lesson={lesson}
                    mode="upcoming"
                    studentId={lesson.student_id}
                    studentName={lesson.student_name}
                  />
                ))
              ) : (
                <p className="text-sm text-muted-foreground italic p-6 bg-muted/50 rounded-xl border border-dashed border-border text-center">
                  No group classes scheduled.
                </p>
              )}
            </div>
          </div>
        )}

        {activeTab === "trash" && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-300">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <Trash2 size={20} className="text-destructive" />
                <h2 className="font-bold text-lg text-foreground">Trash Can</h2>
              </div>
            </div>
            <div className="flex flex-col gap-4 max-h-[600px] overflow-y-auto pr-2">
              {deletedStudents?.length > 0 ? (
                deletedStudents.map((student: any) => (
                  <TrashCard key={student.id} student={student} />
                ))
              ) : (
                <p className="text-sm text-muted-foreground italic p-6 bg-muted/50 rounded-xl border border-dashed border-border text-center">
                  Trash is empty.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
