import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../../components/Text';
import { AuthHeading } from '../../components/AuthHeading';
import { Card } from '../../components/Card';
import { Notice } from '../../components/Notice';
import { RoleCard } from '../../components/RoleCard';
import { Screen } from '../../components/Screen';
import { SectionTitle } from '../../components/SectionTitle';
import { PAYMENT_METHODS } from '../../config/payments';
import { usePassengerApp } from '../../passenger/PassengerAppContext';
import { colors } from '../../theme/colors';
import { formatPkr } from '../../utils/money';
import { fonts } from '../../theme/typography';

export function WalletScreen() {
  const { data, paymentMethod, setPaymentMethod } = usePassengerApp();

  return (
    <Screen>
      <AuthHeading title="Wallet" subtitle="Your balance and how you pay" />

      <Card tone="brand">
        <Text style={styles.balanceLabel}>Blisscars247 Wallet</Text>
        <Text style={styles.balance}>{formatPkr(data.walletBalance)}</Text>
        <Text style={styles.balanceNote}>
          Pay for any service, and receive refunds here.
        </Text>
      </Card>
      <Notice>
        Adding money, card payments and withdrawals open once the payment
        partner is confirmed.
      </Notice>

      <SectionTitle
        title="Pay with"
        description="Used for new bookings. You can still change it on each booking."
      />
      <View accessibilityRole="radiogroup">
        {PAYMENT_METHODS.map(method => (
          <RoleCard
            key={method.id}
            title={method.label}
            description={
              method.id === 'wallet'
                ? `Balance ${formatPkr(data.walletBalance)}`
                : method.description
            }
            selected={paymentMethod === method.id}
            onPress={() => setPaymentMethod(method.id)}
          />
        ))}
      </View>

      <SectionTitle title="Recent activity" />
      <Card>
        {data.walletEntries.map((entry, index) => (
          <View
            key={entry.id}
            style={[
              styles.entry,
              index === data.walletEntries.length - 1 && styles.entryLast,
            ]}
          >
            <View style={styles.entryText}>
              <Text style={styles.entryLabel}>{entry.label}</Text>
              <Text style={styles.entryWhen}>{entry.when}</Text>
            </View>
            <Text style={styles.entryAmount}>
              {entry.amount > 0 ? '+' : ''}
              {formatPkr(entry.amount)}
            </Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  balanceLabel: {
    fontSize: 13,
    color: colors.onSecondaryMuted,
  },
  balance: {
    fontFamily: fonts.display,
    marginTop: 4,
    fontSize: 34,
    color: colors.white,
  },
  balanceNote: {
    marginTop: 4,
    fontSize: 13,
    color: colors.onSecondaryMuted,
  },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  entryLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  entryText: {
    flex: 1,
    marginRight: 12,
  },
  entryLabel: {
    fontSize: 14,
    color: colors.text,
  },
  entryWhen: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
  },
  entryAmount: {
    fontSize: 14,
    color: colors.text,
  },
});
