"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  BookOpen,
  CheckCircle2,
  Sparkles,
  CalendarPlus,
  ArrowUpDown,
  RotateCcw,
  Trash2,
  PlusCircle,
  Loader2,
  User,
  AlertTriangle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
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
import { useStatusAlert } from "@/components/StatusAlert";

type HomeworkStatusFilter = "ALL" | "ACTIVE" | "COMPLETED";
type HomeworkSortOption =
  | "date_desc"
  | "date_asc"
  | "student_asc"
  | "student_desc"
  | "status_active_first";

const STATUS_LABELS: Record<HomeworkStatusFilter, string> = {
  ALL: "All Statuses",
  ACTIVE: "Active Only",
  COMPLETED: "Completed Only",
};

const SORT_LABELS: Record<HomeworkSortOption, string> = {
  date_desc: "Date (Newest First)",
  date_asc: "Date (Oldest First)",
  student_asc: "Student (A → Z)",
  student_desc: "Student (Z → A)",
  status_active_first: "Status (Active First)",
};

function getStudentAndParent(item: any) {
  const s = Array.isArray(item.students) ? item.students[0] : item.students;
  const p = s?.parents
    ? Array.isArray(s.parents)
      ? s.parents[0]
      : s.parents
    : null;
  const studentFullName = [s?.name, s?.surname]
    .filter(Boolean)
    .join(" ")
    .trim();
  return {
    studentId: item.student_id || "",
    studentName: studentFullName || "Unknown Student",
    parentName: p?.name || "Unknown Parent",
  };
}

