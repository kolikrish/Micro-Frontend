import {
  STORES,
  deleteMany,
  ensureSeededForTeacher,
  getAllByTeacher,
  notifyDataChange,
  putMany,
  putRecord,
} from "./idb";
import type {
  AttendanceAnalyticsData,
  AttendanceDayPoint,
  AttendanceRecord,
  AttendanceRiskStudent,
  AttendanceStatus,
  BatchAttendanceEntry,
  BatchItem,
  BatchPayload,
  ExecutiveDashboardData,
  FeeRecord,
  FeeStatus,
  MonthlyFeeSummary,
  OverdueStudentItem,
  OverdueSummaryAlert,
  PaymentMethod,
  PaymentTransaction,
  StoredBatch,
  StoredEnrollment,
  StoredStudent,
  StudentAttendanceSummary,
  StudentFeeEntry,
  StudentFeeHistory,
  StudentItem,
  StudentPayload,
  TodayBatchSchedule,
  TodayCollectionSummary,
} from "./types";
import { getLocalSession } from "./user-context";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getTodayString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getCurrentMonthString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

async function requireSessionTeacherId(): Promise<string | null> {
  const session = getLocalSession();
  const teacherId = session?.user?.id;
  if (!teacherId) return null;
  await ensureSeededForTeacher(teacherId);
  return teacherId;
}

export async function getTeacherBatches(): Promise<BatchItem[]> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) return [];

  const [batches, enrollments] = await Promise.all([
    getAllByTeacher<StoredBatch>(STORES.BATCHES, teacherId),
    getAllByTeacher<StoredEnrollment>(STORES.ENROLLMENTS, teacherId),
  ]);

  const counts = new Map<string, number>();
  enrollments.forEach((enr) => {
    counts.set(enr.batch_id, (counts.get(enr.batch_id) || 0) + 1);
  });

  return [...batches]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((b) => ({
      id: b.id,
      name: b.name,
      subject: b.subject,
      days: b.days,
      start_time: b.start_time,
      end_time: b.end_time,
      default_monthly_fee: Number(b.default_monthly_fee),
      student_count: counts.get(b.id) || 0,
    }));
}

export async function getTeacherStudents(): Promise<StudentItem[]> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) return [];

  const [students, batches, enrollments] = await Promise.all([
    getAllByTeacher<StoredStudent>(STORES.STUDENTS, teacherId),
    getAllByTeacher<StoredBatch>(STORES.BATCHES, teacherId),
    getAllByTeacher<StoredEnrollment>(STORES.ENROLLMENTS, teacherId),
  ]);

  const batchMap = new Map(batches.map((b) => [b.id, b]));
  const enrByStudent = new Map<string, StoredEnrollment[]>();
  enrollments.forEach((enr) => {
    const list = enrByStudent.get(enr.student_id) || [];
    list.push(enr);
    enrByStudent.set(enr.student_id, list);
  });

  return [...students]
    .sort((a, b) => a.full_name.localeCompare(b.full_name))
    .map((s) => ({
      id: s.id,
      full_name: s.full_name,
      grade: s.grade,
      parent_name: s.parent_name,
      parent_phone: s.parent_phone,
      joined_date: s.joined_date,
      notes: s.notes,
      is_archived: s.is_archived,
      enrollments: (enrByStudent.get(s.id) || []).map((enr) => {
        const batch = batchMap.get(enr.batch_id);
        return {
          batch_id: enr.batch_id,
          custom_fee: enr.custom_fee !== null ? Number(enr.custom_fee) : null,
          batch: batch
            ? {
                id: batch.id,
                name: batch.name,
                default_monthly_fee: Number(batch.default_monthly_fee),
              }
            : undefined,
        };
      }),
    }));
}

export async function getStudentById(
  studentId: string
): Promise<StudentItem | null> {
  const students = await getTeacherStudents();
  return students.find((s) => s.id === studentId) ?? null;
}

export async function createBatch(payload: BatchPayload): Promise<{
  data?: BatchItem;
  error?: string;
}> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) return { error: "Authentication required." };

  if (!payload.name.trim()) {
    return { error: "Batch name is required." };
  }

  const batch: StoredBatch = {
    id: generateId("batch"),
    teacher_id: teacherId,
    name: payload.name.trim(),
    subject: payload.subject?.trim() || null,
    days: payload.days,
    start_time: payload.startTime || null,
    end_time: payload.endTime || null,
    default_monthly_fee: Number(payload.defaultMonthlyFee || 0),
    created_at: new Date().toISOString(),
  };

  await putRecord(STORES.BATCHES, batch);
  notifyDataChange();

  return {
    data: {
      id: batch.id,
      name: batch.name,
      subject: batch.subject,
      days: batch.days,
      start_time: batch.start_time,
      end_time: batch.end_time,
      default_monthly_fee: batch.default_monthly_fee,
      student_count: 0,
    },
  };
}

