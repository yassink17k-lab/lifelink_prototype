import { useMemo, useState, type ReactNode } from 'react';
import {
  SessionContext,
  loadSession,
  saveSession,
  type SessionValue,
  type UserRole,
} from '../lib/session';
import type { Patient, StaffMember } from '../lib/types';

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserRole>(() => loadSession());

  const value = useMemo<SessionValue>(
    () => ({
      user,
      signInPatient: (patient: Patient) => {
        const next: UserRole = { role: 'patient', session: { patient } };
        saveSession(next);
        setUser(next);
      },
      signInStaff: (staff: StaffMember) => {
        const next: UserRole = { role: 'staff', session: { staff } };
        saveSession(next);
        setUser(next);
      },
      signOut: () => {
        saveSession({ role: 'visitor' });
        setUser({ role: 'visitor' });
      },
    }),
    [user]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
