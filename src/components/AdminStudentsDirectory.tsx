"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  BookOpen,
  Loader2,
  Trash2,
  CheckCircle2,
  FileText,
  CalendarPlus,
  ArrowUpDown,
  RotateCcw,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { assignHomeworkAction, deleteHomeworkAction } from "@/actions/lessons";
import { formatStudioDate } from "@/lib/time-utils";
import StudentSettingsForm from "./StudentSettingsForm";
import { useStatusAlert } from "./StatusAlert";

type SortOption =
  | "name_asc"
  | "name_desc"
  | "homework_desc"
  | "age_asc"
  | "age_desc"
  | "level_asc"
  | "level_desc";

const SORT_LABELS: Record<SortOption, string> = {
  name_asc: "Name (A → Z)",
  name_desc: "Name (Z → A)",
  homework_desc: "Homework Left (Most)",
  age_asc: "Age (Youngest First)",
  age_desc: "Age (Oldest First)",
  level_asc: "Level (Beginner → Adv)",
  level_desc: "Level (Adv → Beginner)",
};

const LEVEL_RANK: Record<string, number> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
};

function getStudentAge(dob?: string | null): number | null {
  if (!dob) return null;
  const birthMs = new Date(dob).getTime();
  if (Number.isNaN(birthMs)) return null;
  const diffMs = Date.now() - birthMs;
  return Math.max(0, Math.abs(new Date(diffMs).getUTCFullYear() - 1970));
}

function getHomeworkCount(student: any): number {
  return (
    student.lessons?.filter((l: any) => l.status === "pending_homework")
      .length || 0
  );
}