export async function updateBatch(
  batchId: string,
  payload: BatchPayload
): Promise<{ data?: BatchItem; error?: string }> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) return { error: "Authentication required." };

  if (!payload.name?.trim()) {
    return { error: "Batch name is required." };
  }

  const [batches, enrollments] = await Promise.all([
    getAllByTeacher<StoredBatch>(STORES.BATCHES, teacherId),
    getAllByTeacher<StoredEnrollment>(STORES.ENROLLMENTS, teacherId),
  ]);

  const existing = batches.find((b) => b.id === batchId);
  if (!existing) {
    return { error: "Batch not found." };
  }

  const updated: StoredBatch = {
    ...existing,
    name: payload.name.trim(),
    subject: payload.subject?.trim() || null,
    days: payload.days,
    start_time: payload.startTime || null,
    end_time: payload.endTime || null,
    default_monthly_fee: Number(payload.defaultMonthlyFee || 0),
  };

  await putRecord(STORES.BATCHES, updated);
  notifyDataChange();

  const studentCount = enrollments.filter((e) => e.batch_id === batchId).length;
  return {
    data: {
      id: updated.id,
      name: updated.name,
      subject: updated.subject,
      days: updated.days,
      start_time: updated.start_time,
      end_time: updated.end_time,
      default_monthly_fee: updated.default_monthly_fee,
      student_count: studentCount,
    },
  };
}

export async function deleteBatch(
  batchId: string
): Promise<{ success?: boolean; error?: string }> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) return { error: "Authentication required." };

  const [batches, enrollments, attendance] = await Promise.all([
    getAllByTeacher<StoredBatch>(STORES.BATCHES, teacherId),
    getAllByTeacher<StoredEnrollment>(STORES.ENROLLMENTS, teacherId),
    getAllByTeacher<AttendanceRecord>(STORES.ATTENDANCE, teacherId),
  ]);

  const existing = batches.find((b) => b.id === batchId);
  if (!existing) {
    return {
      error: "Unable to delete batch. Record not found or insufficient permissions.",
    };
  }

  const enrollIds = enrollments
    .filter((e) => e.batch_id === batchId)
    .map((e) => e.id);
  const attendanceIds = attendance
    .filter((a) => a.batch_id === batchId)
    .map((a) => a.id);

  await Promise.all([
    deleteMany(STORES.ENROLLMENTS, enrollIds),
    deleteMany(STORES.ATTENDANCE, attendanceIds),
    deleteMany(STORES.BATCHES, [batchId]),
  ]);

  notifyDataChange();
  return { success: true };
}

export async function createStudent(payload: StudentPayload): Promise<{
  data?: StoredStudent;
  error?: string;
}> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) return { error: "Authentication required." };

  if (!payload.fullName.trim()) {
    return { error: "Student name is required." };
  }
  if (!payload.parentPhone.trim()) {
    return { error: "Parent phone number is required." };
  }

  const student: StoredStudent = {
    id: generateId("student"),
    teacher_id: teacherId,
    full_name: payload.fullName.trim(),
    grade: payload.grade?.trim() || null,
    parent_name: payload.parentName?.trim() || null,
    parent_phone: payload.parentPhone.trim(),
    joined_date: payload.joinedDate || getTodayString(),
    notes: payload.notes?.trim() || null,
    is_archived: false,
    created_at: new Date().toISOString(),
  };

  const enrollments: StoredEnrollment[] = payload.enrollments.map((enr) => ({
    id: `${student.id}__${enr.batchId}`,
    teacher_id: teacherId,
    batch_id: enr.batchId,
    student_id: student.id,
    custom_fee:
      typeof enr.customFee === "number" && !isNaN(enr.customFee)
        ? enr.customFee
        : null,
  }));

  await Promise.all([
    putRecord(STORES.STUDENTS, student),
    putMany(STORES.ENROLLMENTS, enrollments),
  ]);

  notifyDataChange();
  return { data: student };
}

export async function updateStudent(
  studentId: string,
  payload: StudentPayload
): Promise<{ success?: boolean; error?: string }> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) return { error: "Authentication required." };

  if (!payload.fullName?.trim()) {
    return { error: "Student name is required." };
  }
  if (!payload.parentPhone?.trim()) {
    return { error: "Parent phone number is required." };
  }

  const [students, enrollments] = await Promise.all([
    getAllByTeacher<StoredStudent>(STORES.STUDENTS, teacherId),
    getAllByTeacher<StoredEnrollment>(STORES.ENROLLMENTS, teacherId),
  ]);

  const existing = students.find((s) => s.id === studentId);
  if (!existing) {
    return { error: "Student not found." };
  }

  const updated: StoredStudent = {
    ...existing,
    full_name: payload.fullName.trim(),
    grade: payload.grade?.trim() || null,
    parent_name: payload.parentName?.trim() || null,
    parent_phone: payload.parentPhone.trim(),
    notes: payload.notes?.trim() || null,
    joined_date: payload.joinedDate?.trim() || existing.joined_date,
  };

  const oldEnrollIds = enrollments
    .filter((e) => e.student_id === studentId)
    .map((e) => e.id);

  const newEnrollments: StoredEnrollment[] = payload.enrollments.map((enr) => ({
    id: `${studentId}__${enr.batchId}`,
    teacher_id: teacherId,
    batch_id: enr.batchId,
    student_id: studentId,
    custom_fee:
      typeof enr.customFee === "number" && !isNaN(enr.customFee)
        ? enr.customFee
        : null,
  }));

  await putRecord(STORES.STUDENTS, updated);
  await deleteMany(STORES.ENROLLMENTS, oldEnrollIds);
  await putMany(STORES.ENROLLMENTS, newEnrollments);

  notifyDataChange();
  return { success: true };
}

