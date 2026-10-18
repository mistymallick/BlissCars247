import { useCallback, useState } from 'react';
import {
  type RegistrationDraft,
  useDriverRegistration,
} from './RegistrationContext';
import type { Errors } from './validation';

// Shared wiring for a registration step: edits go to the draft and clear that
// field's error; `check` validates the step and reports whether it passed.
export function useStepForm(validate: (draft: RegistrationDraft) => Errors) {
  const registration = useDriverRegistration();
  const { draft, update } = registration;
  const [errors, setErrors] = useState<Errors>({});

  const clear = useCallback(
    (...keys: string[]) =>
      setErrors(prev => {
        const next = { ...prev };
        keys.forEach(key => delete next[key]);
        return next;
      }),
    [],
  );

  const change = (patch: Partial<RegistrationDraft>) => {
    update(patch);
    clear(...Object.keys(patch));
  };

  const check = () => {
    const next = validate(draft);
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  return { ...registration, errors, change, clear, check };
}
