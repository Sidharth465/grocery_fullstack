import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useAddressStore } from '@/src/store/addressStore';
import { colors, type } from '@/src/theme';

/**
 * Amazon-style “Deliver to …” strip for Home.
 * Tapping opens saved addresses so the user can switch default/selected.
 */
export function DeliveryLocationBar() {
  const hydrate = useAddressStore((s) => s.hydrate);
  const hydrated = useAddressStore((s) => s.hydrated);
  const selectedId = useAddressStore((s) => s.selectedId);
  const addresses = useAddressStore((s) => s.addresses);
  const selected = useAddressStore((s) => s.selected);

  useFocusEffect(
    useCallback(() => {
      if (!hydrated) void hydrate();
      else void useAddressStore.getState().refresh().catch(() => undefined);
    }, [hydrate, hydrated]),
  );

  const addr = selected();
  // keep selectedId/addresses in deps so UI updates when store changes
  void selectedId;
  void addresses;

  const line = addr
    ? `${addr.label} · ${addr.line1}${addr.city ? `, ${addr.city}` : ''} ${addr.postalCode ?? ''}`.trim()
    : 'Add a delivery address';

  return (
    <Pressable
      style={styles.bar}
      onPress={() => router.push('/addresses')}
      accessibilityRole="button"
      accessibilityLabel="Change delivery address"
    >
      <Text style={styles.pin}>📍</Text>
      <View style={styles.copy}>
        <Text style={styles.eyebrow}>{addr ? 'Deliver to' : 'Delivery location'}</Text>
        <Text style={styles.line} numberOfLines={1}>
          {line}
        </Text>
      </View>
      <Text style={styles.chevron}>▾</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.forest,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 18,
  },
  pin: { fontSize: 16 },
  copy: { flex: 1, gap: 2 },
  eyebrow: {
    fontFamily: type.medium,
    fontSize: 11,
    color: 'rgba(255,255,255,0.72)',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  line: {
    fontFamily: type.bold,
    fontSize: 14,
    color: colors.white,
  },
  chevron: {
    fontFamily: type.bold,
    color: colors.lime,
    fontSize: 16,
  },
});