export async function toggleArchiveStudent(
  studentId: string,
  isArchived: boolean
): Promise<{ success?: boolean; error?: string }> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) return { error: "Authentication required." };

  const students = await getAllByTeacher<StoredStudent>(STORES.STUDENTS, teacherId);
  const existing = students.find((s) => s.id === studentId);
  if (!existing) {
    return { error: "Student not found." };
  }

  await putRecord(STORES.STUDENTS, { ...existing, is_archived: isArchived });
  notifyDataChange();
  return { success: true };
}

export async function deleteStudent(
  studentId: string
): Promise<{ success?: boolean; error?: string }> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) return { error: "Authentication required." };

  const [students, enrollments, attendance, fees, transactions] =
    await Promise.all([
      getAllByTeacher<StoredStudent>(STORES.STUDENTS, teacherId),
      getAllByTeacher<StoredEnrollment>(STORES.ENROLLMENTS, teacherId),
      getAllByTeacher<AttendanceRecord>(STORES.ATTENDANCE, teacherId),
      getAllByTeacher<FeeRecord>(STORES.FEES, teacherId),
      getAllByTeacher<PaymentTransaction>(STORES.TRANSACTIONS, teacherId),
    ]);

  const existing = students.find((s) => s.id === studentId);
  if (!existing) {
    return {
      error: "Unable to delete student. Record not found or insufficient permissions.",
    };
  }

  await Promise.all([
    deleteMany(
      STORES.ENROLLMENTS,
      enrollments.filter((e) => e.student_id === studentId).map((e) => e.id)
    ),
    deleteMany(
      STORES.ATTENDANCE,
      attendance.filter((a) => a.student_id === studentId).map((a) => a.id)
    ),
    deleteMany(
      STORES.FEES,
      fees.filter((f) => f.student_id === studentId).map((f) => f.id)
    ),
    deleteMany(
      STORES.TRANSACTIONS,
      transactions.filter((t) => t.student_id === studentId).map((t) => t.id)
    ),
    deleteMany(STORES.STUDENTS, [studentId]),
  ]);

  notifyDataChange();
  return { success: true };
}

export async function getBatchAttendance(
  batchId: string,
  date: string
): Promise<{
  error?: string;
  entries: BatchAttendanceEntry[];
  isRecorded: boolean;
}> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) {
    return { error: "Authentication required.", entries: [], isRecorded: false };
  }

  const [enrollments, students, attendance] = await Promise.all([
    getAllByTeacher<StoredEnrollment>(STORES.ENROLLMENTS, teacherId),
    getAllByTeacher<StoredStudent>(STORES.STUDENTS, teacherId),
    getAllByTeacher<AttendanceRecord>(STORES.ATTENDANCE, teacherId),
  ]);

  const studentMap = new Map(students.map((s) => [s.id, s]));
  const activeStudents = enrollments
    .filter((e) => e.batch_id === batchId)
    .map((e) => studentMap.get(e.student_id))
    .filter((s): s is StoredStudent => Boolean(s && !s.is_archived))
    .sort((a, b) => a.full_name.localeCompare(b.full_name));

  const existingRecords = attendance.filter(
    (r) => r.batch_id === batchId && r.date === date
  );
  const recordMap = new Map<
    string,
    { status: AttendanceStatus; note: string | null }
  >();
  existingRecords.forEach((r) => {
    recordMap.set(r.student_id, {
      status: r.status,
      note: r.note || null,
    });
  });

  const isRecorded = existingRecords.length > 0;
  const entries: BatchAttendanceEntry[] = activeStudents.map((s) => {
    const rec = recordMap.get(s.id);
    return {
      student_id: s.id,
      student_name: s.full_name,
      grade: s.grade,
      parent_name: s.parent_name,
      parent_phone: s.parent_phone,
      status: rec ? rec.status : "present",
      note: rec ? rec.note : null,
    };
  });

  return { entries, isRecorded };
}

export async function saveBatchAttendance({
  batchId,
  date,
  entries,
}: {
  batchId: string;
  date: string;
  entries: Array<{
    studentId: string;
    status: AttendanceStatus;
    note?: string | null;
  }>;
}): Promise<{ success?: boolean; count?: number; error?: string }> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) return { error: "Authentication required." };

  if (!batchId || !date) {
    return { error: "Batch and date are required." };
  }
  if (entries.length === 0) {
    return { error: "No students to record." };
  }

  const nowIso = new Date().toISOString();
  const rows: AttendanceRecord[] = entries.map((e) => ({
    id: `${teacherId}__${batchId}__${e.studentId}__${date}`,
    teacher_id: teacherId,
    batch_id: batchId,
    student_id: e.studentId,
    date,
    status: e.status,
    note: e.note?.trim() || null,
    created_at: nowIso,
    updated_at: nowIso,
  }));

  await putMany(STORES.ATTENDANCE, rows);
  notifyDataChange();
  return { success: true, count: rows.length };
}

