import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../../components/Text';
import { AuthHeading } from '../../components/AuthHeading';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ChoiceGroup } from '../../components/ChoiceGroup';
import { DateField } from '../../components/DateField';
import { Notice } from '../../components/Notice';
import { PlaceField } from '../../components/PlaceField';
import { Screen } from '../../components/Screen';
import { ServiceBadge } from '../../components/ServiceBadge';
import { TextField } from '../../components/TextField';
import {
  type Answers,
  type RequestField,
  SERVICE_REQUESTS,
} from '../../config/serviceRequests';
import type { PassengerScreenProps } from '../../navigation/types';
import { usePassengerApp } from '../../passenger/PassengerAppContext';
import {
  readableAnswers,
  requestDetails,
  validateRequest,
} from '../../passenger/requests';
import { colors } from '../../theme/colors';
import { addYears } from '../../utils/date';

export function ServiceRequestScreen({
  navigation,
  route,
}: PassengerScreenProps<'ServiceRequest'>) {
  const { service } = route.params;
  const spec = SERVICE_REQUESTS[service];
  const { addRequest } = usePassengerApp();
  const [values, setValues] = useState<Answers>({});
  const [errors, setErrors] = useState<Answers>({});
  const [sent, setSent] = useState(false);
  const today = new Date();

  const set = (id: string, value: string) => {
    setValues(prev => ({ ...prev, [id]: value }));
    setErrors(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const submit = () => {
    const found = validateRequest(spec, values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      return;
    }
    const answers = readableAnswers(spec, values);
    addRequest({
      service,
      title: spec.summary(answers),
      when: spec.when(answers),
      status: spec.status,
      details: requestDetails(spec, values),
    });
    setSent(true);
  };

  if (sent) {
    return (
      <Screen
        footer={
          <>
            <Button
              title="View my bookings"
              onPress={() =>
                navigation.navigate('PassengerTabs', {
                  screen: 'PassengerBookings',
                })
              }
            />
            <View style={styles.gap} />
            <Button
              title="Done"
              variant="outline"
              onPress={() => navigation.goBack()}
            />
          </>
        }
      >
        <ServiceBadge service={service} size={52} />
        <View style={styles.gap} />
        <AuthHeading title="Request sent" subtitle={spec.done} />
      </Screen>
    );
  }

  const renderField = (field: RequestField) => {
    const value = values[field.id] ?? '';
    const error = errors[field.id];
    switch (field.type) {
      case 'choice':
        return (
          <ChoiceGroup
            key={field.id}
            label={field.label}
            options={field.options}
            selected={value ? [value] : []}
            error={error}
            onSelect={id => set(field.id, id)}
          />
        );
      case 'date':
        return (
          <DateField
            key={field.id}
            label={field.label}
            value={value}
            error={error}
            minimumDate={today}
            maximumDate={addYears(today, 1)}
            onChange={date => set(field.id, date)}
          />
        );
      case 'place':
        return (
          <PlaceField
            key={field.id}
            label={field.label}
            placeholder={field.placeholder}
            value={value}
            error={error}
            onChangeText={text => set(field.id, text)}
          />
        );
      case 'text':
        return (
          <TextField
            key={field.id}
            label={field.optional ? `${field.label} (optional)` : field.label}
            placeholder={field.placeholder}
            keyboardType={field.numeric ? 'number-pad' : 'default'}
            maxLength={field.numeric ? 4 : 80}
            value={value}
            error={error}
            onChangeText={text => set(field.id, text)}
          />
        );
    }
  };

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={<Button title={spec.submit} onPress={submit} />}
    >
      <ServiceBadge service={service} size={52} />
      <View style={styles.gap} />
      <AuthHeading title={spec.title} subtitle={spec.subtitle} />

      <Card title="How it works">
        {spec.steps.map((step, index) => (
          <View key={step} style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </Card>

      {spec.fields.map(renderField)}

      {Object.keys(errors).length > 0 ? (
        <Notice tone="error">Some answers need attention above.</Notice>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: {
    height: 12,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  stepNumber: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.secondarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginTop: 1,
  },
  stepNumberText: {
    fontSize: 12,
    color: colors.secondary,
  },
  stepText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: colors.text,
  },
});
