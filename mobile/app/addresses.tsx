import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, EmptyState, Screen } from '@/src/components/ui';
import { AddressForm } from '@/src/components/AddressForm';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import { useAddressStore, type SavedAddress } from '@/src/store/addressStore';
import { useAuthStore } from '@/src/store/authStore';
import { colors, spacing, type } from '@/src/theme';

export default function AddressesScreen() {
  const user = useAuthStore((s) => s.user);
  const hydrate = useAddressStore((s) => s.hydrate);
  const hydrated = useAddressStore((s) => s.hydrated);
  const addresses = useAddressStore((s) => s.addresses);
  const add = useAddressStore((s) => s.add);
  const update = useAddressStore((s) => s.update);
  const remove = useAddressStore((s) => s.remove);
  const setDefault = useAddressStore((s) => s.setDefault);
  const [mode, setMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editing, setEditing] = useState<SavedAddress | null>(null);

  useEffect(() => {
    if (!hydrated) void hydrate();
  }, [hydrate, hydrated]);

  if (mode === 'add' || mode === 'edit') {
    return (
      <Screen>
        <ScreenHeader
          title={mode === 'edit' ? 'Edit address' : 'New address'}
          onBack={() => {
            setMode('list');
            setEditing(null);
          }}
        />
        <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
          <AddressForm
            initial={
              editing ?? {
                name: user ? `${user.firstName} ${user.lastName}`.trim() : '',
                phone: user?.phone ?? '',
                label: 'Home',
                isDefault: addresses.length === 0,
              }
            }
            submitLabel={mode === 'edit' ? 'Update address' : 'Save address'}
            onSubmit={async (value) => {
              if (mode === 'edit' && editing) {
                await update(editing.id, value);
              } else {
                await add(value);
              }
              setMode('list');
              setEditing(null);
            }}
          />
        </ScrollView>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader
        title="Saved addresses"
        subtitle="Manage Home / Work for faster checkout"
      />
      <ScrollView contentContainerStyle={styles.page}>
        {!addresses.length ? (
          <EmptyState
            title="No addresses yet"
            detail="Add one once — we’ll reuse it on every order."
          />
        ) : (
          addresses.map((item) => (
            <View key={item.id} style={styles.card}>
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
              <View style={styles.actions}>
                {!item.isDefault ? (
                  <Pressable onPress={() => setDefault(item.id)}>
                    <Text style={styles.action}>Make default</Text>
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={() => {
                    setEditing(item);
                    setMode('edit');
                  }}
                >
                  <Text style={styles.action}>Edit</Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    Alert.alert('Remove address?', 'You can add it again later.', [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Remove',
                        style: 'destructive',
                        onPress: () => void remove(item.id),
                      },
                    ])
                  }
                >
                  <Text style={[styles.action, styles.danger]}>Remove</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}

        <Button title="Add new address" onPress={() => setMode('add')} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { padding: spacing.md, gap: 14, paddingBottom: 40 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontFamily: type.bold, color: colors.forest },
  badge: {
    fontFamily: type.medium,
    fontSize: 11,
    color: colors.forest,
    backgroundColor: colors.lime,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 99,
    overflow: 'hidden',
  },
  name: { fontFamily: type.medium, color: colors.ink, fontSize: 16 },
  lines: { fontFamily: type.body, color: colors.muted, lineHeight: 20 },
  phone: { fontFamily: type.medium, color: colors.ink, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 16, marginTop: 10 },
  action: { fontFamily: type.bold, color: colors.forest },
  danger: { color: colors.danger },
});
