// Shared presentational bits: header, buttons, cards, banners.
// No business logic here — screens own data.
import React from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { colors, s, type } from '../theme';
import { useApp } from '../store';

export function ScreenHeader({ title, onBack }: { title: string; onBack?: () => void }) {
  const { goBack } = useApp();
  const back = onBack ?? goBack;
  return (
    <View style={[s.rowBetween, { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 }]}>
      <TouchableOpacity
        onPress={back}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={8}
        style={{ padding: 8, marginLeft: -8 }}
      >
        <Text style={{ fontSize: 17, color: colors.hotPinkDark, fontWeight: '700' }}>‹ Back</Text>
      </TouchableOpacity>
      <Text style={type.h2}>{title}</Text>
      <View style={{ width: 52 }} />
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  danger,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      hitSlop={6}
      activeOpacity={0.82}
      style={[danger ? s.dangerButton : s.primaryButton, disabled ? s.disabledButton : null, { marginTop: 12 }]}
    >
      <Text style={s.primaryButtonText}>{label}</Text>
    </TouchableOpacity>
  );
}

export function SecondaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      hitSlop={6}
      activeOpacity={0.82}
      style={[s.secondaryButton, disabled ? s.disabledButton : null, { marginTop: 12 }]}
    >
      <Text style={s.secondaryButtonText}>{label}</Text>
    </TouchableOpacity>
  );
}

/** Banner shown whenever the catalog is the seed fallback, not live API data. */
export function SeedBanner() {
  const { usingSeedFallback, apiConnection, apiError } = useApp();
  if (!usingSeedFallback) return null;
  const schemaMissing = apiConnection === 'schema-missing';
  return (
    <View
      accessibilityLabel={[
        schemaMissing
          ? 'Staging database setup is incomplete'
          : 'Staging preview: the live shop API is unavailable',
        apiError ? `Connection detail: ${apiError}` : null,
      ].filter(Boolean).join('. ')}
      style={{
        backgroundColor: colors.blush,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
      }}
    >
      <Text style={{ fontSize: 14, color: colors.inkSoft }}>
        {schemaMissing
          ? 'Staging database setup is incomplete — showing the approved seed catalog until the schema is migrated.'
          : 'Staging preview — showing the approved seed catalog while the shop API is unreachable. Prices shown are only the ones Dana has approved.'}
      </Text>
    </View>
  );
}

export function Loading({ label }: { label?: string }) {
  return (
    <View style={s.center}>
      <ActivityIndicator size="large" color={colors.hotPink} />
      <Text style={[type.small, { marginTop: 12 }]}>{label ?? 'Loading…'}</Text>
    </View>
  );
}

export function Empty({ label }: { label: string }) {
  return (
    <View style={[s.center, { paddingVertical: 32 }]}>
      <Text style={s.emptyText}>{label}</Text>
    </View>
  );
}

export function ScrollScreen({
  children,
  header,
}: {
  children: React.ReactNode;
  header?: React.ReactNode;
}) {
  const { width } = useWindowDimensions();
  const contentMaxWidth = width >= 1100 ? 1080 : width >= 700 ? 900 : undefined;
  return (
    <View style={s.screen}>
      {header}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
      >
        <ScrollView
          style={s.scroll}
          contentContainerStyle={[
            s.pad,
            {
              width: '100%',
              maxWidth: contentMaxWidth,
              alignSelf: 'center',
              paddingBottom: 48,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
