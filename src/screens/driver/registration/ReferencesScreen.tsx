import React from 'react';
import { Button } from '../../../components/Button';
import { ChoiceGroup } from '../../../components/ChoiceGroup';
import { Notice } from '../../../components/Notice';
import { Screen } from '../../../components/Screen';
import { SectionTitle } from '../../../components/SectionTitle';
import { StepHeading } from '../../../components/StepHeading';
import { TextField } from '../../../components/TextField';
import {
  PAYOUT_METHODS,
  REGISTRATION_STEPS,
} from '../../../config/driverRegistration';
import { payoutUpdate } from '../../../driver/profile';
import { useStepForm } from '../../../driver/useStepForm';
import { validateReferences } from '../../../driver/validation';
import type { DriverScreenProps } from '../../../navigation/types';

export function ReferencesScreen({
  navigation,
}: DriverScreenProps<'RegistrationReferences'>) {
  const { draft, errors, change, checkAndSave, saving, formError } =
    useStepForm(validateReferences);
  const bank = draft.payoutMethod === 'bank';
  const onFile = draft.payoutAccountOnFile;

  // References stay on the device until their API exists; payout is saved.
  const next = async () => {
    if (await checkAndSave(payoutUpdate)) {
      navigation.navigate('RegistrationVehicle');
    }
  };

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={
        <>
          {formError ? <Notice tone="error">{formError}</Notice> : null}
          <Button title="Continue" loading={saving} onPress={next} />
        </>
      }
    >
      <StepHeading
        step={3}
        total={REGISTRATION_STEPS}
        title="References and payout"
        subtitle="Who can vouch for you, and where we pay you"
      />
      <SectionTitle
        title="Two references"
        description="We call both before approving your account."
      />
      <TextField
        label="Reference 1 name"
        autoCapitalize="words"
        value={draft.reference1Name}
        error={errors.reference1Name}
        onChangeText={reference1Name => change({ reference1Name })}
      />
      <TextField
        label="Reference 1 mobile"
        placeholder="03XX XXX XXXX"
        keyboardType="phone-pad"
        maxLength={16}
        value={draft.reference1Phone}
        error={errors.reference1Phone}
        onChangeText={reference1Phone => change({ reference1Phone })}
      />
      <TextField
        label="Reference 2 name"
        autoCapitalize="words"
        value={draft.reference2Name}
        error={errors.reference2Name}
        onChangeText={reference2Name => change({ reference2Name })}
      />
      <TextField
        label="Reference 2 mobile"
        placeholder="03XX XXX XXXX"
        keyboardType="phone-pad"
        maxLength={16}
        value={draft.reference2Phone}
        error={errors.reference2Phone}
        onChangeText={reference2Phone => change({ reference2Phone })}
      />

      <SectionTitle
        title="Payout account"
        description="Earnings are paid to this account."
      />
      <ChoiceGroup
        label="Payout method"
        options={PAYOUT_METHODS}
        selected={draft.payoutMethod ? [draft.payoutMethod] : []}
        error={errors.payoutMethod}
        onSelect={payoutMethod => {
          // A new method needs a new account number.
          if (payoutMethod !== draft.payoutMethod) {
            change({
              payoutMethod,
              payoutAccount: '',
              payoutAccountOnFile: null,
            });
          }
        }}
      />
      <TextField
        label="Account holder name"
        autoCapitalize="words"
        value={draft.payoutTitle}
        error={errors.payoutTitle}
        onChangeText={payoutTitle => change({ payoutTitle })}
      />
      <TextField
        label={bank ? 'IBAN' : 'Wallet mobile number'}
        placeholder={
          onFile
            ? `Ending ${onFile} saved · leave blank to keep`
            : bank
            ? 'PK00 XXXX 0000 0000 0000 0000'
            : '03XX XXX XXXX'
        }
        keyboardType={bank ? 'default' : 'phone-pad'}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={bank ? 29 : 16}
        value={draft.payoutAccount}
        error={errors.payoutAccount}
        onChangeText={payoutAccount => change({ payoutAccount })}
      />
    </Screen>
  );
}
