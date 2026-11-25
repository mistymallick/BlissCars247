import React from 'react';
import { useAuth } from '../../../auth/AuthContext';
import { AgreementCheckbox } from '../../../components/AgreementCheckbox';
import { Button } from '../../../components/Button';
import { ChoiceGroup } from '../../../components/ChoiceGroup';
import { DateField } from '../../../components/DateField';
import { FooterLink } from '../../../components/FooterLink';
import { Notice } from '../../../components/Notice';
import { PlaceField } from '../../../components/PlaceField';
import { Screen } from '../../../components/Screen';
import { SectionTitle } from '../../../components/SectionTitle';
import { StepHeading } from '../../../components/StepHeading';
import { TextField } from '../../../components/TextField';
import {
  CITIES,
  MIN_DRIVER_AGE,
  REGISTRATION_STEPS,
} from '../../../config/driverRegistration';
import { personalUpdate } from '../../../driver/profile';
import { useStepForm } from '../../../driver/useStepForm';
import { validatePersonal } from '../../../driver/validation';
import type { DriverScreenProps } from '../../../navigation/types';
import { addYears } from '../../../utils/date';

export function PersonalDetailsScreen({
  navigation,
}: DriverScreenProps<'RegistrationPersonal'>) {
  const { signOut } = useAuth();
  const { draft, errors, change, checkAndSave, saving, formError } =
    useStepForm(validatePersonal);
  const today = new Date();

  const next = async () => {
    if (await checkAndSave(personalUpdate)) {
      navigation.navigate('RegistrationLicence');
    }
  };

  return (
    <Screen
      footer={
        <>
          {formError ? <Notice tone="error">{formError}</Notice> : null}
          <Button title="Continue" loading={saving} onPress={next} />
          <FooterLink
            prompt="Not ready yet?"
            action="Sign out"
            onPress={() => signOut()}
          />
        </>
      }
    >
      <StepHeading
        step={1}
        total={REGISTRATION_STEPS}
        title="Driver details"
        subtitle="Complete your profile to start verification"
      />
      <TextField
        label="Full name"
        placeholder="As on your CNIC"
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        value={draft.fullName}
        error={errors.fullName}
        onChangeText={fullName => change({ fullName })}
      />
      <TextField
        label="CNIC number"
        placeholder={
          draft.cnicOnFile
            ? `${draft.cnicOnFile} saved · leave blank to keep`
            : '12345-1234567-1'
        }
        keyboardType="number-pad"
        maxLength={15}
        value={draft.cnic}
        error={errors.cnic}
        onChangeText={cnic => change({ cnic })}
      />
      <DateField
        label="Date of birth"
        value={draft.dateOfBirth}
        error={errors.dateOfBirth}
        minimumDate={addYears(today, -100)}
        maximumDate={addYears(today, -MIN_DRIVER_AGE)}
        initialDate={addYears(today, -30)}
        onChange={dateOfBirth => change({ dateOfBirth })}
      />
      <PlaceField
        label="Current address"
        placeholder="Start with your area, e.g. Lalkurti"
        hint="Choose your area from the suggestions, then add your house and street."
        multiline
        value={draft.address}
        error={errors.address}
        onChangeText={address => change({ address })}
      />
      <ChoiceGroup
        label="City"
        options={CITIES}
        selected={draft.city ? [draft.city] : []}
        error={errors.city}
        onSelect={city => change({ city })}
      />

      <SectionTitle
        title="Emergency contact"
        description="Someone we can reach if anything happens on a job."
      />
      <TextField
        label="Emergency contact name"
        autoCapitalize="words"
        value={draft.emergencyName}
        error={errors.emergencyName}
        onChangeText={emergencyName => change({ emergencyName })}
      />
      <TextField
        label="Emergency contact mobile"
        placeholder="03XX XXX XXXX"
        keyboardType="phone-pad"
        maxLength={16}
        value={draft.emergencyPhone}
        error={errors.emergencyPhone}
        onChangeText={emergencyPhone => change({ emergencyPhone })}
      />

      <AgreementCheckbox
        label="I consent to Blisscars247 verifying my CNIC, licence and police record."
        checked={draft.identityConsent}
        error={errors.identityConsent}
        onChange={identityConsent => change({ identityConsent })}
      />
    </Screen>
  );
}
