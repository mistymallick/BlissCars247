import React from 'react';
import { AgreementCheckbox } from '../../../components/AgreementCheckbox';
import { Button } from '../../../components/Button';
import { DateField } from '../../../components/DateField';
import { DocumentField } from '../../../components/DocumentField';
import { Screen } from '../../../components/Screen';
import { SectionTitle } from '../../../components/SectionTitle';
import { StepHeading } from '../../../components/StepHeading';
import {
  type DocumentSpec,
  MAX_VALIDITY_YEARS,
  REGISTRATION_STEPS,
  requiredDocuments,
} from '../../../config/driverRegistration';
import { useStepForm } from '../../../driver/useStepForm';
import { validateDocuments } from '../../../driver/validation';
import type { DriverScreenProps } from '../../../navigation/types';
import { addYears } from '../../../utils/date';
import { pickImage } from '../../../utils/pickImage';

export function DocumentsScreen({
  navigation,
}: DriverScreenProps<'RegistrationDocuments'>) {
  const {
    draft,
    errors,
    change,
    clear,
    check,
    setDocument,
    setExpiry,
    submit,
  } = useStepForm(validateDocuments);
  const today = new Date();

  const pick = async (spec: DocumentSpec) => {
    const image = await pickImage(spec.label);
    if (image) {
      setDocument(spec.id, image);
      clear(spec.id);
    }
  };

  const finish = () => {
    if (check()) {
      submit();
    }
  };

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={<Button title="Submit for verification" onPress={finish} />}
    >
      <StepHeading
        step={5}
        total={REGISTRATION_STEPS}
        title="Required documents"
        subtitle="Checks depend on your services, district and vehicle"
      />
      {requiredDocuments(draft).map(group => (
        <React.Fragment key={group.title}>
          <SectionTitle title={group.title} />
          {group.documents.map(spec => (
            <React.Fragment key={spec.id}>
              <DocumentField
                label={spec.label}
                hint={spec.hint}
                image={draft.documents[spec.id]}
                error={errors[spec.id]}
                onPick={() => pick(spec)}
              />
              {spec.expires ? (
                <DateField
                  label={`${spec.label} valid until`}
                  value={draft.expiries[spec.id] ?? ''}
                  error={errors[`${spec.id}Expiry`]}
                  minimumDate={today}
                  maximumDate={addYears(today, MAX_VALIDITY_YEARS)}
                  onChange={expiry => {
                    setExpiry(spec.id, expiry);
                    clear(`${spec.id}Expiry`);
                  }}
                />
              ) : null}
            </React.Fragment>
          ))}
        </React.Fragment>
      ))}

      <AgreementCheckbox
        label="I confirm these details and documents are genuine and belong to me."
        checked={draft.declaration}
        error={errors.declaration}
        onChange={declaration => change({ declaration })}
      />
    </Screen>
  );
}
