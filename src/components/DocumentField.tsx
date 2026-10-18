import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import type { PickedImage } from '../utils/pickImage';

type Props = {
  label: string;
  hint?: string;
  image?: PickedImage;
  error?: string;
  onPick: () => void;
};

export function DocumentField({ label, hint, image, error, onPick }: Props) {
  const action = image ? 'Replace' : 'Upload';

  return (
    <View style={styles.wrapper}>
      <View style={[styles.box, !!error && styles.boxError]}>
        {image ? (
          <Image
            accessibilityIgnoresInvertColors
            source={{ uri: image.uri }}
            style={styles.thumb}
          />
        ) : (
          <View style={[styles.thumb, styles.thumbEmpty]} />
        )}
        <View style={styles.text}>
          <Text style={styles.label}>{label}</Text>
          {image ? (
            <Text style={[styles.hint, styles.added]}>Photo added</Text>
          ) : (
            <Text style={styles.hint}>
              {hint ?? 'Clear photo, all corners'}
            </Text>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${action} ${label}`}
          hitSlop={8}
          onPress={onPick}
          style={styles.action}
        >
          <Text style={styles.actionText}>{action}</Text>
        </Pressable>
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
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: 12,
    backgroundColor: colors.background,
    padding: 10,
  },
  boxError: {
    borderColor: colors.error,
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 8,
    marginRight: 12,
  },
  thumbEmpty: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  text: {
    flex: 1,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  hint: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  added: {
    color: colors.success,
  },
  action: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  error: {
    marginTop: 6,
    marginLeft: 4,
    fontSize: 12,
    color: colors.error,
  },
});