export async function getStudentAttendanceHistory(
  studentId: string
): Promise<{ error?: string; summary?: StudentAttendanceSummary }> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) return { error: "Authentication required." };

  const [records, batches] = await Promise.all([
    getAllByTeacher<AttendanceRecord>(STORES.ATTENDANCE, teacherId),
    getAllByTeacher<StoredBatch>(STORES.BATCHES, teacherId),
  ]);

  const batchMap = new Map(batches.map((b) => [b.id, b.name]));
  const studentRecords = records
    .filter((r) => r.student_id === studentId)
    .sort((a, b) => b.date.localeCompare(a.date));

  const totalDays = studentRecords.length;
  const presentDays = studentRecords.filter((r) => r.status === "present").length;
  const absentDays = studentRecords.filter((r) => r.status === "absent").length;
  const lateDays = studentRecords.filter((r) => r.status === "late").length;
  const holidayDays = studentRecords.filter((r) => r.status === "holiday").length;

  const attendedDays = presentDays + lateDays;
  const totalCountableDays = totalDays - holidayDays;
  const attendancePercentage =
    totalCountableDays > 0
      ? Math.round((attendedDays / totalCountableDays) * 100)
      : 100;

  const recentRecords = studentRecords.slice(0, 30).map((r) => ({
    id: r.id,
    date: r.date,
    status: r.status,
    note: r.note,
    batch_name: batchMap.get(r.batch_id) || "Batch",
  }));

  return {
    summary: {
      totalDays,
      presentDays,
      absentDays,
      lateDays,
      holidayDays,
      attendancePercentage,
      recentRecords,
    },
  };
}

export async function getMonthlyFees(month: string): Promise<{
  error?: string;
  entries: StudentFeeEntry[];
  summary: MonthlyFeeSummary;
}> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) {
    return {
      error: "Authentication required.",
      entries: [],
      summary: {
        month,
        totalBilled: 0,
        totalCollected: 0,
        totalPending: 0,
        totalStudents: 0,
        paidCount: 0,
        pendingCount: 0,
        partiallyPaidCount: 0,
      },
    };
  }

  const [students, batches, enrollments, allFees, allTransactions] =
    await Promise.all([
      getAllByTeacher<StoredStudent>(STORES.STUDENTS, teacherId),
      getAllByTeacher<StoredBatch>(STORES.BATCHES, teacherId),
      getAllByTeacher<StoredEnrollment>(STORES.ENROLLMENTS, teacherId),
      getAllByTeacher<FeeRecord>(STORES.FEES, teacherId),
      getAllByTeacher<PaymentTransaction>(STORES.TRANSACTIONS, teacherId),
    ]);

  const activeStudents = students
    .filter((s) => !s.is_archived)
    .sort((a, b) => a.full_name.localeCompare(b.full_name));

  const batchMap = new Map(batches.map((b) => [b.id, b]));
  const enrByStudent = new Map<string, StoredEnrollment[]>();
  enrollments.forEach((enr) => {
    const list = enrByStudent.get(enr.student_id) || [];
    list.push(enr);
    enrByStudent.set(enr.student_id, list);
  });

  const recordMap = new Map<string, FeeRecord>();
  allFees
    .filter((f) => f.month === month)
    .forEach((f) => recordMap.set(f.student_id, f));

  const nowIso = new Date().toISOString();
  const missingRows: FeeRecord[] = [];
  activeStudents.forEach((s) => {
    if (!recordMap.has(s.id)) {
      const studentEnrs = enrByStudent.get(s.id) || [];
      const totalDue = studentEnrs.reduce((sum, enr) => {
        if (enr.custom_fee !== null && enr.custom_fee !== undefined) {
          return sum + Number(enr.custom_fee);
        }
        const batch = batchMap.get(enr.batch_id);
        return sum + Number(batch?.default_monthly_fee || 0);
      }, 0);

      const newRecord: FeeRecord = {
        id: `fee-${s.id}-${month}`,
        teacher_id: teacherId,
        student_id: s.id,
        month,
        amount_due: totalDue,
        amount_paid: 0,
        discount: 0,
        status: "pending",
        due_date: `${month}-05`,
        created_at: nowIso,
        updated_at: nowIso,
      };
      missingRows.push(newRecord);
      recordMap.set(s.id, newRecord);
    }
  });

  if (missingRows.length > 0) {
    await putMany(STORES.FEES, missingRows);
  }

  const feeRecordIds = new Set(Array.from(recordMap.values()).map((r) => r.id));
  const transactionMap = new Map<string, PaymentTransaction>();

  [...allTransactions]
    .filter((t) => feeRecordIds.has(t.fee_record_id))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .forEach((t) => {
      if (!transactionMap.has(t.fee_record_id)) {
        transactionMap.set(t.fee_record_id, t);
      }
    });

  let totalBilled = 0;
  let totalCollected = 0;
  let paidCount = 0;
  let pendingCount = 0;
  let partiallyPaidCount = 0;

  const entries: StudentFeeEntry[] = activeStudents.map((s) => {
    const record = recordMap.get(s.id);
    const amountDue = record ? Number(record.amount_due) : 0;
    const amountPaid = record ? Number(record.amount_paid) : 0;
    const discount = record ? Number(record.discount) : 0;
    const netDue = Math.max(0, amountDue - discount);
    const balanceRemaining = Math.max(0, netDue - amountPaid);
    const status: FeeStatus = record ? record.status : "pending";

    totalBilled += netDue;
    totalCollected += amountPaid;

    if (status === "paid") paidCount++;
    else if (status === "partially_paid") partiallyPaidCount++;
    else pendingCount++;

    const enrolledBatches = (enrByStudent.get(s.id) || []).map((enr) => {
      const batch = batchMap.get(enr.batch_id);
      return {
        batch_id: enr.batch_id,
        batch_name: batch?.name || "Batch",
        fee:
          enr.custom_fee !== null && enr.custom_fee !== undefined
            ? Number(enr.custom_fee)
            : Number(batch?.default_monthly_fee || 0),
      };
    });

    const lastTx = record ? transactionMap.get(record.id) : undefined;

    return {
      fee_record_id: record?.id || "",
      student_id: s.id,
      student_name: s.full_name,
      grade: s.grade,
      parent_name: s.parent_name,
      parent_phone: s.parent_phone,
      enrolled_batches: enrolledBatches,
      month,
      amount_due: amountDue,
      amount_paid: amountPaid,
      discount,
      balance_remaining: balanceRemaining,
      status,
      due_date: record?.due_date || null,
      last_payment_date: lastTx?.payment_date || null,
      last_payment_method: lastTx?.payment_method || null,
      latest_receipt_number: lastTx?.receipt_number || null,
    };
  });

  const totalPending = Math.max(0, totalBilled - totalCollected);

  return {
    entries,
    summary: {
      month,
      totalBilled,
      totalCollected,
      totalPending,
      totalStudents: entries.length,
      paidCount,
      pendingCount,
      partiallyPaidCount,
    },
  };
}

