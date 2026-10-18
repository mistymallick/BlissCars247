import React from 'react';
import { Button } from '../../../components/Button';
import { ChoiceGroup } from '../../../components/ChoiceGroup';
import { DateField } from '../../../components/DateField';
import { Screen } from '../../../components/Screen';
import { SectionTitle } from '../../../components/SectionTitle';
import { StepHeading } from '../../../components/StepHeading';
import { TextField } from '../../../components/TextField';
import {
  DISTRICTS,
  LICENCE_CATEGORIES,
  MAX_VALIDITY_YEARS,
  REGISTRATION_STEPS,
  SERVICES,
} from '../../../config/driverRegistration';
import { useStepForm } from '../../../driver/useStepForm';
import { validateLicence } from '../../../driver/validation';
import type { DriverScreenProps } from '../../../navigation/types';
import { addYears } from '../../../utils/date';

const toggle = <T,>(list: T[], id: T) =>
  list.includes(id) ? list.filter(item => item !== id) : [...list, id];

export function LicenceScreen({
  navigation,
}: DriverScreenProps<'RegistrationLicence'>) {
  const { draft, errors, change, check } = useStepForm(validateLicence);
  const today = new Date();

  const next = () => {
    if (check()) {
      navigation.navigate('RegistrationReferences');
    }
  };

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={<Button title="Continue" onPress={next} />}
    >
      <StepHeading
        step={2}
        total={REGISTRATION_STEPS}
        title="Licence and work"
        subtitle="Your licence and the jobs you want to receive"
      />
      <TextField
        label="Driving licence number"
        autoCapitalize="characters"
        autoCorrect={false}
        value={draft.licenceNumber}
        error={errors.licenceNumber}
        onChangeText={licenceNumber => change({ licenceNumber })}
      />
      <ChoiceGroup
        label="Licence category"
        options={LICENCE_CATEGORIES}
        selected={draft.licenceCategory ? [draft.licenceCategory] : []}
        error={errors.licenceCategory}
        onSelect={licenceCategory => change({ licenceCategory })}
      />
      <DateField
        label="Licence expiry date"
        value={draft.licenceExpiry}
        error={errors.licenceExpiry}
        minimumDate={today}
        maximumDate={addYears(today, MAX_VALIDITY_YEARS)}
        onChange={licenceExpiry => change({ licenceExpiry })}
      />

      <SectionTitle
        title="Where you want to work"
        description="Each service and district is unlocked after its own checks."
      />
      <ChoiceGroup
        multiple
        label="Services"
        options={SERVICES}
        selected={draft.services}
        error={errors.services}
        onSelect={id => change({ services: toggle(draft.services, id) })}
      />
      <ChoiceGroup
        multiple
        label="Districts"
        options={DISTRICTS}
        selected={draft.districts}
        error={errors.districts}
        onSelect={id => change({ districts: toggle(draft.districts, id) })}
      />
    </Screen>
  );
}
