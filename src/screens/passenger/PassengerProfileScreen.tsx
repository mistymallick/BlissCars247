import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { DetailRow } from '../../components/DetailRow';
import { Icon } from '../../components/Icon';
import { MenuRow } from '../../components/MenuRow';
import { Screen } from '../../components/Screen';
import { paymentLabel } from '../../config/payments';
import type { PassengerTabScreenProps } from '../../navigation/types';
import { usePassengerApp } from '../../passenger/PassengerAppContext';
import { colors } from '../../theme/colors';
import { formatPkMobile } from '../../utils/phone';

export function PassengerProfileScreen({
  navigation,
}: PassengerTabScreenProps<'PassengerProfile'>) {
  const { signOut } = useAuth();
  const { name, phone, data, paymentMethod, supportCases } = usePassengerApp();

  return (
    <Screen
      footer={<Button title="Sign out" variant="outline" onPress={signOut} />}
    >
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {name
              .split(' ')
              .map(part => part[0])
              .join('')
              .slice(0, 2)}
          </Text>
        </View>
        <Text accessibilityRole="header" style={styles.name}>
          {name}
        </Text>
        {phone ? (
          <Text style={styles.meta}>{formatPkMobile(phone)}</Text>
        ) : null}
      </View>

      <Card title="Saved places">
        {data.savedPlaces.map((place, index) => (
          <View
            key={place.id}
            style={[
              styles.place,
              index === data.savedPlaces.length - 1 && styles.placeLast,
            ]}
          >
            <Icon
              name={place.id === 'home' ? 'home' : 'corporate'}
              size={20}
              color={colors.secondary}
            />
            <View style={styles.placeText}>
              <Text style={styles.placeName}>{place.name}</Text>
              <Text style={styles.meta}>{place.label}</Text>
            </View>
          </View>
        ))}
      </Card>

      <Card>
        <MenuRow
          label="Help and safety"
          value={
            supportCases.length > 0
              ? `${supportCases.length} open ${
                  supportCases.length === 1 ? 'case' : 'cases'
                }`
              : undefined
          }
          onPress={() => navigation.navigate('HelpSafety')}
        />
        <MenuRow
          label="Contact support"
          onPress={() => navigation.navigate('SupportRequest')}
          last
        />
      </Card>

      <Card title="Account">
        <DetailRow
          label="Default payment"
          value={paymentLabel(paymentMethod)}
        />
        <DetailRow label="Language" value="English" />
        <DetailRow label="Service area" value="Islamabad and Rawalpindi" last />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.white,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.secondary,
  },
  meta: {
    marginTop: 2,
    fontSize: 13,
    color: colors.textMuted,
  },
  place: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  placeLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  placeText: {
    flex: 1,
    marginLeft: 12,
  },
  placeName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
});
