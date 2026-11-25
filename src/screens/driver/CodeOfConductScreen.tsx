import React from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '../../components/Text';
import { AuthHeading } from '../../components/AuthHeading';
import { MenuRow } from '../../components/MenuRow';
import { Notice } from '../../components/Notice';
import { Screen } from '../../components/Screen';
import { SectionTitle } from '../../components/SectionTitle';
import {
  CODE_OF_CONDUCT,
  IMMEDIATE_TERMINATION,
} from '../../config/codeOfConduct';
import { useDriverApp } from '../../driver/DriverAppContext';
import type { DriverAppScreenProps } from '../../navigation/types';
import { colors } from '../../theme/colors';
import { formatDate } from '../../utils/date';

export function CodeOfConductScreen({
  navigation,
}: DriverAppScreenProps<'CodeOfConduct'>) {
  const { driver } = useDriverApp();

  return (
    <Screen onBack={() => navigation.goBack()}>
      <AuthHeading
        title="Code of conduct"
        subtitle={`You signed this on ${formatDate(
          driver.joinedOn,
        )}. Breaking it leads to the discipline steps.`}
      />
      {CODE_OF_CONDUCT.map(section => (
        <React.Fragment key={section.title}>
          <SectionTitle title={section.title} />
          <Text style={styles.body}>{section.body}</Text>
        </React.Fragment>
      ))}
      <Notice tone="error">{IMMEDIATE_TERMINATION}</Notice>
      <MenuRow
        label="Discipline steps and appeals"
        onPress={() => navigation.navigate('Warnings')}
        last
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    marginTop: -6,
    marginBottom: 8,
    fontSize: 14,
    lineHeight: 21,
    color: colors.text,
  },
});
