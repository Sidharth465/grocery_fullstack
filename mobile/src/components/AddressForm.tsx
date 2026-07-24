import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Address } from '@/src/api/types';
import { Button, TextInput } from '@/src/components/ui';
import { SelectField } from '@/src/components/SelectField';
import {
  ADDRESS_LABELS,
  INDIAN_STATES,
  citiesForState,
} from '@/src/data/indiaLocations';
import { colors, type } from '@/src/theme';

export type AddressFormValue = Address & { label: string; isDefault?: boolean };

type Props = {
  initial?: Partial<AddressFormValue>;
  submitLabel?: string;
  onSubmit: (value: AddressFormValue) => void | Promise<void>;
};

export function AddressForm({
  initial,
  submitLabel = 'Save address',
  onSubmit,
}: Props) {
  const [v, setV] = useState<AddressFormValue>({
    label: initial?.label ?? 'Home',
    name: initial?.name ?? '',
    phone: initial?.phone ?? '',
    line1: initial?.line1 ?? '',
    line2: initial?.line2 ?? '',
    city: initial?.city ?? '',
    state: initial?.state ?? '',
    postalCode: initial?.postalCode ?? '',
    country: initial?.country ?? 'IN',
    isDefault: initial?.isDefault ?? false,
  });
  const [loading, setLoading] = useState(false);
  const [customCity, setCustomCity] = useState(false);

  const cities = useMemo(() => citiesForState(v.state), [v.state]);

  useEffect(() => {
    if (!v.state) return;
    if (v.city && !cities.includes(v.city) && v.city !== 'Other') {
      setCustomCity(true);
    }
  }, [v.state, v.city, cities]);

  const set = <K extends keyof AddressFormValue>(key: K) => (x: AddressFormValue[K]) =>
    setV((prev) => ({ ...prev, [key]: x }));

  const save = async () => {
    if (!v.name || !v.phone || !v.line1 || !v.city || !v.state || !v.postalCode) {
      Alert.alert('Almost there', 'Please fill all required fields.');
      return;
    }
    if (!/^\d{6}$/.test(v.postalCode.trim())) {
      Alert.alert('Postal code', 'Enter a valid 6-digit Indian PIN code.');
      return;
    }
    try {
      setLoading(true);
      await onSubmit({
        ...v,
        city: v.city === 'Other' ? v.city : v.city,
        postalCode: v.postalCode.trim(),
        phone: v.phone.trim(),
        country: 'IN',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.form}>
      <Text style={styles.section}>Address type</Text>
      <View style={styles.chips}>
        {ADDRESS_LABELS.map((label) => (
          <Pressable
            key={label}
            style={[styles.chip, v.label === label && styles.chipOn]}
            onPress={() => setV((p) => ({ ...p, label }))}
          >
            <Text style={styles.chipText}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <TextInput label="Full name" value={v.name} onChangeText={set('name')} />
      <TextInput
        label="Phone"
        value={v.phone}
        onChangeText={set('phone')}
        keyboardType="phone-pad"
      />
      <TextInput
        label="House / Flat / Building"
        value={v.line1}
        onChangeText={set('line1')}
        placeholder="e.g. 12B, Green Heights"
      />
      <TextInput
        label="Area / Landmark (optional)"
        value={v.line2 ?? ''}
        onChangeText={set('line2')}
      />

      <SelectField
        label="State"
        value={v.state}
        placeholder="Select state"
        options={[...INDIAN_STATES]}
        onChange={(state) => {
          setCustomCity(false);
          setV((p) => ({ ...p, state, city: '' }));
        }}
      />

      <SelectField
        label="City"
        value={customCity ? 'Other' : v.city}
        placeholder={v.state ? 'Select city' : 'Select state first'}
        options={cities}
        disabled={!v.state}
        onChange={(city) => {
          if (city === 'Other') {
            setCustomCity(true);
            setV((p) => ({ ...p, city: '' }));
          } else {
            setCustomCity(false);
            setV((p) => ({ ...p, city }));
          }
        }}
      />

      {customCity ? (
        <TextInput
          label="Enter city"
          value={v.city}
          onChangeText={set('city')}
          placeholder="Your city"
        />
      ) : null}

      <TextInput
        label="PIN code"
        value={v.postalCode}
        onChangeText={set('postalCode')}
        keyboardType="number-pad"
        maxLength={6}
      />

      <Pressable
        style={styles.defaultRow}
        onPress={() => setV((p) => ({ ...p, isDefault: !p.isDefault }))}
      >
        <View style={[styles.check, v.isDefault && styles.checkOn]}>
          {v.isDefault ? <Text style={styles.checkMark}>✓</Text> : null}
        </View>
        <Text style={styles.defaultText}>Set as default delivery address</Text>
      </Pressable>

      <Button title={submitLabel} onPress={save} loading={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 14 },
  section: { fontFamily: type.medium, color: colors.ink },
  chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 99,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: colors.white,
  },
  chipOn: { backgroundColor: colors.lime, borderColor: colors.lime },
  chipText: { fontFamily: type.medium, color: colors.ink },
  defaultRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  check: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.forest },
  checkMark: { color: colors.white, fontSize: 13, fontFamily: type.bold },
  defaultText: { fontFamily: type.body, color: colors.ink, flex: 1 },
});
