import type {
  AttendanceRecord,
  FeeRecord,
  PaymentTransaction,
  StoredBatch,
  StoredEnrollment,
  StoredMeta,
  StoredProfile,
  StoredStudent,
} from "./types";
import { FIXED_USER_ID, getLocalSession } from "./user-context";

const DB_NAME = "scribadoo_local_db";
const DB_VERSION = 1;
const DATA_EVENT = "scribadoo-db-change";
const CHANNEL_NAME = "scribadoo_db_sync";

export const STORES = {
  PROFILES: "profiles",
  BATCHES: "batches",
  STUDENTS: "students",
  ENROLLMENTS: "enrollments",
  ATTENDANCE: "attendance_records",
  FEES: "fee_records",
  TRANSACTIONS: "payment_transactions",
  META: "meta",
} as const;

export type StoreName = (typeof STORES)[keyof typeof STORES];

let dbPromise: Promise<IDBDatabase> | null = null;
const seededTeachers = new Set<string>();

export function openDatabase(): Promise<IDBDatabase> {
  if (typeof window === "undefined" || typeof indexedDB === "undefined") {
    return Promise.reject(
      new Error("IndexedDB is only available in the browser.")
    );
  }

  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORES.PROFILES)) {
        db.createObjectStore(STORES.PROFILES, { keyPath: "id" });
      }

      if (!db.objectStoreNames.contains(STORES.BATCHES)) {
        const store = db.createObjectStore(STORES.BATCHES, { keyPath: "id" });
        store.createIndex("teacher_id", "teacher_id", { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.STUDENTS)) {
        const store = db.createObjectStore(STORES.STUDENTS, { keyPath: "id" });
        store.createIndex("teacher_id", "teacher_id", { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.ENROLLMENTS)) {
        const store = db.createObjectStore(STORES.ENROLLMENTS, {
          keyPath: "id",
        });
        store.createIndex("teacher_id", "teacher_id", { unique: false });
        store.createIndex("batch_id", "batch_id", { unique: false });
        store.createIndex("student_id", "student_id", { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.ATTENDANCE)) {
        const store = db.createObjectStore(STORES.ATTENDANCE, {
          keyPath: "id",
        });
        store.createIndex("teacher_id", "teacher_id", { unique: false });
        store.createIndex("batch_id", "batch_id", { unique: false });
        store.createIndex("student_id", "student_id", { unique: false });
        store.createIndex("date", "date", { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.FEES)) {
        const store = db.createObjectStore(STORES.FEES, { keyPath: "id" });
        store.createIndex("teacher_id", "teacher_id", { unique: false });
        store.createIndex("student_id", "student_id", { unique: false });
        store.createIndex("month", "month", { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.TRANSACTIONS)) {
        const store = db.createObjectStore(STORES.TRANSACTIONS, {
          keyPath: "id",
        });
        store.createIndex("teacher_id", "teacher_id", { unique: false });
        store.createIndex("fee_record_id", "fee_record_id", { unique: false });
        store.createIndex("student_id", "student_id", { unique: false });
        store.createIndex("payment_date", "payment_date", { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.META)) {
        db.createObjectStore(STORES.META, { keyPath: "key" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error("Failed to open IndexedDB."));
    };
  });

  return dbPromise;
}

export function notifyDataChange() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(DATA_EVENT));
  if (typeof BroadcastChannel !== "undefined") {
    try {
      const channel = new BroadcastChannel(CHANNEL_NAME);
      channel.postMessage({ type: "change" });
      channel.close();
    } catch {
      // BroadcastChannel may be unavailable in restricted contexts
    }
  }
}

export function subscribeDataChanges(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  window.addEventListener(DATA_EVENT, listener);

  let channel: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== "undefined") {
    try {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = () => listener();
    } catch {
      channel = null;
    }
  }

  return () => {
    window.removeEventListener(DATA_EVENT, listener);
    if (channel) channel.close();
  };
}

export function txToPromise(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("IndexedDB transaction failed."));
    tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted."));
  });
}

