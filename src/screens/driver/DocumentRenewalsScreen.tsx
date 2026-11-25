import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../components/Text';
import { AuthHeading } from '../../components/AuthHeading';
import { Card } from '../../components/Card';
import { Notice } from '../../components/Notice';
import { Screen } from '../../components/Screen';
import { StatusPill, type Tone } from '../../components/StatusPill';
import {
  describeDocument,
  type DocumentState,
  documentState,
  RENEWAL_WINDOW_DAYS,
} from '../../driver/documents';
import { useDriverApp } from '../../driver/DriverAppContext';
import type { DriverAppScreenProps } from '../../navigation/types';
import { colors } from '../../theme/colors';
import { formatDate } from '../../utils/date';
import { pickImage } from '../../utils/pickImage';

const STATES: Record<DocumentState, { label: string; tone: Tone }> = {
  valid: { label: 'Valid', tone: 'success' },
  renewSoon: { label: 'Renew soon', tone: 'warning' },
  expired: { label: 'Expired', tone: 'error' },
  underReview: { label: 'Under review', tone: 'info' },
};

export function DocumentRenewalsScreen({
  navigation,
}: DriverAppScreenProps<'Documents'>) {
  const { driver, today, renewals, uploadRenewal, blockingDocuments } =
    useDriverApp();

  const documents = driver.documents
    .map(doc => ({ doc, ...documentState(doc, !!renewals[doc.id], today) }))
    .sort((a, b) => a.daysLeft - b.daysLeft);

  const upload = async (id: string, label: string) => {
    const image = await pickImage(`Renewal: ${label}`);
    if (image) {
      uploadRenewal(id, image);
    }
  };

  return (
    <Screen onBack={() => navigation.goBack()}>
      <AuthHeading
        title="Document reminders"
        subtitle={`Keep approval current. Reminders start ${RENEWAL_WINDOW_DAYS} days before a document lapses.`}
      />
      {blockingDocuments.length > 0 ? (
        <Notice tone="error">
          You cannot go online until compliance approves a renewal for{' '}
          {blockingDocuments.map(doc => doc.label).join(', ')}.
        </Notice>
      ) : null}

      {documents.map(({ doc, state, daysLeft }) => {
        const status = STATES[state];
        const canUpload = state === 'renewSoon' || state === 'expired';
        return (
          <Card
            key={doc.id}
            title={doc.label}
            aside={<StatusPill label={status.label} tone={status.tone} />}
          >
            <Text style={styles.detail}>
              {describeDocument(doc, daysLeft)} · {formatDate(doc.date)}
            </Text>
            {state === 'underReview' ? (
              <Text style={styles.review}>
                Renewal received. Compliance checks the new copy before your
                record updates.
              </Text>
            ) : null}
            {canUpload ? (
              <View style={styles.actions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Upload renewal for ${doc.label}`}
                  hitSlop={8}
                  onPress={() => upload(doc.id, doc.label)}
                  style={styles.action}
                >
                  <Text style={styles.actionText}>Upload renewal</Text>
                </Pressable>
              </View>
            ) : null}
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  detail: {
    fontSize: 13,
    color: colors.textMuted,
  },
  review: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 18,
    color: colors.text,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 12,
  },
  action: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  actionText: {
    fontSize: 14,
    color: colors.primary,
  },
});
