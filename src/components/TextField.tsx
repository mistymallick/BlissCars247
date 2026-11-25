import React, { useState } from 'react';
import {
  type StyleProp,
  StyleSheet,
  TextInput,
  type TextInputProps,
  View,
  type ViewStyle,
} from 'react-native';
import { Text } from './Text';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

type Props = TextInputProps & {
  label: string;
  error?: string;
  // Sizing for the whole field, e.g. when it shares a row.
  containerStyle?: StyleProp<ViewStyle>;
};

export function TextField({
  label,
  error,
  editable = true,
  containerStyle,
  ...input
}: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.wrapper, containerStyle]}>
      <View
        style={[
          styles.box,
          !editable && styles.boxReadOnly,
          focused && styles.boxFocused,
          !!error && styles.boxError,
        ]}
      >
        <Text style={styles.label}>{label}</Text>
        <TextInput
          {...input}
          accessibilityLabel={label}
          editable={editable}
          placeholderTextColor={colors.textMuted}
          underlineColorAndroid="transparent"
          style={styles.input}
          onFocus={e => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            input.onBlur?.(e);
          }}
        />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
  },
  box: {
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: 12,
    backgroundColor: colors.background,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
  },
  boxReadOnly: {
    backgroundColor: colors.surface,
  },
  boxFocused: {
    borderColor: colors.secondary,
  },
  boxError: {
    borderColor: colors.error,
  },
  label: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 2,
  },
  input: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.text,
    padding: 0,
    minHeight: 26,
  },
  error: {
    marginTop: 6,
    marginLeft: 4,
    fontSize: 12,
    color: colors.error,
  },
});
