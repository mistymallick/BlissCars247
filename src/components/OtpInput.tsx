import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Text } from './Text';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

type Props = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
};

// One hidden input drives the row of boxes, so paste and SMS autofill work.
export function OtpInput({ value, onChange, length = 6 }: Props) {
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const activeIndex = Math.min(value.length, length - 1);

  return (
    <Pressable
      accessibilityLabel="One-time code"
      onPress={() => inputRef.current?.focus()}
      style={styles.row}
    >
      {Array.from({ length }, (_, index) => (
        <View
          key={index}
          style={[
            styles.box,
            focused && index === activeIndex && styles.boxActive,
          ]}
        >
          <Text style={styles.digit}>{value[index] ?? ''}</Text>
        </View>
      ))}
      <TextInput
        ref={inputRef}
        autoFocus
        autoComplete="sms-otp"
        caretHidden
        keyboardType="number-pad"
        maxLength={length}
        textContentType="oneTimeCode"
        value={value}
        onChangeText={text => onChange(text.replace(/\D/g, ''))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={styles.hiddenInput}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  box: {
    width: 46,
    height: 56,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: {
    borderColor: colors.secondary,
  },
  digit: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.text,
  },
  hiddenInput: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    opacity: 0,
  },
});
