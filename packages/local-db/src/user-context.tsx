"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
}

export interface LocalUser {
  id: string;
  email: string;
}

export interface LocalSession {
  user: LocalUser;
  profile: UserProfile;
}

interface UserContextType {
  user: LocalUser | null;
  profile: UserProfile | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

export const SESSION_KEY = "scribadoo_session";
export const FIXED_USER_ID = "scribadoo-local-user";
const SESSION_EVENT = "scribadoo-session-change";

const UserContext = createContext<UserContextType | null>(null);

export function getLocalSession(): LocalSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalSession;
    if (!parsed?.user?.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function createLocalSession(
  email = "teacher@scribadoo.local",
  fullName?: string
): LocalSession {
  const cleanEmail = email.trim() || "teacher@scribadoo.local";
  const derivedName =
    fullName?.trim() ||
    cleanEmail.split("@")[0]?.replace(/[._-]+/g, " ") ||
    "Teacher";
  const displayName =
    derivedName.charAt(0).toUpperCase() + derivedName.slice(1);

  const session: LocalSession = {
    user: { id: FIXED_USER_ID, email: cleanEmail },
    profile: { id: FIXED_USER_ID, fullName: displayName, email: cleanEmail },
  };

  if (typeof window !== "undefined") {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    window.dispatchEvent(new Event(SESSION_EVENT));
  }

  return session;
}

export function clearLocalSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<LocalSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const readSession = useCallback(() => {
    setSession(getLocalSession());
    setIsLoading(false);
  }, []);

  useEffect(() => {
    readSession();

    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === SESSION_KEY) {
        readSession();
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener(SESSION_EVENT, readSession);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(SESSION_EVENT, readSession);
    };
  }, [readSession]);

  const refreshProfile = useCallback(async () => {
    readSession();
  }, [readSession]);

  const signOut = useCallback(async () => {
    clearLocalSession();
    setSession(null);
    window.location.assign("/login");
  }, []);

  return (
    <UserContext.Provider
      value={{
        user: session?.user ?? null,
        profile: session?.profile ?? null,
        isLoading,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
