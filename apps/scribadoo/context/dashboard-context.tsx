"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import {
  useUser,
  getTeacherBatches,
  getTeacherStudents,
  subscribeDataChanges,
  type BatchItem,
  type StudentItem,
} from "@repo/local-db";

interface DashboardContextType {
  batches: BatchItem[];
  students: StudentItem[];
  isLoading: boolean;
  isLoaded: boolean;
  refreshData: () => Promise<void>;
  updateBatchLocal: (batch: BatchItem) => void;
  removeBatchLocal: (batchId: string) => void;
  removeStudentLocal: (studentId: string) => void;
}

const DashboardContext = createContext<DashboardContextType | null>(null);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const refreshData = useCallback(async () => {
    if (!user) {
      setBatches([]);
      setStudents([]);
      setIsLoading(false);
      setIsLoaded(false);
      return;
    }

    setIsLoading(true);
    try {
      const [batchesData, studentsData] = await Promise.all([
        getTeacherBatches(),
        getTeacherStudents(),
      ]);
      setBatches(batchesData);
      setStudents(studentsData);
      setIsLoaded(true);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    if (!user) return;
    return subscribeDataChanges(() => {
      refreshData();
    });
  }, [user, refreshData]);

  const updateBatchLocal = useCallback((batch: BatchItem) => {
    setBatches((prev) => {
      const idx = prev.findIndex((b) => b.id === batch.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], ...batch };
        return next;
      }
      return [batch, ...prev];
    });
  }, []);

  const removeBatchLocal = useCallback((batchId: string) => {
    setBatches((prev) => prev.filter((b) => b.id !== batchId));
  }, []);

  const removeStudentLocal = useCallback((studentId: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
  }, []);

  return (
    <DashboardContext.Provider
      value={{
        batches,
        students,
        isLoading,
        isLoaded,
        refreshData,
        updateBatchLocal,
        removeBatchLocal,
        removeStudentLocal,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return context;
}