export async function recordPayment({
  feeRecordId,
  studentId,
  amount,
  paymentMethod,
  paymentDate,
  notes,
}: {
  feeRecordId: string;
  studentId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentDate?: string;
  notes?: string;
}): Promise<{
  success?: boolean;
  error?: string;
  receiptNumber?: string;
  transaction?: PaymentTransaction;
}> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) return { error: "Authentication required." };

  if (!amount || isNaN(amount) || amount <= 0) {
    return { error: "Please enter a valid payment amount." };
  }

  const allFees = await getAllByTeacher<FeeRecord>(STORES.FEES, teacherId);
  const record = allFees.find((f) => f.id === feeRecordId);
  if (!record) {
    return { error: "Fee record not found." };
  }

  const monthCode = (record.month || getCurrentMonthString()).replace("-", "");
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const receiptNumber = `REC-${monthCode}-${randomSuffix}`;
  const effectiveDate = paymentDate || getTodayString();
  const nowIso = new Date().toISOString();

  const tx: PaymentTransaction = {
    id: generateId("tx"),
    fee_record_id: feeRecordId,
    teacher_id: teacherId,
    student_id: studentId,
    amount: Number(amount),
    payment_method: paymentMethod,
    payment_date: effectiveDate,
    receipt_number: receiptNumber,
    notes: notes?.trim() || null,
    created_at: nowIso,
  };

  const newAmountPaid = Number(record.amount_paid || 0) + Number(amount);
  const netDue = Math.max(
    0,
    Number(record.amount_due) - Number(record.discount || 0)
  );
  const newStatus: FeeStatus =
    newAmountPaid >= netDue ? "paid" : "partially_paid";

  const updatedRecord: FeeRecord = {
    ...record,
    amount_paid: newAmountPaid,
    status: newStatus,
    updated_at: nowIso,
  };

  await Promise.all([
    putRecord(STORES.TRANSACTIONS, tx),
    putRecord(STORES.FEES, updatedRecord),
  ]);

  notifyDataChange();
  return {
    success: true,
    receiptNumber,
    transaction: tx,
  };
}

