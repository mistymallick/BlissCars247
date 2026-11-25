import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '../../components/Text';
import { AuthHeading } from '../../components/AuthHeading';
import { Button } from '../../components/Button';
import { ChoiceGroup } from '../../components/ChoiceGroup';
import { Notice } from '../../components/Notice';
import { Screen } from '../../components/Screen';
import { TextField } from '../../components/TextField';
import { SUPPORT_CATEGORIES } from '../../config/support';
import type { PassengerScreenProps } from '../../navigation/types';
import { usePassengerApp } from '../../passenger/PassengerAppContext';
import type { SupportCase, SupportCategory } from '../../passenger/types';
import { colors } from '../../theme/colors';

const MIN_MESSAGE_LENGTH = 15;
const NO_BOOKING = 'none';

export function SupportRequestScreen({
  navigation,
  route,
}: PassengerScreenProps<'SupportRequest'>) {
  const { bookings, createSupportCase } = usePassengerApp();
  const [category, setCategory] = useState<SupportCategory>(
    route.params?.category ?? 'trip',
  );
  const [bookingId, setBookingId] = useState(NO_BOOKING);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string>();
  const [created, setCreated] = useState<SupportCase>();

  if (created) {
    return (
      <Screen
        footer={<Button title="Done" onPress={() => navigation.goBack()} />}
      >
        <AuthHeading
          title="Request sent"
          subtitle={`Case ${created.id}. You can follow it from Help and safety.`}
        />
        <Notice tone={created.category === 'safety' ? 'error' : 'info'}>
          {created.category === 'safety'
            ? 'Safety reports are handled before anything else. Keep your phone nearby in case the control room calls you.'
            : 'We will reply in the app and by SMS.'}
        </Notice>
      </Screen>
    );
  }

  const submit = () => {
    if (message.trim().length < MIN_MESSAGE_LENGTH) {
      setError('Tell us a little more, at least a sentence.');
      return;
    }
    setCreated(
      createSupportCase(
        category,
        message.trim(),
        bookingId === NO_BOOKING ? undefined : bookingId,
      ),
    );
  };

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={<Button title="Send request" onPress={submit} />}
    >
      <AuthHeading
        title="Contact support"
        subtitle="Tell us what happened and we will get back to you"
      />
      <ChoiceGroup
        label="What is it about?"
        options={SUPPORT_CATEGORIES}
        selected={[category]}
        onSelect={setCategory}
      />
      <ChoiceGroup
        label="Which booking?"
        options={[
          { id: NO_BOOKING, label: 'Not about a booking' },
          ...bookings
            .slice(0, 3)
            .map(booking => ({ id: booking.id, label: booking.title })),
        ]}
        selected={[bookingId]}
        onSelect={setBookingId}
      />
      <TextField
        label="Message"
        placeholder="What happened, when and where"
        multiline
        value={message}
        error={error}
        onChangeText={text => {
          setMessage(text);
          setError(undefined);
        }}
      />
      {category === 'safety' ? (
        <Text style={styles.urgent}>
          In danger right now? Go back and use Emergency SOS.
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  urgent: {
    marginLeft: 4,
    fontSize: 13,
    color: colors.errorInk,
  },
});
