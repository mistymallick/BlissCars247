import React from 'react';
import { Alert, Linking, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../components/Text';
import { AuthHeading } from '../../components/AuthHeading';
import { Card } from '../../components/Card';
import { Icon, type IconName } from '../../components/Icon';
import { Notice } from '../../components/Notice';
import { Screen } from '../../components/Screen';
import { SectionTitle } from '../../components/SectionTitle';
import { StatusPill } from '../../components/StatusPill';
import { supportCategoryLabel } from '../../config/support';
import type { PassengerScreenProps } from '../../navigation/types';
import { usePassengerApp } from '../../passenger/PassengerAppContext';
import type { SupportCategory } from '../../passenger/types';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';

const TOPICS: { category: SupportCategory; label: string; icon: IconName }[] = [
  { category: 'safety', label: 'Report a safety issue', icon: 'safety' },
  { category: 'payment', label: 'Payment or refund help', icon: 'wallet' },
  { category: 'lostItem', label: 'Lost and found', icon: 'lostItem' },
  { category: 'other', label: 'Something else', icon: 'help' },
];

// Police and Rescue 1122 both answer in Islamabad and Rawalpindi.
const callEmergency = () =>
  Alert.alert('Emergency', 'Who do you need to call?', [
    { text: 'Police (15)', onPress: () => Linking.openURL('tel:15') },
    { text: 'Rescue (1122)', onPress: () => Linking.openURL('tel:1122') },
    { text: 'Cancel', style: 'cancel' },
  ]);

export function HelpSafetyScreen({
  navigation,
}: PassengerScreenProps<'HelpSafety'>) {
  const { supportCases } = usePassengerApp();

  return (
    <Screen onBack={() => navigation.goBack()}>
      <AuthHeading
        title="Help and safety"
        subtitle="Get help with any service"
      />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Emergency SOS"
        onPress={callEmergency}
        style={({ pressed }) => [styles.sos, pressed && styles.pressed]}
      >
        <Icon name="sos" size={28} color={colors.white} />
        <View style={styles.sosText}>
          <Text style={styles.sosTitle}>Emergency SOS</Text>
          <Text style={styles.sosNote}>Call the police or Rescue 1122 now</Text>
        </View>
      </Pressable>

      <Card>
        {TOPICS.map((topic, index) => (
          <Pressable
            key={topic.category}
            accessibilityRole="button"
            accessibilityLabel={topic.label}
            onPress={() =>
              navigation.navigate('SupportRequest', {
                category: topic.category,
              })
            }
            style={({ pressed }) => [
              styles.topic,
              index === TOPICS.length - 1 && styles.topicLast,
              pressed && styles.pressed,
            ]}
          >
            <Icon name={topic.icon} size={20} color={colors.secondary} />
            <Text style={styles.topicLabel}>{topic.label}</Text>
            <Icon name="chevronRight" size={18} color={colors.textMuted} />
          </Pressable>
        ))}
      </Card>
      <Notice>
        Safety reports reach the Blisscars247 control room ahead of every other
        request.
      </Notice>

      {supportCases.length > 0 ? (
        <>
          <SectionTitle title="Your cases" />
          {supportCases.map(supportCase => (
            <Card
              key={supportCase.id}
              title={`Case ${supportCase.id}`}
              aside={
                <StatusPill
                  label={
                    supportCase.category === 'safety' ? 'Priority' : 'Open'
                  }
                  tone={supportCase.category === 'safety' ? 'error' : 'info'}
                />
              }
            >
              <Text style={styles.caseCategory}>
                {supportCategoryLabel(supportCase.category)}
              </Text>
              <Text style={styles.caseMessage} numberOfLines={2}>
                {supportCase.message}
              </Text>
            </Card>
          ))}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  sos: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    backgroundColor: colors.primary,
    padding: 18,
    marginBottom: 16,
  },
  pressed: {
    opacity: 0.85,
  },
  sosText: {
    flex: 1,
    marginLeft: 14,
  },
  sosTitle: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.white,
  },
  sosNote: {
    marginTop: 2,
    fontSize: 13,
    color: colors.white,
  },
  topic: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  topicLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  topicLabel: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  caseCategory: {
    fontSize: 13,
    color: colors.text,
  },
  caseMessage: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
});