export function reqToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB request failed."));
  });
}

export async function getAllByTeacher<T>(
  storeName: StoreName,
  teacherId: string
): Promise<T[]> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, "readonly");
  const store = tx.objectStore(storeName);
  const index = store.index("teacher_id");
  return reqToPromise(index.getAll(teacherId) as IDBRequest<T[]>);
}

export async function getById<T>(
  storeName: StoreName,
  id: string
): Promise<T | undefined> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, "readonly");
  return reqToPromise(tx.objectStore(storeName).get(id) as IDBRequest<T | undefined>);
}

export async function putRecord<T>(storeName: StoreName, value: T): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, "readwrite");
  tx.objectStore(storeName).put(value);
  await txToPromise(tx);
}

export async function putMany<T>(storeName: StoreName, values: T[]): Promise<void> {
  if (values.length === 0) return;
  const db = await openDatabase();
  const tx = db.transaction(storeName, "readwrite");
  const store = tx.objectStore(storeName);
  for (const val of values) {
    store.put(val);
  }
  await txToPromise(tx);
}

export async function deleteMany(storeName: StoreName, keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  const db = await openDatabase();
  const tx = db.transaction(storeName, "readwrite");
  const store = tx.objectStore(storeName);
  for (const key of keys) {
    store.delete(key);
  }
  await txToPromise(tx);
}

