import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Text';
import {
  autocompletePlaces,
  newSessionToken,
  type Place,
  type PlaceSuggestion,
  placeDetails,
} from '../services/googleMaps';
import { colors } from '../theme/colors';
import { TextField } from './TextField';

const MIN_QUERY_LENGTH = 3;
const DEBOUNCE_MS = 300;

type Props = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  // Called with the chosen place and its coordinates. Without it, choosing a
  // suggestion only fills in the text and skips the details lookup.
  onSelectPlace?: (place: Place, text: string) => void;
  error?: string;
  placeholder?: string;
  hint?: string;
  multiline?: boolean;
};

// A text field with Google Places suggestions. Typing stays free-form, so a
// house number Google does not know can still be added after choosing.
export function PlaceField({
  label,
  value,
  onChangeText,
  onSelectPlace,
  error,
  placeholder,
  hint,
  multiline,
}: Props) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [failed, setFailed] = useState(false);
  const session = useRef<string | null>(null);
  const chosen = useRef<string | null>(null);
  const latest = useRef(0);

  useEffect(() => {
    const input = query.trim();
    const request = ++latest.current;
    if (input.length < MIN_QUERY_LENGTH) {
      setSuggestions([]);
      return undefined;
    }
    const timer = setTimeout(() => {
      if (!session.current) {
        session.current = newSessionToken();
      }
      autocompletePlaces(input, session.current)
        .then(results => {
          if (request === latest.current) {
            setSuggestions(results);
            setFailed(false);
          }
        })
        .catch(() => {
          if (request === latest.current) {
            setSuggestions([]);
            setFailed(true);
          }
        });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const change = (text: string) => {
    onChangeText(text);
    // Adding a house number around a chosen place should not search again.
    setQuery(chosen.current && text.includes(chosen.current) ? '' : text);
  };

  const choose = async (suggestion: PlaceSuggestion) => {
    chosen.current = suggestion.description;
    setQuery('');
    setSuggestions([]);
    onChangeText(suggestion.description);

    const token = session.current;
    session.current = null;
    if (!onSelectPlace || !token) {
      return;
    }
    try {
      const place = await placeDetails(suggestion.placeId, token);
      if (place) {
        onSelectPlace(place, suggestion.description);
      }
    } catch {
      // The typed text still stands; coordinates are a bonus.
    }
  };

  return (
    <View>
      <TextField
        label={label}
        value={value}
        error={error}
        placeholder={placeholder}
        multiline={multiline}
        autoCapitalize="words"
        autoCorrect={false}
        onChangeText={change}
      />
      {suggestions.length > 0 ? (
        <View style={styles.list}>
          {suggestions.map(suggestion => (
            <Pressable
              key={suggestion.placeId}
              accessibilityRole="button"
              accessibilityLabel={suggestion.description}
              onPress={() => choose(suggestion)}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <Text style={styles.title}>{suggestion.title}</Text>
              {suggestion.subtitle ? (
                <Text style={styles.subtitle}>{suggestion.subtitle}</Text>
              ) : null}
            </Pressable>
          ))}
          <Text style={styles.attribution}>Powered by Google</Text>
        </View>
      ) : null}
      {failed ? (
        <Text style={styles.hint}>
          Suggestions are unavailable right now. You can keep typing.
        </Text>
      ) : hint && !error && suggestions.length === 0 ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    marginTop: -6,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: 12,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  row: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  pressed: {
    backgroundColor: colors.surface,
  },
  title: {
    fontSize: 15,
    color: colors.text,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
  },
  attribution: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    textAlign: 'right',
    fontSize: 11,
    color: colors.textMuted,
  },
  hint: {
    marginTop: -6,
    marginBottom: 12,
    marginLeft: 4,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
});
