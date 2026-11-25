import React, { useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { AgreementsConsent } from '../../components/AgreementsConsent';
import { AuthHeading } from '../../components/AuthHeading';
import { Button } from '../../components/Button';
import { FooterLink } from '../../components/FooterLink';
import { Notice } from '../../components/Notice';
import { Screen } from '../../components/Screen';
import { errorMessage } from '../../api/errors';

// A new version of a legal document was published since the user last
// accepted: they accept it before using the app again.
export function AgreementsUpdateScreen() {
  const { session, acceptAgreements, signOut } = useAuth();
  const pending = session?.pendingAgreements ?? [];
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const accept = async () => {
    if (!agreed) {
      setError('Please accept to continue.');
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      await acceptAgreements(pending.map(agreement => agreement.id));
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(false);
    }
  };

  return (
    <Screen
      footer={
        <>
          <Button title="Accept and continue" loading={busy} onPress={accept} />
          <FooterLink
            prompt="Not now?"
            action="Sign out"
            onPress={() => signOut()}
          />
        </>
      }
    >
      <AuthHeading
        title="We have updated our terms"
        subtitle="Please read the new versions and accept them to continue."
      />
      {error && agreed ? <Notice tone="error">{error}</Notice> : null}
      <AgreementsConsent
        agreements={pending}
        checked={agreed}
        error={agreed ? undefined : error}
        onChange={value => {
          setAgreed(value);
          setError(undefined);
        }}
      />
    </Screen>
  );
}
