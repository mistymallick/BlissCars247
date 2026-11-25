import React from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { Text } from './Text';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

type Props = {
  children: React.ReactNode;
  title?: string;
  // Right side of the title row, e.g. a status pill.
  aside?: React.ReactNode;
  // Makes the whole card a button, marked with a chevron.
  onPress?: () => void;
  accessibilityLabel?: string;
  tone?: 'default' | 'brand';
  style?: ViewStyle;
};

export function Card({
  children,
  title,
  aside,
  onPress,
  accessibilityLabel,
  tone = 'default',
  style,
}: Props) {
  const brand = tone === 'brand';
  const content = (
    <>
      {title || aside || onPress ? (
        <View style={styles.header}>
          {title ? (
            <Text
              accessibilityRole="header"
              style={[styles.title, brand && styles.titleBrand]}
            >
              {title}
            </Text>
          ) : null}
          <View style={styles.aside}>
            {aside}
            {onPress ? (
              <View style={[styles.chevron, brand && styles.chevronBrand]} />
            ) : null}
          </View>
        </View>
      ) : null}
      {children}
    </>
  );

  if (!onPress) {
    return (
      <View style={[styles.card, brand && styles.cardBrand, style]}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        brand && styles.cardBrand,
        pressed && styles.pressed,
        style,
      ]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: 14,
    backgroundColor: colors.background,
    padding: 16,
    marginBottom: 12,
  },
  cardBrand: {
    borderColor: colors.secondary,
    backgroundColor: colors.secondary,
  },
  pressed: {
    opacity: 0.85,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  title: {
    fontFamily: fonts.display,
    flexShrink: 1,
    fontSize: 15,
    color: colors.secondary,
  },
  titleBrand: {
    color: colors.white,
  },
  aside: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  chevron: {
    width: 8,
    height: 8,
    marginLeft: 10,
    borderRightWidth: 2,
    borderTopWidth: 2,
    borderColor: colors.textMuted,
    transform: [{ rotate: '45deg' }],
  },
  chevronBrand: {
    borderColor: colors.white,
  },
});
