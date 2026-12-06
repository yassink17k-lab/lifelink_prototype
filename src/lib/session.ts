import { createContext, useContext } from 'react';
import type { Patient, StaffMember } from './types';

export interface PatientSession {
  patient: Patient;
}

export interface StaffSession {
  staff: StaffMember;
}

export type UserRole =
  | { role: 'visitor' }
  | { role: 'patient'; session: PatientSession }
  | { role: 'staff'; session: StaffSession };

export interface SessionValue {
  user: UserRole;
  signInPatient: (patient: Patient) => void;
  signInStaff: (staff: StaffMember) => void;
  signOut: () => void;
}

export const SessionContext = createContext<SessionValue | null>(null);

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}

const STORAGE_KEY = 'lifelink_session';

export function loadSession(): UserRole {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { role: 'visitor' };
    const parsed = JSON.parse(raw) as UserRole;
    if (parsed.role === 'patient' || parsed.role === 'staff') return parsed;
    return { role: 'visitor' };
  } catch {
    return { role: 'visitor' };
  }
}

export function saveSession(user: UserRole) {
  if (user.role === 'visitor') {
    localStorage.removeItem(STORAGE_KEY);
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  }
}