export async function recordBulkPayments({
  payments,
  paymentMethod,
  paymentDate,
  notes,
}: {
  payments: Array<{
    feeRecordId: string;
    studentId: string;
    amount: number;
  }>;
  paymentMethod: PaymentMethod;
  paymentDate?: string;
  notes?: string;
}): Promise<{
  success?: boolean;
  error?: string;
  count?: number;
  totalCollected?: number;
}> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) return { error: "Authentication required." };

  if (!payments || payments.length === 0) {
    return { error: "No student payments provided." };
  }

  const effectiveDate = paymentDate || getTodayString();
  const nowIso = new Date().toISOString();
  const allFees = await getAllByTeacher<FeeRecord>(STORES.FEES, teacherId);
  const recordMap = new Map(allFees.map((r) => [r.id, r]));

  const transactionsToInsert: PaymentTransaction[] = [];
  const recordsToUpdate: FeeRecord[] = [];
  let totalCollected = 0;

  for (const item of payments) {
    const record = recordMap.get(item.feeRecordId);
    if (!record) continue;

    const amount = Number(item.amount);
    if (isNaN(amount) || amount <= 0) continue;

    const monthCode = (record.month || getCurrentMonthString()).replace("-", "");
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const receiptNumber = `REC-${monthCode}-${randomSuffix}`;

    transactionsToInsert.push({
      id: generateId("tx"),
      fee_record_id: item.feeRecordId,
      teacher_id: teacherId,
      student_id: item.studentId,
      amount,
      payment_method: paymentMethod,
      payment_date: effectiveDate,
      receipt_number: receiptNumber,
      notes: notes?.trim() || null,
      created_at: nowIso,
    });

    const newAmountPaid = Number(record.amount_paid || 0) + amount;
    const netDue = Math.max(
      0,
      Number(record.amount_due) - Number(record.discount || 0)
    );
    const newStatus: FeeStatus =
      newAmountPaid >= netDue ? "paid" : "partially_paid";

    recordsToUpdate.push({
      ...record,
      amount_paid: newAmountPaid,
      status: newStatus,
      updated_at: nowIso,
    });

    totalCollected += amount;
  }

  if (transactionsToInsert.length === 0) {
    return { error: "No valid payment amounts to process." };
  }

  await Promise.all([
    putMany(STORES.TRANSACTIONS, transactionsToInsert),
    putMany(STORES.FEES, recordsToUpdate),
  ]);

  notifyDataChange();
  return {
    success: true,
    count: transactionsToInsert.length,
    totalCollected,
  };
}

export async function getStudentFeeHistory(
  studentId: string
): Promise<StudentFeeHistory> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) {
    return {
      error: "Authentication required.",
      records: [],
      transactions: [],
      totalLifetimePaid: 0,
      totalPendingDues: 0,
    };
  }

  const [allFees, allTransactions] = await Promise.all([
    getAllByTeacher<FeeRecord>(STORES.FEES, teacherId),
    getAllByTeacher<PaymentTransaction>(STORES.TRANSACTIONS, teacherId),
  ]);

  const recordsData = allFees
    .filter((f) => f.student_id === studentId)
    .sort((a, b) => b.month.localeCompare(a.month));

  const txData = allTransactions
    .filter((t) => t.student_id === studentId)
    .sort((a, b) => b.payment_date.localeCompare(a.payment_date));

  let totalLifetimePaid = 0;
  let totalPendingDues = 0;

  const records = recordsData.map((r) => {
    const due = Number(r.amount_due);
    const paid = Number(r.amount_paid);
    const disc = Number(r.discount || 0);
    const net = Math.max(0, due - disc);
    const pending = Math.max(0, net - paid);

    totalLifetimePaid += paid;
    totalPendingDues += pending;

    return {
      id: r.id,
      month: r.month,
      amount_due: due,
      amount_paid: paid,
      discount: disc,
      status: r.status,
      due_date: r.due_date,
    };
  });

  return {
    records,
    transactions: txData,
    totalLifetimePaid,
    totalPendingDues,
  };
}

