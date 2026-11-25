import { useCallback, useState } from 'react';
import type { DriverProfileUpdate } from '../api/types';
import { profileErrors } from './profile';
import {
  type RegistrationDraft,
  useDriverRegistration,
} from './RegistrationContext';
import type { Errors } from './validation';

// Shared wiring for a registration step: edits go to the draft and clear that
// field's error; `check` validates the step and reports whether it passed;
// `checkAndSave` also saves the step to the driver profile API.
export function useStepForm(validate: (draft: RegistrationDraft) => Errors) {
  const registration = useDriverRegistration();
  const { draft, update, saveProfile } = registration;
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  // A save failure that belongs to no single field.
  const [formError, setFormError] = useState<string>();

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

  // Resolves true once the step is valid and saved.
  const checkAndSave = async (
    toUpdate: (draft: RegistrationDraft) => DriverProfileUpdate,
  ) => {
    if (!check()) {
      return false;
    }
    setSaving(true);
    setFormError(undefined);
    try {
      await saveProfile(toUpdate(draft));
      return true;
    } catch (failure) {
      const { fields, form } = profileErrors(failure);
      setErrors(fields);
      setFormError(form);
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    ...registration,
    errors,
    change,
    clear,
    check,
    checkAndSave,
    saving,
    formError,
  };
}
