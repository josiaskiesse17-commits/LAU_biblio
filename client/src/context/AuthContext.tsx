import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Staff } from '../lib/api';
import * as authApi from '../lib/api';

interface AuthContextType {
  staff: Staff | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setupRequired: boolean | null;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  lock: () => Promise<void>;
  setup: (username: string, password: string, fullName: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [staff, setStaff] = useState<Staff | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [setupRequired, setSetupRequired] = useState<boolean | null>(null);

  useEffect(() => {
    checkAuthState();
  }, []);

  async function checkAuthState() {
    // Check whether first-run setup has been completed (public, no auth needed)
    try {
      const status = await authApi.authSetupStatus();
      setSetupRequired(status.setupRequired);
    } catch {
      setSetupRequired(null);
    }

    // Check whether a session is currently authenticated
    try {
      const res = await authApi.authMe();
      setStaff(res.staff);
      setSetupRequired(false); // If a session exists, setup must be complete
    } catch {
      setStaff(null);
    }

    setIsLoading(false);
  }

  async function signIn(username: string, password: string) {
    const res = await authApi.authSignIn(username, password);
    setStaff(res.staff);
    setSetupRequired(false);
  }

  async function signOut() {
    await authApi.authSignOut();
    setStaff(null);
    setSetupRequired(null);
  }

  async function lock() {
    await authApi.authLock();
    setStaff(null);
    setSetupRequired(null);
  }

  async function setup(username: string, password: string, fullName: string) {
    const res = await authApi.authSetup(username, password, fullName);
    setStaff(res.staff);
    setSetupRequired(false);
  }

  const value = {
    staff,
    isLoading,
    isAuthenticated: !!staff,
    setupRequired,
    signIn,
    signOut,
    lock,
    setup,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

export function useRole() {
  const { staff } = useAuth();
  return staff?.role ?? null;
}
