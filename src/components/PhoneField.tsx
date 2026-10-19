import React from 'react';
import { StyleSheet, View } from 'react-native';
import { PK_COUNTRY_CODE } from '../utils/phone';
import { TextField } from './TextField';

type Props = Omit<React.ComponentProps<typeof TextField>, 'label'> & {
  label?: string;
};

// The fixed +92 country code beside a Pakistani mobile number. The number may
// still be typed with its leading 0.
export function PhoneField({ label = 'Mobile number', ...input }: Props) {
  return (
    <View style={styles.row}>
      <TextField
        label="Code"
        value={PK_COUNTRY_CODE}
        editable={false}
        containerStyle={styles.code}
      />
      <TextField
        label={label}
        placeholder="3XX XXX XXXX"
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        maxLength={16}
        {...input}
        containerStyle={styles.number}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  code: {
    width: 76,
  },
  number: {
    flex: 1,
  },
});
