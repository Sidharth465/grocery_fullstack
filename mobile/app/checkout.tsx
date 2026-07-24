import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Screen } from '@/src/components/ui';
import { AddressForm } from '@/src/components/AddressForm';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import { useAddressStore, type SavedAddress } from '@/src/store/addressStore';
import { useAuthStore } from '@/src/store/authStore';
import { colors, spacing, type } from '@/src/theme';

function AddressCard({
  item,
  selected,
  onSelect,
}: {
  item: SavedAddress;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <Pressable style={[styles.card, selected && styles.cardOn]} onPress={onSelect}>
      <View style={styles.cardTop}>
        <View style={[styles.radio, selected && styles.radioOn]}>
          {selected ? <View style={styles.radioDot} /> : null}
        </View>
        <View style={styles.cardBody}>
          <View style={styles.row}>
            <Text style={styles.label}>{item.label}</Text>
            {item.isDefault ? <Text style={styles.badge}>Default</Text> : null}
          </View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.lines}>
            {item.line1}
            {item.line2 ? `, ${item.line2}` : ''}
          </Text>
          <Text style={styles.lines}>
            {item.city}, {item.state} {item.postalCode}
          </Text>
          <Text style={styles.phone}>{item.phone}</Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function CheckoutScreen() {
  const user = useAuthStore((s) => s.user);
  const hydrate = useAddressStore((s) => s.hydrate);
  const hydrated = useAddressStore((s) => s.hydrated);
  const addresses = useAddressStore((s) => s.addresses);
  const selectedId = useAddressStore((s) => s.selectedId);
  const select = useAddressStore((s) => s.select);
  const add = useAddressStore((s) => s.add);
  const selected = useAddressStore((s) => s.selected);
  const [mode, setMode] = useState<'list' | 'add'>('list');

  useEffect(() => {
    if (!hydrated) void hydrate();
  }, [hydrate, hydrated]);

  useEffect(() => {
    if (hydrated && addresses.length === 0) setMode('add');
  }, [hydrated, addresses.length]);

  const continueWith = (addr: SavedAddress) => {
    const { id: _id, label: _label, isDefault: _d, ...delivery } = addr;
    router.push({
      pathname: '/payment',
      params: { address: JSON.stringify(delivery) },
    });
  };

  const onContinue = () => {
    const addr = selected();
    if (!addr) {
      Alert.alert('Pick an address', 'Select a delivery address or add a new one.');
      return;
    }
    continueWith(addr);
  };

  return (
    <Screen>
      <ScreenHeader
        title={mode === 'add' ? 'New address' : 'Delivery address'}
        subtitle={
          mode === 'list'
            ? 'Choose where FreshGo should drop your order'
            : undefined
        }
        onBack={
          mode === 'add' && addresses.length > 0
            ? () => setMode('list')
            : undefined
        }
      />
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        {mode === 'list' ? (
          <>
            {addresses.map((item) => (
              <AddressCard
                key={item.id}
                item={item}
                selected={(selectedId ?? selected()?.id) === item.id}
                onSelect={() => select(item.id)}
              />
            ))}
            <Pressable style={styles.addLink} onPress={() => setMode('add')}>
              <Text style={styles.addLinkText}>+ Add new address</Text>
            </Pressable>
            <Button title="Deliver here" onPress={onContinue} />
          </>
        ) : (
          <AddressForm
            initial={{
              name: user ? `${user.firstName} ${user.lastName}`.trim() : '',
              phone: user?.phone ?? '',
              label: 'Home',
              isDefault: addresses.length === 0,
            }}
            submitLabel="Save & continue"
            onSubmit={async (value) => {
              const saved = await add(value);
              continueWith(saved);
            }}
          />
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { padding: spacing.md, gap: 14, paddingBottom: 40 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  cardOn: { borderColor: colors.forest, backgroundColor: '#F3FAEF' },
  cardTop: { flexDirection: 'row', gap: 12 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: colors.forest },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.forest,
  },
  cardBody: { flex: 1, gap: 3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontFamily: type.bold, color: colors.forest },
  badge: {
    fontFamily: type.medium,
    fontSize: 11,
    color: colors.forest,
    backgroundColor: colors.lime,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 99,
  },
  name: { fontFamily: type.medium, color: colors.ink, fontSize: 16 },
  lines: { fontFamily: type.body, color: colors.muted, lineHeight: 20 },
  phone: { fontFamily: type.medium, color: colors.ink, marginTop: 2 },
  addLink: { paddingVertical: 8 },
  addLinkText: { fontFamily: type.bold, color: colors.forest, fontSize: 16 },
});
