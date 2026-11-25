import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import * as authApi from '../api/auth';
import {
  clearSession,
  currentApp,
  onSessionEnded,
  restoreSession,
  startSession,
} from '../api/client';
import { ApiError, errorMessage } from '../api/errors';
import type { Account, Agreement, AuthResult } from '../api/types';
import { appForRole, type Role, roleForApp } from '../config/roles';

export type Session = {
  role: Role;
  account: Account;
  // New versions of legal documents to accept before using the app.
  pendingAgreements: Agreement[];
};

export type AuthState =
  // Checking tokens saved by an earlier launch.
  | { status: 'restoring' }
  // Saved tokens exist but the server could not be reached to check them.
  | { status: 'unreachable'; error: string }
  // `notice` explains a sign-out the user did not ask for.
  | { status: 'signedOut'; notice?: string }
  | { status: 'signedIn'; session: Session };

type AuthContextValue = {
  state: AuthState;
  session: Session | null;
  signIn: (role: Role, result: AuthResult) => Promise<void>;
  signOut: (options?: { everywhere?: boolean }) => void;
  // After a profile update returns the changed account.
  setAccount: (account: Account) => void;
  acceptAgreements: (agreementIds: number[]) => Promise<void>;
  retry: () => void;
};

const SESSION_ENDED = 'You were signed out. Please log in again.';
const ACCOUNT_DISABLED =
  'This account is suspended. Please contact Blisscars247 support.';

const AuthContext = createContext<AuthContextValue | null>(null);

const signedOut =
  (notice: string) =>
  (prev: AuthState): AuthState =>
    prev.status === 'signedOut' ? prev : { status: 'signedOut', notice };

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'restoring' });

  // A refresh that failed for good, or a disabled account, ends the session.
  useEffect(() => {
    onSessionEnded(end =>
      setState(
        signedOut(
          end.reason === 'disabled'
            ? end.message ?? ACCOUNT_DISABLED
            : SESSION_ENDED,
        ),
      ),
    );
    return () => onSessionEnded(() => undefined);
  }, []);

  const restore = useCallback(async () => {
    setState({ status: 'restoring' });
    const app = await restoreSession();
    if (!app) {
      setState({ status: 'signedOut' });
      return;
    }
    try {
      const me = await authApi.getMe(app);
      setState({
        status: 'signedIn',
        session: {
          role: roleForApp(app),
          account: me.account,
          pendingAgreements: me.pending_agreements,
        },
      });
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.status === 401 || error.status === 403)
      ) {
        await clearSession();
        setState(signedOut(SESSION_ENDED));
      } else {
        setState({ status: 'unreachable', error: errorMessage(error) });
      }
    }
  }, []);

  useEffect(() => {
    restore();
  }, [restore]);

  const signIn = useCallback(async (role: Role, result: AuthResult) => {
    await startSession(appForRole(role), result.tokens);
    setState({
      status: 'signedIn',
      session: {
        role,
        account: result.account,
        pendingAgreements: result.pending_agreements,
      },
    });
  }, []);

  // The app moves on straight away; the server is told in the background.
  const signOut = useCallback(({ everywhere = false } = {}) => {
    setState({ status: 'signedOut' });
    authApi.logout(everywhere);
  }, []);

  const setAccount = useCallback(
    (account: Account) =>
      setState(prev =>
        prev.status === 'signedIn'
          ? { ...prev, session: { ...prev.session, account } }
          : prev,
      ),
    [],
  );

  const acceptAgreements = useCallback(async (agreementIds: number[]) => {
    const app = currentApp();
    if (!app) {
      return;
    }
    const pending = await authApi.acceptAgreements(app, agreementIds);
    setState(prev =>
      prev.status === 'signedIn'
        ? {
            ...prev,
            session: { ...prev.session, pendingAgreements: pending },
          }
        : prev,
    );
  }, []);

  const value = useMemo(
    () => ({
      state,
      session: state.status === 'signedIn' ? state.session : null,
      signIn,
      signOut,
      setAccount,
      acceptAgreements,
      retry: restore,
    }),
    [state, signIn, signOut, setAccount, acceptAgreements, restore],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return value;
}