export async function getExecutiveDashboardData(): Promise<{
  data?: ExecutiveDashboardData;
  error?: string;
}> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) return { error: "Authentication required." };

  const todayStr = getTodayString();
  const currentMonth = getCurrentMonthString();
  const todayWeekday = WEEKDAYS[new Date().getDay()];

  const [batches, students, enrollments, attendanceRecords, allTransactions] =
    await Promise.all([
      getAllByTeacher<StoredBatch>(STORES.BATCHES, teacherId),
      getAllByTeacher<StoredStudent>(STORES.STUDENTS, teacherId),
      getAllByTeacher<StoredEnrollment>(STORES.ENROLLMENTS, teacherId),
      getAllByTeacher<AttendanceRecord>(STORES.ATTENDANCE, teacherId),
      getAllByTeacher<PaymentTransaction>(STORES.TRANSACTIONS, teacherId),
    ]);

  const sortedBatches = [...batches].sort((a, b) => a.name.localeCompare(b.name));
  const studentMap = new Map(students.map((s) => [s.id, s]));
  const batchMap = new Map(sortedBatches.map((b) => [b.id, b]));

  const enrollmentCountByBatch = new Map<string, number>();
  enrollments.forEach((enr) => {
    enrollmentCountByBatch.set(
      enr.batch_id,
      (enrollmentCountByBatch.get(enr.batch_id) || 0) + 1
    );
  });

  const allBatchesList = sortedBatches.map((b) => ({
    id: b.id,
    name: b.name,
    studentCount: enrollmentCountByBatch.get(b.id) || 0,
  }));

  const todayBatchCandidates = sortedBatches.filter((b) => {
    if (!b.days || !Array.isArray(b.days)) return false;
    return b.days.some((d) =>
      d.toLowerCase().startsWith(todayWeekday.toLowerCase())
    );
  });

  const candidateBatchIds = new Set(todayBatchCandidates.map((b) => b.id));
  const attendanceMap = new Map<
    string,
    { present: number; absent: number; late: number; holiday: number }
  >();

  attendanceRecords
    .filter((rec) => candidateBatchIds.has(rec.batch_id) && rec.date === todayStr)
    .forEach((rec) => {
      const stats = attendanceMap.get(rec.batch_id) || {
        present: 0,
        absent: 0,
        late: 0,
        holiday: 0,
      };
      if (rec.status === "present") stats.present++;
      else if (rec.status === "absent") stats.absent++;
      else if (rec.status === "late") stats.late++;
      else if (rec.status === "holiday") stats.holiday++;
      attendanceMap.set(rec.batch_id, stats);
    });

  const todayBatches: TodayBatchSchedule[] = todayBatchCandidates.map((b) => {
    const studentCount = enrollmentCountByBatch.get(b.id) || 0;
    const stats = attendanceMap.get(b.id);
    const isRecordedToday = Boolean(
      stats && stats.present + stats.absent + stats.late + stats.holiday > 0
    );

    return {
      id: b.id,
      name: b.name,
      subject: b.subject,
      startTime: b.start_time,
      endTime: b.end_time,
      studentCount,
      isRecordedToday,
      attendanceStats: stats,
    };
  });

  const todayPayments = allTransactions.filter((t) => t.payment_date === todayStr);
  const todayCollections: TodayCollectionSummary = {
    totalToday: 0,
    cashToday: 0,
    upiToday: 0,
    transactionsCount: todayPayments.length,
  };

  todayPayments.forEach((p) => {
    const amt = Number(p.amount) || 0;
    todayCollections.totalToday += amt;
    if (p.payment_method === "cash") todayCollections.cashToday += amt;
    else if (p.payment_method === "upi") todayCollections.upiToday += amt;
  });

  const feeRes = await getMonthlyFees(currentMonth);
  const feeEntries = feeRes.entries || [];
  const feeSummary = feeRes.summary;

  const clearanceRate =
    feeSummary.totalBilled > 0
      ? Math.round((feeSummary.totalCollected / feeSummary.totalBilled) * 100)
      : 0;

  const overdueStudents: OverdueStudentItem[] = feeEntries
    .filter((e) => e.balance_remaining > 0)
    .sort((a, b) => b.balance_remaining - a.balance_remaining)
    .map((e) => ({
      studentId: e.student_id,
      studentName: e.student_name,
      grade: e.grade,
      parentName: e.parent_name,
      parentPhone: e.parent_phone,
      enrolledBatchNames: e.enrolled_batches.map((b) => b.batch_name),
      month: e.month,
      balanceRemaining: e.balance_remaining,
      amountDue: e.amount_due,
      feeRecordId: e.fee_record_id,
    }));

  // Detect students with 2 or more consecutive absences over last 30 days
  const consecutiveAbsences: AttendanceRiskStudent[] = [];
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split("T")[0];

  const recentAttendance = attendanceRecords
    .filter((r) => r.date >= thirtyDaysAgoStr)
    .sort((a, b) => b.date.localeCompare(a.date));

  const studentHistory = new Map<string, AttendanceRecord[]>();
  recentAttendance.forEach((rec) => {
    const student = studentMap.get(rec.student_id);
    if (!student || student.is_archived) return;
    const list = studentHistory.get(rec.student_id) || [];
    list.push(rec);
    studentHistory.set(rec.student_id, list);
  });

  studentHistory.forEach((records, studentId) => {
    const recentSubset = records.slice(0, 3);
    if (recentSubset.length >= 2) {
      let consecutiveCount = 0;
      for (const r of recentSubset) {
        if (r.status === "absent") consecutiveCount++;
        else break;
      }

      if (consecutiveCount >= 2) {
        const first = recentSubset[0];
        const student = studentMap.get(studentId);
        if (!student) return;
        const batchName = batchMap.get(first.batch_id)?.name || "Batch";
        consecutiveAbsences.push({
          studentId,
          studentName: student.full_name,
          grade: student.grade,
          parentName: student.parent_name,
          parentPhone: student.parent_phone,
          batchName,
          consecutiveAbsences: consecutiveCount,
          lastAbsentDate: first.date,
        });
      }
    }
  });

  const unrecordedTodayBatches = todayBatches.filter((b) => !b.isRecordedToday);

  const todayDay = new Date().getDate();
  const isPastDueGracePeriod = todayDay > 10;
  let overdueSummary: OverdueSummaryAlert | null = null;

  if (isPastDueGracePeriod && overdueStudents.length > 0) {
    const dueDate = new Date();
    dueDate.setDate(5);
    const daysOverdue = Math.max(
      1,
      Math.floor((new Date().getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24))
    );
    const totalPendingAmount = overdueStudents.reduce(
      (sum, s) => sum + s.balanceRemaining,
      0
    );

    overdueSummary = {
      overdueCount: overdueStudents.length,
      totalPendingAmount,
      month: currentMonth,
      daysOverdue,
    };
  }

  const sixtyDaysAgo = new Date();
  sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
  const sixtyDaysAgoStr = sixtyDaysAgo.toISOString().split("T")[0];

  const attendanceHistory = attendanceRecords
    .filter((r) => r.date >= sixtyDaysAgoStr)
    .sort((a, b) => a.date.localeCompare(b.date));

  const dayBatchMap = new Map<
    string,
    {
      date: string;
      batchId: string;
      batchName: string;
      present: number;
      absent: number;
      late: number;
      holiday: number;
    }
  >();

  let totalAllPresent = 0;
  let totalAllStudents = 0;

  attendanceHistory.forEach((rec) => {
    const key = `${rec.date}__${rec.batch_id}`;
    const entry = dayBatchMap.get(key) || {
      date: rec.date,
      batchId: rec.batch_id,
      batchName: batchMap.get(rec.batch_id)?.name || "Batch",
      present: 0,
      absent: 0,
      late: 0,
      holiday: 0,
    };

    if (rec.status === "present") entry.present++;
    else if (rec.status === "absent") entry.absent++;
    else if (rec.status === "late") entry.late++;
    else if (rec.status === "holiday") entry.holiday++;

    dayBatchMap.set(key, entry);
  });

  const attendancePoints: AttendanceDayPoint[] = Array.from(
    dayBatchMap.values()
  ).map((e) => {
    const activeTotal = e.present + e.absent + e.late;
    const rate =
      activeTotal > 0
        ? Math.round(((e.present + e.late) / activeTotal) * 100)
        : e.holiday > 0
        ? 100
        : 0;

    totalAllPresent += e.present + e.late;
    totalAllStudents += activeTotal;

    return {
      date: e.date,
      batchId: e.batchId,
      batchName: e.batchName,
      present: e.present,
      absent: e.absent,
      late: e.late,
      holiday: e.holiday,
      total: activeTotal,
      rate,
    };
  });

  const overallRate =
    totalAllStudents > 0
      ? Math.round((totalAllPresent / totalAllStudents) * 100)
      : 100;

  const attendanceAnalytics: AttendanceAnalyticsData = {
    points: attendancePoints,
    overallRate,
    totalSessions: attendancePoints.length,
  };

  const batchSummaries = sortedBatches.map((b) => {
    const studentCount = enrollmentCountByBatch.get(b.id) || 0;
    const monthlyFee = Number(b.default_monthly_fee || 0);
    return {
      id: b.id,
      name: b.name,
      subject: b.subject,
      studentCount,
      monthlyPotential: studentCount * monthlyFee,
    };
  });

  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return {
    data: {
      todayFormatted,
      todayBatches,
      allBatchesList,
      actionQueue: {
        consecutiveAbsences,
        unrecordedTodayBatches,
        overdueSummary,
      },
      todayCollections,
      financials: {
        month: currentMonth,
        totalBilled: feeSummary.totalBilled,
        totalCollected: feeSummary.totalCollected,
        totalPending: feeSummary.totalPending,
        clearanceRate,
        totalStudents: feeSummary.totalStudents,
        paidStudentsCount: feeSummary.paidCount,
        pendingStudentsCount:
          feeSummary.pendingCount + feeSummary.partiallyPaidCount,
      },
      overdueStudents,
      attendanceAnalytics,
      batchSummaries,
    },
  };
}