export default function AdminHomeworkDirectory({
  homeworkItems,
  students,
}: {
  homeworkItems: any[];
  students: any[];
}) {
  const router = useRouter();
  const { showAlert } = useStatusAlert();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterParent, setFilterParent] = useState("ALL");
  const [filterStudent, setFilterStudent] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState<HomeworkStatusFilter>("ALL");
  const [sortBy, setSortBy] = useState<HomeworkSortOption>("date_desc");

  // Assign Homework modal state
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignStudentId, setAssignStudentId] = useState("");
  const [assignText, setAssignText] = useState("");
  const [isAssigning, setIsAssigning] = useState(false);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    studentName: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const uniqueParents = useMemo(() => {
    const set = new Set<string>();
    for (const s of students) {
      const pName = Array.isArray(s.parents)
        ? s.parents[0]?.name
        : s.parents?.name;
      if (pName) set.add(pName);
    }
    for (const hw of homeworkItems) {
      const { parentName } = getStudentAndParent(hw);
      if (parentName && parentName !== "Unknown Parent") set.add(parentName);
    }
    return Array.from(set).sort();
  }, [students, homeworkItems]);

  // Students dropdown cascades from selected Parent
  const availableStudents = useMemo(() => {
    return students
      .filter((s) => {
        if (filterParent === "ALL") return true;
        const pName = Array.isArray(s.parents)
          ? s.parents[0]?.name
          : s.parents?.name;
        return pName === filterParent;
      })
      .map((s) => ({
        id: s.id as string,
        label: [s.name, s.surname].filter(Boolean).join(" ").trim(),
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [students, filterParent]);

  const handleParentChange = (val: string) => {
    setFilterParent(val);
    if (val === "ALL") return;
    const stillValid = students.some((s) => {
      const pName = Array.isArray(s.parents)
        ? s.parents[0]?.name
        : s.parents?.name;
      return s.id === filterStudent && pName === val;
    });
    if (!stillValid) {
      setFilterStudent("ALL");
    }
  };

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    filterParent !== "ALL" ||
    filterStudent !== "ALL" ||
    filterStatus !== "ALL" ||
    sortBy !== "date_desc";

  const filteredAndSorted = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    const filtered = homeworkItems.filter((item) => {
      const { studentId, studentName, parentName } = getStudentAndParent(item);
      const isActive = item.status === "pending_homework";

      const matchesSearch =
        !q ||
        studentName.toLowerCase().includes(q) ||
        parentName.toLowerCase().includes(q) ||
        (item.teacher_notes || "").toLowerCase().includes(q);

      const matchesParent =
        filterParent === "ALL" || parentName === filterParent;

      const matchesStudent =
        filterStudent === "ALL" || studentId === filterStudent;

      const matchesStatus =
        filterStatus === "ALL" ||
        (filterStatus === "ACTIVE" && isActive) ||
        (filterStatus === "COMPLETED" && !isActive);

      return matchesSearch && matchesParent && matchesStudent && matchesStatus;
    });

    return [...filtered].sort((a, b) => {
      const dateA = new Date(a.lesson_date).getTime();
      const dateB = new Date(b.lesson_date).getTime();
      const nameA = getStudentAndParent(a).studentName.toLowerCase();
      const nameB = getStudentAndParent(b).studentName.toLowerCase();

      switch (sortBy) {
        case "date_desc":
          return dateB - dateA;
        case "date_asc":
          return dateA - dateB;
        case "student_asc":
          return nameA !== nameB ? nameA.localeCompare(nameB) : dateB - dateA;
        case "student_desc":
          return nameA !== nameB ? nameB.localeCompare(nameA) : dateB - dateA;
        case "status_active_first": {
          const rankA = a.status === "pending_homework" ? 0 : 1;
          const rankB = b.status === "pending_homework" ? 0 : 1;
          return rankA !== rankB ? rankA - rankB : dateB - dateA;
        }
        default:
          return 0;
      }
    });
  }, [
    homeworkItems,
    searchTerm,
    filterParent,
    filterStudent,
    filterStatus,
    sortBy,
  ]);

  const selectedStudentLabel =
    filterStudent === "ALL"
      ? "All Students"
      : availableStudents.find((s) => s.id === filterStudent)?.label ||
        "All Students";

  const selectedAssignStudentLabel =
    students
      .filter((s) => s.id === assignStudentId)
      .map((s) => [s.name, s.surname].filter(Boolean).join(" ").trim())[0] ||
    "Choose a student...";

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignStudentId || !assignText.trim()) return;

    setIsAssigning(true);
    const fd = new FormData();
    fd.append("student_id", assignStudentId);
    fd.append("homework", assignText.trim());
    const result = await assignHomeworkAction(fd);
    setIsAssigning(false);

    if (result?.error) {
      showAlert({
        status: "error",
        title: "Assignment Failed",
        message: result.error,
      });
    } else {
      const targetName = selectedAssignStudentLabel;
      setAssignOpen(false);
      setAssignStudentId("");
      setAssignText("");
      showAlert({
        status: "success",
        title: "Homework Assigned",
        message: `New practice assignment sent to ${targetName}. Their parent has been notified.`,
        onClose: () => router.refresh(),
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const fd = new FormData();
    fd.append("lesson_id", deleteTarget.id);
    const result = await deleteHomeworkAction(fd);
    setIsDeleting(false);

    if (result?.error) {
      showAlert({
        status: "error",
        title: "Delete Failed",
        message: result.error,
      });
    } else {
      const studentName = deleteTarget.studentName;
      setDeleteTarget(null);
      showAlert({
        status: "canceled",
        title: "Assignment Removed",
        message: `Removed the homework assignment for ${studentName}.`,
        onClose: () => router.refresh(),
      });
    }
  };
  return (
    <div className="flex flex-col flex-1 min-h-0 gap-4">
      {" "}
      {/* PINNED FILTER, SORT & ASSIGN TOOLBAR */}{" "}
      <div className="shrink-0 flex flex-col gap-3 p-4 bg-muted/40 border border-border rounded-2xl">
        {" "}
        <div className="flex flex-col sm:flex-row gap-2.5">
          {" "}
          <div className="relative flex-1">
            {" "}
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
            />{" "}
            <Input
              placeholder="Search by student, parent, or assignment text..."
              className="pl-10 bg-background border-input h-10 rounded-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />{" "}
          </div>{" "}
          <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
            {" "}
            <DialogTrigger className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 h-10 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap">
              {" "}
              <PlusCircle size={16} /> Assign Homework{" "}
            </DialogTrigger>{" "}
            <DialogContent className="theme-dashboard sm:max-w-md bg-background border-border text-foreground">
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle className="text-xl font-bold flex items-center gap-2">
                  {" "}
                  <BookOpen size={20} className="text-primary" /> Assign New
                  Homework{" "}
                </DialogTitle>{" "}
              </DialogHeader>{" "}
              <form onSubmit={handleAssignSubmit} className="space-y-4 pt-2">
                {" "}
                <div className="space-y-1.5">
                  {" "}
                  <label className="text-sm font-semibold text-foreground block">
                    {" "}
                    Student{" "}
                  </label>{" "}
                  <Select
                    value={assignStudentId}
                    onValueChange={(val) => val && setAssignStudentId(val)}
                  >
                    {" "}
                    <SelectTrigger className="w-full h-10 rounded-xl bg-background font-medium text-foreground">
                      {" "}
                      <SelectValue>
                        {selectedAssignStudentLabel}
                      </SelectValue>{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      {students.map((s) => {
                        const fullName = [s.name, s.surname]
                          .filter(Boolean)
                          .join(" ")
                          .trim();
                        const pName = Array.isArray(s.parents)
                          ? s.parents[0]?.name
                          : s.parents?.name;
                        return (
                          <SelectItem key={s.id} value={s.id}>
                            {" "}
                            {fullName} {pName ? ` (${pName})` : ""}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-foreground block">
                    Practice Exercise / Instructions
                  </label>
                  <Textarea
                    value={assignText}
                    onChange={(e) => setAssignText(e.target.value)}
                    required
                    placeholder="Describe the practice assignment..."
                    className="bg-background min-h-[120px] rounded-xl"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={
                    isAssigning || !assignStudentId || !assignText.trim()
                  }
                  className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl cursor-pointer"
                >
                  {isAssigning ? (
                    <Loader2 size={16} className="animate-spin mr-2" />
                  ) : null}
                  {isAssigning ? "Sending..." : "Send Assignment"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
          {/* Parent Filter */}
          <Select
            value={filterParent}
            onValueChange={(val) => val && handleParentChange(val)}
          >
            <SelectTrigger className="w-full h-10 rounded-xl bg-background font-medium text-foreground">
              <SelectValue>
                {filterParent === "ALL" ? "All Parents" : filterParent}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Parents</SelectItem>
              {uniqueParents.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Student Filter (cascades from Parent) */}
          <Select
            value={filterStudent}
            onValueChange={(val) => val && setFilterStudent(val)}
          >
            <SelectTrigger className="w-full h-10 rounded-xl bg-background font-medium text-foreground">
              <SelectValue>{selectedStudentLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Students</SelectItem>
              {availableStudents.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Status Filter */}
          <Select
            value={filterStatus}
            onValueChange={(val) =>
              val && setFilterStatus(val as HomeworkStatusFilter)
            }
          >
            <SelectTrigger className="w-full h-10 rounded-xl bg-background font-medium text-foreground">
              <SelectValue>{STATUS_LABELS[filterStatus]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {(
                Object.entries(STATUS_LABELS) as [
                  HomeworkStatusFilter,
                  string,
                ][]
              ).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Sort Order */}
          <Select
            value={sortBy}
            onValueChange={(val) => val && setSortBy(val as HomeworkSortOption)}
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
              {(
                Object.entries(SORT_LABELS) as [HomeworkSortOption, string][]
              ).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
            <span>
              Showing{" "}
              <strong className="text-foreground">
                {filteredAndSorted.length}
              </strong>{" "}
              of {homeworkItems.length} assignments
            </span>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setFilterParent("ALL");
                setFilterStudent("ALL");
                setFilterStatus("ALL");
                setSortBy("date_desc");
              }}
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline cursor-pointer"
            >
              <RotateCcw size={12} /> Reset Filters
            </button>
          </div>
        )}
      </div>
      {/* INTERNALLY SCROLLABLE HOMEWORK LIST */}
      <div className="flex-1 min-h-0 overflow-y-auto pr-1.5 pb-1 flex flex-col gap-3 max-h-[55dvh] lg:max-h-none">
        {filteredAndSorted.length > 0 ? (
          filteredAndSorted.map((hw) => {
            const isActive = hw.status === "pending_homework";
            const { studentName, parentName } = getStudentAndParent(hw);

            return (
              <div
                key={hw.id}
                className={`p-4 sm:p-5 rounded-xl border shadow-xs flex flex-col gap-3 transition-colors ${
                  isActive
                    ? "bg-amber-500/8 border-amber-500/35"
                    : "bg-emerald-500/5 border-emerald-500/25"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 font-bold text-sm text-foreground">
                        <CalendarPlus
                          size={14}
                          className={
                            isActive ? "text-amber-500" : "text-emerald-500"
                          }
                        />
                        {formatStudioDate(hw.lesson_date, "EEE, MMM d, yyyy")}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isActive
                            ? "bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30"
                            : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25"
                        }`}
                      >
                        {isActive ? (
                          <>
                            <Sparkles size={10} /> In Progress
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={10} /> Completed
                          </>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground flex-wrap">
                      <User size={13} className="shrink-0 opacity-75" />
                      <span className="font-semibold text-foreground/85">
                        {studentName}
                      </span>
                      <span>(Child of {parentName})</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ id: hw.id, studentName })}
                    className="self-start sm:self-center inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-destructive hover:bg-destructive/10 border border-transparent hover:border-destructive/20 transition-colors cursor-pointer shrink-0"
                    title="Delete Assignment"
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>

                <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed bg-background/60 p-3.5 rounded-xl border border-border/80">
                  {hw.teacher_notes || "No instructions provided."}
                </p>
              </div>
            );
          })
        ) : (
          <div className="text-center p-10 text-muted-foreground border border-dashed border-border rounded-xl bg-muted/20">
            No homework assignments match your current filters.
          </div>
        )}
      </div>
      {/* DELETE CONFIRMATION MODAL */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent className="theme-dashboard sm:max-w-md p-6 bg-background border-border text-foreground z-[60]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive text-xl font-bold">
              <AlertTriangle size={22} /> Remove Assignment?
            </DialogTitle>
            <DialogDescription className="pt-2 text-sm text-muted-foreground leading-relaxed">
              Are you sure you want to permanently remove this homework record
              for{" "}
              <strong className="text-foreground">
                {deleteTarget?.studentName}
              </strong>
              ? This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col sm:flex-row items-center gap-3 mt-4 w-full">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
              className="w-full sm:flex-1 border-border hover:bg-muted text-foreground cursor-pointer"
            >
              Keep
            </Button>
            <Button
              type="button"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="w-full sm:flex-1 bg-destructive hover:bg-destructive/90 text-destructive-foreground font-bold cursor-pointer"
            >
              {isDeleting ? (
                <Loader2 size={16} className="animate-spin mr-2" />
              ) : (
                <Trash2 size={16} className="mr-2" />
              )}
              {isDeleting ? "Removing..." : "Yes, Remove"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