export default function AdminStudentsDirectory({
  students,
}: {
  students: any[];
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterParent, setFilterParent] = useState("ALL");
  const [filterLevel, setFilterLevel] = useState("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("name_asc");

  const uniqueParents = useMemo(
    () =>
      Array.from(
        new Set(students.map((s) => s.parents?.name).filter(Boolean)),
      ).sort(),
    [students],
  );

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    filterParent !== "ALL" ||
    filterLevel !== "ALL" ||
    sortBy !== "name_asc";

  const filteredAndSortedStudents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    const filtered = students.filter((s) => {
      const matchesSearch =
        !q ||
        s.name?.toLowerCase().includes(q) ||
        s.surname?.toLowerCase().includes(q) ||
        s.parents?.name?.toLowerCase().includes(q);
      const matchesParent =
        filterParent === "ALL" || s.parents?.name === filterParent;
      const matchesLevel =
        filterLevel === "ALL" || s.experience_level === filterLevel;
      return matchesSearch && matchesParent && matchesLevel;
    });

    return [...filtered].sort((a, b) => {
      const nameA = `${a.name || ""} ${a.surname || ""}`.trim().toLowerCase();
      const nameB = `${b.name || ""} ${b.surname || ""}`.trim().toLowerCase();

      switch (sortBy) {
        case "name_asc":
          return nameA.localeCompare(nameB);
        case "name_desc":
          return nameB.localeCompare(nameA);
        case "homework_desc": {
          const diff = getHomeworkCount(b) - getHomeworkCount(a);
          return diff !== 0 ? diff : nameA.localeCompare(nameB);
        }
        case "age_asc": {
          const ageA = getStudentAge(a.date_of_birth) ?? 999;
          const ageB = getStudentAge(b.date_of_birth) ?? 999;
          return ageA !== ageB ? ageA - ageB : nameA.localeCompare(nameB);
        }
        case "age_desc": {
          const ageA = getStudentAge(a.date_of_birth) ?? -1;
          const ageB = getStudentAge(b.date_of_birth) ?? -1;
          return ageA !== ageB ? ageB - ageA : nameA.localeCompare(nameB);
        }
        case "level_asc": {
          const rankA =
            LEVEL_RANK[(a.experience_level || "").toLowerCase()] ?? 99;
          const rankB =
            LEVEL_RANK[(b.experience_level || "").toLowerCase()] ?? 99;
          return rankA !== rankB ? rankA - rankB : nameA.localeCompare(nameB);
        }
        case "level_desc": {
          const rankA =
            LEVEL_RANK[(a.experience_level || "").toLowerCase()] ?? 0;
          const rankB =
            LEVEL_RANK[(b.experience_level || "").toLowerCase()] ?? 0;
          return rankA !== rankB ? rankB - rankA : nameA.localeCompare(nameB);
        }
        default:
          return 0;
      }
    });
  }, [students, searchTerm, filterParent, filterLevel, sortBy]);

  return (
    <div className="flex flex-col flex-1 min-h-0 gap-4">
      <div className="shrink-0 flex flex-col gap-3 p-4 bg-muted/40 border border-border rounded-2xl">
        <div className="relative w-full">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder="Search by student or parent name..."
            className="pl-10 bg-background border-input h-10 rounded-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <Select
            value={filterParent}
            onValueChange={(val) => val && setFilterParent(val)}
          >
            <SelectTrigger className="w-full h-10 rounded-xl bg-background font-medium text-foreground">
              <SelectValue>
                {filterParent === "ALL" ? "All Parents" : filterParent}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Parents</SelectItem>
              {uniqueParents.map((p: any) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filterLevel}
            onValueChange={(val) => val && setFilterLevel(val)}
          >
            <SelectTrigger className="w-full h-10 rounded-xl bg-background font-medium text-foreground">
              <SelectValue>
                {filterLevel === "ALL" ? "All Levels" : filterLevel}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Levels</SelectItem>
              <SelectItem value="Beginner">Beginner</SelectItem>
              <SelectItem value="Intermediate">Intermediate</SelectItem>
              <SelectItem value="Advanced">Advanced</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={sortBy}
            onValueChange={(val) => val && setSortBy(val as SortOption)}
          >
            <SelectTrigger className="w-full h-10 rounded-xl bg-background font-medium text-foreground">
              <span className="flex items-center gap-1.5 truncate">
                <ArrowUpDown
                  size={14}
                  className="text-muted-foreground shrink-0"
                />
                <SelectValue>{SORT_LABELS[sortBy]}</SelectValue>
              </span>
            </SelectTrigger>
            <SelectContent>
              {(Object.entries(SORT_LABELS) as [SortOption, string][]).map(
                ([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ),
              )}
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
            <span>
              Showing{" "}
              <strong className="text-foreground">
                {filteredAndSortedStudents.length}
              </strong>{" "}
              of {students.length} students
            </span>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setFilterParent("ALL");
                setFilterLevel("ALL");
                setSortBy("name_asc");
              }}
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline cursor-pointer"
            >
              <RotateCcw size={12} /> Reset Filters
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto pr-1.5 pb-1 flex flex-col gap-3 max-h-[55dvh] lg:max-h-none">
        {filteredAndSortedStudents.length > 0 ? (
          filteredAndSortedStudents.map((student) => {
            const pastLessons =
              student.lessons
                ?.filter((l: any) => l.status === "completed")
                .slice()
                .reverse() || [];
            const activeHomeworks =
              student.lessons?.filter(
                (l: any) => l.status === "pending_homework",
              ) || [];
            const age = getStudentAge(student.date_of_birth);

            return (
              <div
                key={student.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border border-border rounded-xl bg-background/60 shadow-xs hover:border-primary/50 transition-colors gap-4"
              >
                <div>
                  <h3 className="font-bold text-lg text-foreground">
                    {student.name} {student.surname}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>Parent: {student.parents?.name || "Unknown"}</span>
                    <span>•</span>
                    <span>
                      Level:{" "}
                      <span className="font-semibold text-primary">
                        {student.experience_level}
                      </span>
                    </span>
                    {age !== null && (
                      <>
                        <span>•</span>
                        <span>{age} yrs</span>
                      </>
                    )}
                  </p>
                  {activeHomeworks.length > 0 && (
                    <p className="text-xs font-bold text-amber-600 dark:text-amber-400 mt-2 bg-amber-500/10 inline-block px-2.5 py-1 rounded-md border border-amber-500/20">
                      {activeHomeworks.length} Active Assignment
                      {activeHomeworks.length > 1 ? "s" : ""}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <EditStudentDialog student={student} />
                  <HomeworkDialog
                    student={student}
                    activeHomeworks={activeHomeworks}
                    pastLessons={pastLessons}
                  />
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center p-8 text-muted-foreground border border-dashed rounded-xl">
            No students match your search or filters.
          </div>
        )}
      </div>
    </div>
  );
}

function EditStudentDialog({ student }: { student: any }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="flex-1 sm:flex-none px-4 py-2 bg-muted hover:bg-muted/80 text-foreground text-sm font-semibold rounded-lg transition-colors cursor-pointer border border-border">
        Edit Info
      </DialogTrigger>
      <DialogContent className="theme-dashboard sm:max-w-md bg-background border-border">
        <DialogHeader>
          <DialogTitle>Edit Profile & Level</DialogTitle>
        </DialogHeader>
        <StudentSettingsForm
          student={student}
          isAdmin={true}
          onSuccess={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function HomeworkDialog({
  student,
  activeHomeworks,
  pastLessons,
}: {
  student: any;
  activeHomeworks: any[];
  pastLessons: any[];
}) {
  const router = useRouter();
  const { showAlert } = useStatusAlert();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [homeworkInput, setHomeworkInput] = useState("");
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="flex-1 sm:flex-none px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold rounded-lg transition-colors cursor-pointer shadow-sm flex items-center justify-center gap-2">
        <BookOpen size={16} /> Homework
      </DialogTrigger>
      <DialogContent className="theme-dashboard sm:max-w-lg bg-background border-border max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">
            Homework for {student.name} {student.surname || ""}
          </DialogTitle>
        </DialogHeader>

        <div className="mt-2 space-y-6">
          <div className="space-y-3">
            <h3 className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-2 border-b border-border pb-2">
              <BookOpen size={16} /> Active Assignments
            </h3>
            <div className="max-h-[250px] overflow-y-auto pr-2 space-y-3">
              {activeHomeworks.length > 0 ? (
                activeHomeworks.map((hw: any) => (
                  <div
                    key={hw.id}
                    className="relative bg-amber-500/10 border border-amber-500/30 p-4 rounded-xl shadow-sm"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                        <CalendarPlus size={13} /> Assigned:{" "}
                        {formatStudioDate(hw.lesson_date, "MMM d, yyyy")}
                      </span>
                      <form
                        action={async (formData) => {
                          setDeletingId(hw.id);
                          const res = await deleteHomeworkAction(formData);
                          setDeletingId(null);
                          if (res?.error) {
                            showAlert({
                              status: "error",
                              title: "Clear Failed",
                              message: res.error,
                            });
                          } else {
                            showAlert({
                              status: "canceled",
                              title: "Assignment Cleared",
                              message: `Removed the active homework assignment for ${student.name}.`,
                              onClose: () => router.refresh(),
                            });
                          }
                        }}
                      >
                        <input type="hidden" name="lesson_id" value={hw.id} />
                        <Button
                          type="submit"
                          variant="ghost"
                          size="sm"
                          disabled={deletingId === hw.id}
                          className="h-7 px-2 text-destructive hover:bg-destructive/10 text-xs font-bold cursor-pointer"
                        >
                          {deletingId === hw.id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <span className="flex items-center gap-1">
                              <Trash2 size={12} /> Clear
                            </span>
                          )}
                        </Button>
                      </form>
                    </div>
                    <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed bg-background/50 p-3 rounded-lg border border-border">
                      {hw.teacher_notes}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-amber-700/70 dark:text-amber-400/70 italic font-medium p-4 bg-amber-500/5 rounded-xl border border-dashed border-amber-500/20 text-center">
                  No assignments currently active.
                </p>
              )}
            </div>
          </div>

          <form
            action={async (formData) => {
              setIsSubmitting(true);
              const result = await assignHomeworkAction(formData);
              setIsSubmitting(false);
              if (result?.error) {
                showAlert({
                  status: "error",
                  title: "Assignment Failed",
                  message: result.error,
                });
              } else {
                setHomeworkInput("");
                showAlert({
                  status: "success",
                  title: "Homework Assigned",
                  message: `New practice assignment sent to ${student.name}. Their parent has been notified.`,
                  onClose: () => router.refresh(),
                });
              }
            }}
            className="space-y-3 p-4 bg-muted/30 border border-border rounded-xl"
          >
            <label className="text-sm font-bold text-foreground block">
              Assign New Homework
            </label>
            <input type="hidden" name="student_id" value={student.id} />
            <Textarea
              name="homework"
              value={homeworkInput}
              onChange={(e) => setHomeworkInput(e.target.value)}
              required
              placeholder="Describe the new practice exercise here..."
              className="bg-background min-h-[100px]"
            />
            <Button
              type="submit"
              disabled={isSubmitting || !homeworkInput.trim()}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 size={16} className="animate-spin mr-2" />
              ) : null}{" "}
              Send Assignment
            </Button>
          </form>

          <div className="space-y-3 pt-2">
            <h4 className="font-bold text-sm text-foreground border-b border-border pb-2">
              Past Completed Lessons & Assignments
            </h4>
            <div className="max-h-[220px] overflow-y-auto pr-2 space-y-2">
              {pastLessons.length > 0 ? (
                pastLessons.map((l: any) => {
                  const isHomework =
                    l.topic === "Completed Practice Assignment" ||
                    l.lesson_type === "homework";
                  return (
                    <div
                      key={l.id}
                      className={`p-3 rounded-lg border text-sm ${isHomework ? "bg-emerald-500/5 border-emerald-500/20" : "bg-muted/50 border-border"}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                          {isHomework ? (
                            <CheckCircle2
                              size={13}
                              className="text-emerald-500"
                            />
                          ) : (
                            <FileText size={13} className="text-primary" />
                          )}
                          {formatStudioDate(l.lesson_date, "MMM d, yyyy")}
                        </p>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${isHomework ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "bg-muted text-muted-foreground"}`}
                        >
                          {l.topic || "Lesson"}
                        </span>
                      </div>
                      <p className="text-muted-foreground text-xs whitespace-pre-wrap pl-4">
                        {l.teacher_notes || "No notes."}
                      </p>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-muted-foreground italic">
                  No completed lessons or assignments yet.
                </p>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
