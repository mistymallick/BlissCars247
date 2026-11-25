import React, { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Text';
import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { formatDate, parseDate, toDdMmYyyy } from '../utils/date';
import { fonts } from '../theme/typography';

type Props = {
  label: string;
  // DD/MM/YYYY, or '' until a date is chosen.
  value: string;
  onChange: (value: string) => void;
  error?: string;
  minimumDate?: Date;
  maximumDate?: Date;
  // Where the picker opens when nothing is chosen yet.
  initialDate?: Date;
  placeholder?: string;
};

const clamp = (date: Date, min?: Date, max?: Date) => {
  if (min && date < min) {
    return min;
  }
  if (max && date > max) {
    return max;
  }
  return date;
};

// Opens the platform date picker: the system dialog on Android, and a bottom
// sheet with the wheel picker on iOS.
export function DateField({
  label,
  value,
  onChange,
  error,
  minimumDate,
  maximumDate,
  initialDate,
  placeholder = 'Select date',
}: Props) {
  const insets = useSafeAreaInsets();
  const selected = parseDate(value);
  const start = clamp(
    selected ?? initialDate ?? new Date(),
    minimumDate,
    maximumDate,
  );
  const [pending, setPending] = useState<Date | null>(null);

  const commit = (date: Date) => onChange(toDdMmYyyy(date));

  const open = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: start,
        mode: 'date',
        minimumDate,
        maximumDate,
        onValueChange: (_event, date) => commit(date),
      });
      return;
    }
    setPending(start);
  };

  const done = () => {
    if (pending) {
      commit(pending);
    }
    setPending(null);
  };

  const shown = selected ? formatDate(selected) : placeholder;

  return (
    <View style={styles.wrapper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: selected ? shown : 'Not set' }}
        onPress={open}
        style={[
          styles.box,
          pending !== null && styles.boxFocused,
          !!error && styles.boxError,
        ]}
      >
        <View style={styles.text}>
          <Text style={styles.label}>{label}</Text>
          <Text style={[styles.value, !selected && styles.placeholder]}>
            {shown}
          </Text>
        </View>
        <View style={styles.calendar}>
          <View style={styles.calendarTop} />
        </View>
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {pending !== null ? (
        <Modal
          transparent
          visible
          animationType="slide"
          onRequestClose={() => setPending(null)}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close date picker"
            style={styles.backdrop}
            onPress={() => setPending(null)}
          />
          <View
            style={[
              styles.sheet,
              { paddingBottom: Math.max(insets.bottom, 16) },
            ]}
          >
            <View style={styles.sheetHeader}>
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => setPending(null)}
              >
                <Text style={styles.cancel}>Cancel</Text>
              </Pressable>
              <Text style={styles.sheetTitle}>{label}</Text>
              <Pressable accessibilityRole="button" hitSlop={8} onPress={done}>
                <Text style={styles.done}>Done</Text>
              </Pressable>
            </View>
            <DateTimePicker
              value={pending}
              mode="date"
              display="spinner"
              themeVariant="light"
              textColor={colors.text}
              minimumDate={minimumDate}
              maximumDate={maximumDate}
              onValueChange={(_event, date) => setPending(date)}
            />
          </View>
        </Modal>
      ) : null}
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
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
  },
  boxFocused: {
    borderColor: colors.secondary,
  },
  boxError: {
    borderColor: colors.error,
  },
  text: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 2,
  },
  value: {
    fontSize: 16,
    color: colors.text,
    minHeight: 26,
    lineHeight: 26,
  },
  placeholder: {
    color: colors.textMuted,
  },
  calendar: {
    width: 18,
    height: 16,
    borderWidth: 2,
    borderColor: colors.secondary,
    borderRadius: 3,
    marginLeft: 12,
  },
  calendarTop: {
    height: 3,
    backgroundColor: colors.secondary,
  },
  error: {
    marginTop: 6,
    marginLeft: 4,
    fontSize: 12,
    color: colors.error,
  },
  backdrop: {
    flex: 1,
    backgroundColor: colors.backdrop,
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  sheetTitle: {
    fontFamily: fonts.display,
    flexShrink: 1,
    marginHorizontal: 12,
    fontSize: 15,
    color: colors.secondary,
    textAlign: 'center',
  },
  cancel: {
    fontSize: 16,
    color: colors.textMuted,
  },
  done: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.primary,
  },
});
