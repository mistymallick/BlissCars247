import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../../../components/Text';
import { Button } from '../../../components/Button';
import { ChoiceGroup } from '../../../components/ChoiceGroup';
import { Screen } from '../../../components/Screen';
import { StepHeading } from '../../../components/StepHeading';
import { TextField } from '../../../components/TextField';
import {
  REGISTRATION_STEPS,
  YES_NO,
  type YesNo,
} from '../../../config/driverRegistration';
import { useStepForm } from '../../../driver/useStepForm';
import { validateVehicle } from '../../../driver/validation';
import type { DriverScreenProps } from '../../../navigation/types';
import { colors } from '../../../theme/colors';

const selected = (value: boolean | null): YesNo[] => {
  if (value === null) {
    return [];
  }
  return [value ? 'yes' : 'no'];
};

export function VehicleScreen({
  navigation,
}: DriverScreenProps<'RegistrationVehicle'>) {
  const { draft, errors, change, check } = useStepForm(validateVehicle);

  const next = () => {
    if (check()) {
      navigation.navigate('RegistrationDocuments');
    }
  };

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={<Button title="Continue" onPress={next} />}
    >
      <StepHeading
        step={4}
        total={REGISTRATION_STEPS}
        title="Vehicle"
        subtitle="Tell us about the car you will drive"
      />
      <ChoiceGroup
        label="Will you bring your own vehicle?"
        options={YES_NO}
        selected={selected(draft.ownsVehicle)}
        error={errors.ownsVehicle}
        onSelect={id => change({ ownsVehicle: id === 'yes' })}
      />

      {draft.ownsVehicle === false ? (
        <View style={styles.note}>
          <Text style={styles.noteText}>
            Operations will assign you a fleet vehicle after your account is
            approved. No vehicle papers are needed.
          </Text>
        </View>
      ) : null}

      {draft.ownsVehicle ? (
        <>
          <TextField
            label="Make and model"
            placeholder="Toyota Corolla"
            autoCapitalize="words"
            value={draft.vehicleModel}
            error={errors.vehicleModel}
            onChangeText={vehicleModel => change({ vehicleModel })}
          />
          <TextField
            label="Model year"
            placeholder="2019"
            keyboardType="number-pad"
            maxLength={4}
            value={draft.vehicleYear}
            error={errors.vehicleYear}
            onChangeText={vehicleYear => change({ vehicleYear })}
          />
          <TextField
            label="Registration number"
            placeholder="ABC-123"
            autoCapitalize="characters"
            autoCorrect={false}
            value={draft.vehiclePlate}
            error={errors.vehiclePlate}
            onChangeText={vehiclePlate => change({ vehiclePlate })}
          />
          <TextField
            label="Colour"
            placeholder="White"
            autoCapitalize="words"
            value={draft.vehicleColour}
            error={errors.vehicleColour}
            onChangeText={vehicleColour => change({ vehicleColour })}
          />
          <ChoiceGroup
            label="Is the vehicle registered in your name?"
            options={YES_NO}
            selected={selected(draft.vehicleInOwnName)}
            error={errors.vehicleInOwnName}
            onSelect={id => change({ vehicleInOwnName: id === 'yes' })}
          />
          <ChoiceGroup
            label="Is a CNG cylinder fitted?"
            options={YES_NO}
            selected={selected(draft.cngFitted)}
            error={errors.cngFitted}
            onSelect={id => change({ cngFitted: id === 'yes' })}
          />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: {
    backgroundColor: colors.surface,
    borderLeftWidth: 3,
    borderLeftColor: colors.secondary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  noteText: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.text,
  },
});