function formatDateDaysAgo(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getCurrentMonthStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export async function ensureSeededForTeacher(teacherId: string): Promise<void> {
  const session = getLocalSession();
  const activeProfile: StoredProfile = {
    id: teacherId,
    fullName: session?.profile.fullName || "Teacher",
    email: session?.profile.email || "teacher@scribadoo.local",
    updated_at: new Date().toISOString(),
  };

  if (seededTeachers.has(teacherId)) {
    // Keep profile up to date in IndexedDB
    await putRecord(STORES.PROFILES, activeProfile);
    return;
  }

  const seedMetaKey = `seeded:${teacherId}`;
  const existingMeta = await getById<StoredMeta>(STORES.META, seedMetaKey);
  await putRecord(STORES.PROFILES, activeProfile);

  if (existingMeta?.value) {
    seededTeachers.add(teacherId);
    return;
  }

  const existingBatches = await getAllByTeacher<StoredBatch>(STORES.BATCHES, teacherId);
  const existingStudents = await getAllByTeacher<StoredStudent>(STORES.STUDENTS, teacherId);

  if (existingBatches.length > 0 || existingStudents.length > 0) {
    await putRecord<StoredMeta>(STORES.META, { key: seedMetaKey, value: true });
    seededTeachers.add(teacherId);
    return;
  }

  // Only seed initial sample workspace data for the default local teacher
  if (teacherId !== FIXED_USER_ID) {
    await putRecord<StoredMeta>(STORES.META, { key: seedMetaKey, value: true });
    seededTeachers.add(teacherId);
    return;
  }

  const nowIso = new Date().toISOString();
  const todayWeekday = WEEKDAYS[new Date().getDay()];
  const currentMonth = getCurrentMonthStr();
  const todayStr = formatDateDaysAgo(0);
  const oneDayAgo = formatDateDaysAgo(1);
  const twoDaysAgo = formatDateDaysAgo(2);
  const threeDaysAgo = formatDateDaysAgo(3);

  const batch1Id = "seed-batch-maths-10";
  const batch2Id = "seed-batch-physics-12";

  const morningDays = Array.from(new Set([todayWeekday, "Mon", "Wed", "Fri"]));
  const eveningDays = Array.from(new Set(["Tue", "Thu", "Sat", todayWeekday])).slice(0, 4);

  const batches: StoredBatch[] = [
    {
      id: batch1Id,
      teacher_id: teacherId,
      name: "Class 10 Maths — Morning",
      subject: "Mathematics",
      days: morningDays,
      start_time: "07:30",
      end_time: "08:45",
      default_monthly_fee: 1500,
      created_at: nowIso,
    },
    {
      id: batch2Id,
      teacher_id: teacherId,
      name: "Class 12 Physics — Evening",
      subject: "Physics",
      days: eveningDays,
      start_time: "17:30",
      end_time: "19:00",
      default_monthly_fee: 2000,
      created_at: nowIso,
    },
  ];

  const students: StoredStudent[] = [
    {
      id: "seed-student-aarav",
      teacher_id: teacherId,
      full_name: "Aarav Sharma",
      grade: "Class 10",
      parent_name: "Rajesh Sharma",
      parent_phone: "9876543210",
      joined_date: formatDateDaysAgo(60),
      notes: "Strong in algebra, preparing for board mock tests.",
      is_archived: false,
      created_at: nowIso,
    },
    {
      id: "seed-student-ananya",
      teacher_id: teacherId,
      full_name: "Ananya Verma",
      grade: "Class 10",
      parent_name: "Meera Verma",
      parent_phone: "9820011223",
      joined_date: formatDateDaysAgo(45),
      notes: "Sibling discount applied.",
      is_archived: false,
      created_at: nowIso,
    },
    {
      id: "seed-student-rohan",
      teacher_id: teacherId,
      full_name: "Rohan Patel",
      grade: "Class 12",
      parent_name: "Suresh Patel",
      parent_phone: "9811122334",
      joined_date: formatDateDaysAgo(30),
      notes: null,
      is_archived: false,
      created_at: nowIso,
    },
    {
      id: "seed-student-kavya",
      teacher_id: teacherId,
      full_name: "Kavya Nair",
      grade: "Class 12",
      parent_name: "Deepa Nair",
      parent_phone: "9898765432",
      joined_date: formatDateDaysAgo(20),
      notes: null,
      is_archived: false,
      created_at: nowIso,
    },
  ];

  const enrollments: StoredEnrollment[] = [
    {
      id: "seed-enr-1",
      teacher_id: teacherId,
      batch_id: batch1Id,
      student_id: "seed-student-aarav",
      custom_fee: null,
    },
    {
      id: "seed-enr-2",
      teacher_id: teacherId,
      batch_id: batch1Id,
      student_id: "seed-student-ananya",
      custom_fee: 1200,
    },
    {
      id: "seed-enr-3",
      teacher_id: teacherId,
      batch_id: batch2Id,
      student_id: "seed-student-rohan",
      custom_fee: null,
    },
    {
      id: "seed-enr-4",
      teacher_id: teacherId,
      batch_id: batch2Id,
      student_id: "seed-student-kavya",
      custom_fee: null,
    },
  ];

  const attendance: AttendanceRecord[] = [
    {
      id: `${teacherId}__${batch1Id}__seed-student-aarav__${threeDaysAgo}`,
      teacher_id: teacherId,
      batch_id: batch1Id,
      student_id: "seed-student-aarav",
      date: threeDaysAgo,
      status: "present",
      note: null,
      created_at: nowIso,
    },
    {
      id: `${teacherId}__${batch1Id}__seed-student-ananya__${threeDaysAgo}`,
      teacher_id: teacherId,
      batch_id: batch1Id,
      student_id: "seed-student-ananya",
      date: threeDaysAgo,
      status: "present",
      note: null,
      created_at: nowIso,
    },
    {
      id: `${teacherId}__${batch1Id}__seed-student-aarav__${twoDaysAgo}`,
      teacher_id: teacherId,
      batch_id: batch1Id,
      student_id: "seed-student-aarav",
      date: twoDaysAgo,
      status: "present",
      note: null,
      created_at: nowIso,
    },
    {
      id: `${teacherId}__${batch1Id}__seed-student-ananya__${twoDaysAgo}`,
      teacher_id: teacherId,
      batch_id: batch1Id,
      student_id: "seed-student-ananya",
      date: twoDaysAgo,
      status: "absent",
      note: "Family travel",
      created_at: nowIso,
    },
    {
      id: `${teacherId}__${batch1Id}__seed-student-aarav__${oneDayAgo}`,
      teacher_id: teacherId,
      batch_id: batch1Id,
      student_id: "seed-student-aarav",
      date: oneDayAgo,
      status: "present",
      note: null,
      created_at: nowIso,
    },
    {
      id: `${teacherId}__${batch1Id}__seed-student-ananya__${oneDayAgo}`,
      teacher_id: teacherId,
      batch_id: batch1Id,
      student_id: "seed-student-ananya",
      date: oneDayAgo,
      status: "absent",
      note: null,
      created_at: nowIso,
    },
  ];

  const monthCode = currentMonth.replace("-", "");
  const feeRecords: FeeRecord[] = [
    {
      id: "seed-fee-aarav",
      teacher_id: teacherId,
      student_id: "seed-student-aarav",
      month: currentMonth,
      amount_due: 1500,
      amount_paid: 1500,
      discount: 0,
      status: "paid",
      due_date: `${currentMonth}-05`,
      created_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: "seed-fee-ananya",
      teacher_id: teacherId,
      student_id: "seed-student-ananya",
      month: currentMonth,
      amount_due: 1200,
      amount_paid: 600,
      discount: 0,
      status: "partially_paid",
      due_date: `${currentMonth}-05`,
      created_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: "seed-fee-rohan",
      teacher_id: teacherId,
      student_id: "seed-student-rohan",
      month: currentMonth,
      amount_due: 2000,
      amount_paid: 0,
      discount: 0,
      status: "pending",
      due_date: `${currentMonth}-05`,
      created_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: "seed-fee-kavya",
      teacher_id: teacherId,
      student_id: "seed-student-kavya",
      month: currentMonth,
      amount_due: 2000,
      amount_paid: 2000,
      discount: 0,
      status: "paid",
      due_date: `${currentMonth}-05`,
      created_at: nowIso,
      updated_at: nowIso,
    },
  ];

  const transactions: PaymentTransaction[] = [
    {
      id: "seed-tx-1",
      fee_record_id: "seed-fee-aarav",
      teacher_id: teacherId,
      student_id: "seed-student-aarav",
      amount: 1500,
      payment_method: "upi",
      payment_date: todayStr,
      receipt_number: `REC-${monthCode}-1042`,
      notes: "Paid via UPI",
      created_at: nowIso,
    },
    {
      id: "seed-tx-2",
      fee_record_id: "seed-fee-ananya",
      teacher_id: teacherId,
      student_id: "seed-student-ananya",
      amount: 600,
      payment_method: "cash",
      payment_date: oneDayAgo,
      receipt_number: `REC-${monthCode}-1038`,
      notes: "Partial payment",
      created_at: nowIso,
    },
    {
      id: "seed-tx-3",
      fee_record_id: "seed-fee-kavya",
      teacher_id: teacherId,
      student_id: "seed-student-kavya",
      amount: 2000,
      payment_method: "upi",
      payment_date: twoDaysAgo,
      receipt_number: `REC-${monthCode}-1024`,
      notes: null,
      created_at: nowIso,
    },
  ];

  await putMany(STORES.BATCHES, batches);
  await putMany(STORES.STUDENTS, students);
  await putMany(STORES.ENROLLMENTS, enrollments);
  await putMany(STORES.ATTENDANCE, attendance);
  await putMany(STORES.FEES, feeRecords);
  await putMany(STORES.TRANSACTIONS, transactions);
  await putRecord<StoredMeta>(STORES.META, { key: seedMetaKey, value: true });
  seededTeachers.add(teacherId);
}
