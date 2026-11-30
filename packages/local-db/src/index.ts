export {
  UserProvider,
  useUser,
  getLocalSession,
  createLocalSession,
  clearLocalSession,
  SESSION_KEY,
  FIXED_USER_ID,
} from "./user-context";
export type { LocalSession, LocalUser, UserProfile } from "./user-context";

export {
  subscribeDataChanges,
  notifyDataChange,
  ensureSeededForTeacher,
} from "./idb";
export { useDataVersion } from "./hooks";

export {
  getTeacherBatches,
  getTeacherStudents,
  getStudentById,
  createBatch,
  updateBatch,
  deleteBatch,
  createStudent,
  updateStudent,
  toggleArchiveStudent,
  deleteStudent,
  getBatchAttendance,
  saveBatchAttendance,
  getStudentAttendanceHistory,
  getMonthlyFees,
  recordPayment,
  recordBulkPayments,
  getStudentFeeHistory,
  getExecutiveDashboardData,
  markBatchAllPresentToday,
} from "./repository";

export type * from "./types";