export async function markBatchAllPresentToday(batchId: string): Promise<{
  success?: boolean;
  error?: string;
}> {
  const teacherId = await requireSessionTeacherId();
  if (!teacherId) return { error: "Authentication required." };

  const [enrollments, students] = await Promise.all([
    getAllByTeacher<StoredEnrollment>(STORES.ENROLLMENTS, teacherId),
    getAllByTeacher<StoredStudent>(STORES.STUDENTS, teacherId),
  ]);

  const studentMap = new Map(students.map((s) => [s.id, s]));
  const activeStudentIds = enrollments
    .filter((e) => e.batch_id === batchId)
    .map((e) => studentMap.get(e.student_id))
    .filter((s): s is StoredStudent => Boolean(s && !s.is_archived))
    .map((s) => s.id);

  if (activeStudentIds.length === 0) {
    return { error: "No active students enrolled in this batch." };
  }

  const todayStr = getTodayString();
  const nowIso = new Date().toISOString();
  const rows: AttendanceRecord[] = activeStudentIds.map((studentId) => ({
    id: `${teacherId}__${batchId}__${studentId}__${todayStr}`,
    teacher_id: teacherId,
    batch_id: batchId,
    student_id: studentId,
    date: todayStr,
    status: "present",
    note: null,
    created_at: nowIso,
    updated_at: nowIso,
  }));

  await putMany(STORES.ATTENDANCE, rows);
  notifyDataChange();
  return { success: true };
}
