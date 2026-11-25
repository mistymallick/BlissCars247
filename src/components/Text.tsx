import React from 'react';
import { StyleSheet, Text as NativeText, type TextProps } from 'react-native';
import { fonts } from '../theme/typography';

// React Native's Text, set to the brand body font. A style passed in can
// still set its own fontFamily, such as fonts.display for headings.
export function Text({ style, ...props }: TextProps) {
  return <NativeText {...props} style={[styles.base, style]} />;
}

const styles = StyleSheet.create({
  base: {
    fontFamily: fonts.body,
  },
});
