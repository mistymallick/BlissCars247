import { useCallback, useEffect, useState } from 'react';
import { getAgreements } from '../api/auth';
import { errorMessage } from '../api/errors';
import type { Agreement, AppId } from '../api/types';

type State =
  | { status: 'loading' }
  | { status: 'failed'; error: string }
  | { status: 'ready'; agreements: Agreement[] };

// The current legal documents for an app, which sign-up must accept in full.
export function useAgreements(app: AppId) {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    getAgreements(app).then(
      agreements => active && setState({ status: 'ready', agreements }),
      error =>
        active && setState({ status: 'failed', error: errorMessage(error) }),
    );
    return () => {
      active = false;
    };
  }, [app, attempt]);

  const reload = useCallback(() => setAttempt(n => n + 1), []);
  return { ...state, reload };
}

// "Terms of Service, Privacy Policy and Safety Guidelines".
export function joinTitles(agreements: Agreement[]): string {
  const titles = agreements.map(agreement => agreement.title);
  return titles.length < 2
    ? titles.join('')
    : `${titles.slice(0, -1).join(', ')} and ${titles[titles.length - 1]}`;
}
