import React, { useState } from 'react';
import {
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import type { Agreement } from '../api/types';
import { joinTitles } from '../auth/useAgreements';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { AgreementCheckbox } from './AgreementCheckbox';
import { Text } from './Text';

type Props = {
  agreements: Agreement[];
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
};

// Each legal document with a link to read it, then one checkbox that accepts
// all of them.
export function AgreementsConsent({
  agreements,
  checked,
  onChange,
  error,
}: Props) {
  const [reading, setReading] = useState<Agreement | null>(null);

  return (
    <View style={styles.wrapper}>
      {agreements.map(agreement => (
        <Pressable
          key={agreement.id}
          accessibilityRole="link"
          accessibilityLabel={`Read ${agreement.title}`}
          onPress={() => setReading(agreement)}
          style={styles.document}
        >
          <Text style={styles.documentTitle}>{agreement.title}</Text>
          <Text style={styles.read}>Read</Text>
        </Pressable>
      ))}
      <AgreementCheckbox
        label={`I agree to the ${joinTitles(agreements)}.`}
        checked={checked}
        error={error}
        onChange={onChange}
      />
      <AgreementReader agreement={reading} onClose={() => setReading(null)} />
    </View>
  );
}

function AgreementReader({
  agreement,
  onClose,
}: {
  agreement: Agreement | null;
  onClose: () => void;
}) {
  return (
    <Modal visible={!!agreement} animationType="slide" onRequestClose={onClose}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.reader}>
          <View style={styles.readerHeader}>
            <Text accessibilityRole="header" style={styles.readerTitle}>
              {agreement?.title}
            </Text>
            <Pressable accessibilityRole="button" hitSlop={8} onPress={onClose}>
              <Text style={styles.read}>Close</Text>
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.readerBody}>
            {agreement?.version ? (
              <Text style={styles.version}>Version {agreement.version}</Text>
            ) : null}
            <Text style={styles.body}>{agreement?.body}</Text>
            {agreement?.url ? (
              <Pressable
                accessibilityRole="link"
                onPress={() => agreement.url && Linking.openURL(agreement.url)}
              >
                <Text style={styles.read}>Open the full document</Text>
              </Pressable>
            ) : null}
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 4,
  },
  document: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  documentTitle: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },
  read: {
    fontSize: 14,
    color: colors.primary,
  },
  reader: {
    flex: 1,
    backgroundColor: colors.background,
  },
  readerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  readerTitle: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.secondary,
    marginRight: 12,
  },
  readerBody: {
    padding: 24,
  },
  version: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 12,
  },
  body: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.text,
    marginBottom: 16,
  },
});
