# Shared Local Data & Session Package (`@repo/local-db`)

Internal workspace package providing the browser-side **IndexedDB** data layer and **localStorage** session provider shared across `apps/main-app` and `apps/scribadoo`.

## Exports

Defined in [src/index.ts](./src/index.ts):

- **Local Session (`localStorage`):** `UserProvider`, `useUser`, `getLocalSession`, `createLocalSession`, `clearLocalSession`, `SESSION_KEY`, `FIXED_USER_ID`
- **Reactive Data Sync:** `useDataVersion`, `subscribeDataChanges`, `notifyDataChange`, `ensureSeededForTeacher`
- **IndexedDB Stores (`scribadoo_local_db`):** `profiles`, `batches`, `students`, `enrollments`, `attendance_records`, `fee_records`, `payment_transactions`, `meta`
- **Repository Queries & Mutations:** `getTeacherBatches`, `getTeacherStudents`, `getStudentById`, `createBatch`, `updateBatch`, `deleteBatch`, `createStudent`, `updateStudent`, `toggleArchiveStudent`, `deleteStudent`, `getBatchAttendance`, `saveBatchAttendance`, `getStudentAttendanceHistory`, `getMonthlyFees`, `recordPayment`, `recordBulkPayments`, `getStudentFeeHistory`, `getExecutiveDashboardData`, `markBatchAllPresentToday`
