import React from 'react';
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { colors, radius, spacing } from '../theme';

export const Card: React.FC<{ children: React.ReactNode; style?: ViewStyle }> = ({
  children,
  style,
}) => <View style={[styles.card, style]}>{children}</View>;

export const Badge: React.FC<{ label: string; color?: string }> = ({
  label,
  color = colors.primary,
}) => (
  <View style={[styles.badge, { backgroundColor: color + '1A', borderColor: color + '40' }]}>
    <Text style={[styles.badgeText, { color }]}>{label}</Text>
  </View>
);

export const Button: React.FC<{
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'danger';
  style?: ViewStyle;
}> = ({ title, onPress, variant = 'primary', style }) => {
  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[
        styles.btn,
        isPrimary && { backgroundColor: colors.primary },
        isDanger && { backgroundColor: colors.danger },
        variant === 'outline' && styles.btnOutline,
        style,
      ]}
    >
      <Text
        style={[
          styles.btnText,
          variant === 'outline' && { color: colors.primary },
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
};

export const Field: React.FC<
  { label: string } & TextInputProps
> = ({ label, style, ...props }) => (
  <View style={{ marginBottom: spacing.lg }}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      placeholderTextColor={colors.textMuted}
      style={[styles.input, style]}
      {...props}
    />
  </View>
);

// A horizontally scrolling set of selectable chips (for service type,
// recurrence, status, customer type, etc.).
export const ChipSelect: React.FC<{
  label: string;
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
  colorFor?: (v: string) => string;
}> = ({ label, options, value, onChange, colorFor }) => (
  <View style={{ marginBottom: spacing.lg }}>
    <Text style={styles.label}>{label}</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {options.map((opt) => {
        const active = opt === value;
        const c = colorFor ? colorFor(opt) : colors.primary;
        return (
          <TouchableOpacity
            key={opt}
            onPress={() => onChange(opt)}
            activeOpacity={0.8}
            style={[
              styles.chip,
              active && { backgroundColor: c, borderColor: c },
            ]}
          >
            <Text style={[styles.chipText, active && { color: '#fff' }]}>
              {opt}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  </View>
);

export const Empty: React.FC<{ title: string; subtitle?: string }> = ({
  title,
  subtitle,
}) => (
  <View style={styles.empty}>
    <Text style={styles.emptyTitle}>{title}</Text>
    {subtitle ? <Text style={styles.emptySub}>{subtitle}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 3,
  },
  badgeText: { fontSize: 12, fontWeight: '700' },
  btn: {
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    marginRight: spacing.sm,
  },
  chipText: { color: colors.text, fontWeight: '600', fontSize: 14 },
  empty: { alignItems: 'center', padding: spacing.xxl },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  emptySub: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});
