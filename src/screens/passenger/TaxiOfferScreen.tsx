import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../components/Text';
import { AuthHeading } from '../../components/AuthHeading';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ChoiceGroup } from '../../components/ChoiceGroup';
import { Icon, type IconName } from '../../components/Icon';
import { Notice } from '../../components/Notice';
import { Screen } from '../../components/Screen';
import { SectionTitle } from '../../components/SectionTitle';
import { TextField } from '../../components/TextField';
import { PAYMENT_METHODS } from '../../config/payments';
import {
  CANCELLATION_FEE,
  type CategoryId,
  FREE_CANCEL_MINUTES,
  OFFER_STEP,
  TAXI_CATEGORIES,
} from '../../config/taxiFares';
import type { PassengerScreenProps } from '../../navigation/types';
import { offerLimits, suggestedFare } from '../../passenger/fares';
import { usePassengerApp } from '../../passenger/PassengerAppContext';
import type { PaymentMethodId } from '../../passenger/types';
import { colors } from '../../theme/colors';
import { formatPkr } from '../../utils/money';
import { fonts } from '../../theme/typography';

function Stepper({
  icon,
  label,
  disabled,
  onPress,
}: {
  icon: IconName;
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={6}
      onPress={onPress}
      style={[styles.stepper, disabled && styles.stepperDisabled]}
    >
      <Icon
        name={icon}
        size={22}
        color={disabled ? colors.textMuted : colors.secondary}
      />
    </Pressable>
  );
}

export function TaxiOfferScreen({
  navigation,
}: PassengerScreenProps<'TaxiOffer'>) {
  const { draft, paymentMethod, requestTaxi } = usePassengerApp();
  const { pickup, destination, route } = draft;

  const fareFor = (id: CategoryId) => {
    const category = TAXI_CATEGORIES.find(item => item.id === id)!;
    return route
      ? suggestedFare(
          category.scale,
          route.distanceMeters,
          route.durationSeconds,
        )
      : category.scale.minimum;
  };

  const [categoryId, setCategoryId] = useState<CategoryId>('economy');
  const [offer, setOffer] = useState(() => fareFor('economy'));
  const [passengers, setPassengers] = useState('1');
  const [payment, setPayment] = useState<PaymentMethodId>(paymentMethod);
  const [note, setNote] = useState('');

  if (!pickup || !destination || !route) {
    return (
      <Screen onBack={() => navigation.goBack()}>
        <AuthHeading
          title="Choose your route first"
          subtitle="Go back and pick a pickup and destination."
        />
      </Screen>
    );
  }

  const category = TAXI_CATEGORIES.find(item => item.id === categoryId)!;
  const suggested = fareFor(categoryId);
  const limits = offerLimits(suggested);

  // A new category resets the offer to its suggestion and caps the seats.
  const chooseCategory = (id: CategoryId) => {
    const seats = TAXI_CATEGORIES.find(item => item.id === id)!.seats;
    setCategoryId(id);
    setOffer(fareFor(id));
    if (Number(passengers) > seats) {
      setPassengers(String(seats));
    }
  };

  const request = () => {
    const bookingId = requestTaxi({
      pickup,
      destination,
      route,
      category: categoryId,
      passengers: Number(passengers),
      note: note.trim(),
      offer,
      payment,
    });
    // Back from matching returns home, not to this form.
    navigation.reset({
      index: 1,
      routes: [
        { name: 'PassengerTabs' },
        { name: 'TaxiMatching', params: { bookingId } },
      ],
    });
  };

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={
        <Button
          title={`Request taxi · ${formatPkr(offer)}`}
          onPress={request}
        />
      }
    >
      <AuthHeading
        title="Offer your fare"
        subtitle="Nearby drivers can accept your fare or counter it"
      />

      <Card>
        <View style={styles.stop}>
          <Icon name="pin" size={18} color={colors.secondary} />
          <Text style={styles.stopText}>{pickup.label}</Text>
        </View>
        <View style={styles.stop}>
          <Icon name="destination" size={18} color={colors.primary} />
          <Text style={styles.stopText}>{destination.label}</Text>
        </View>
        <Text style={styles.routeMeta}>
          {route.distance} · {route.duration} by road
        </Text>
      </Card>

      <SectionTitle title="Vehicle" />
      <View accessibilityRole="radiogroup">
        {TAXI_CATEGORIES.map(item => {
          const selected = item.id === categoryId;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="radio"
              accessibilityLabel={`${item.label}, ${item.seats} seats`}
              accessibilityState={{ selected }}
              onPress={() => chooseCategory(item.id)}
              style={[styles.category, selected && styles.categorySelected]}
            >
              <Icon
                name="taxi"
                size={26}
                color={selected ? colors.primary : colors.secondary}
              />
              <View style={styles.categoryText}>
                <Text style={styles.categoryLabel}>
                  {item.label} · {item.seats} seats
                </Text>
                <Text style={styles.categoryDescription}>
                  {item.description}
                </Text>
              </View>
              <Text style={styles.categoryFare}>
                {formatPkr(fareFor(item.id))}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <SectionTitle
        title="Your offer"
        description={`Suggested ${formatPkr(
          suggested,
        )} from the fare scale. You can offer ${formatPkr(
          limits.min,
        )} to ${formatPkr(limits.max)}.`}
      />
      <View style={styles.offerRow}>
        <Stepper
          icon="minus"
          label="Lower offer"
          disabled={offer - OFFER_STEP < limits.min}
          onPress={() => setOffer(value => value - OFFER_STEP)}
        />
        <Text style={styles.offer}>{formatPkr(offer)}</Text>
        <Stepper
          icon="plus"
          label="Raise offer"
          disabled={offer + OFFER_STEP > limits.max}
          onPress={() => setOffer(value => value + OFFER_STEP)}
        />
      </View>
      {offer !== suggested ? (
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => setOffer(suggested)}
          style={styles.reset}
        >
          <Text style={styles.resetText}>Use suggested fare</Text>
        </Pressable>
      ) : null}

      <ChoiceGroup
        label="Passengers"
        options={Array.from({ length: category.seats }, (_, index) => ({
          id: String(index + 1),
          label: String(index + 1),
        }))}
        selected={[passengers]}
        onSelect={setPassengers}
      />
      <ChoiceGroup
        label="Payment"
        options={PAYMENT_METHODS}
        selected={[payment]}
        onSelect={setPayment}
      />
      <TextField
        label="Note for the driver (optional)"
        placeholder="e.g. Main gate, white car park"
        value={note}
        onChangeText={setNote}
        maxLength={120}
      />
      <Notice>
        Free to cancel for {FREE_CANCEL_MINUTES} minutes after you choose a
        driver. After that a {formatPkr(CANCELLATION_FEE)} cancellation fee
        applies.
      </Notice>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  stopText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },
  routeMeta: {
    marginTop: 8,
    fontSize: 13,
    color: colors.textMuted,
  },
  category: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: 14,
    backgroundColor: colors.background,
    padding: 14,
    marginBottom: 10,
  },
  categorySelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  categoryText: {
    flex: 1,
    marginHorizontal: 12,
  },
  categoryLabel: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.secondary,
  },
  categoryDescription: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
  },
  categoryFare: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.text,
  },
  offerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: colors.secondary,
    borderRadius: 14,
    padding: 10,
    marginBottom: 8,
  },
  stepper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondarySoft,
  },
  stepperDisabled: {
    backgroundColor: colors.surface,
  },
  offer: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.secondary,
  },
  reset: {
    alignSelf: 'center',
    marginBottom: 16,
  },
  resetText: {
    fontSize: 14,
    color: colors.primary,
  },
});
