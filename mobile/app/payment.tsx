import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { checkout } from '@/src/api/orders';
import type { Address } from '@/src/api/types';
import { Button, Screen } from '@/src/components/ui';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import {
  scheduleOrderNotification,
  sendExpoPushToSelf,
} from '@/src/lib/notifications';
import { useAuthStore } from '@/src/store/authStore';
import { useCartStore } from '@/src/store/cartStore';
import { colors, spacing, type } from '@/src/theme';

const METHODS = [
  { id: 'cod', label: 'Cash on delivery' },
  { id: 'upi', label: 'UPI (demo)' },
  { id: 'card', label: 'Card (demo)' },
] as const;

export default function PaymentScreen() {
  const { address } = useLocalSearchParams<{ address: string }>();
  const [method, setMethod] = useState<(typeof METHODS)[number]['id']>('cod');
  const [loading, setLoading] = useState(false);
  const clear = useCartStore((s) => s.clear);
  const pushToken = useAuthStore((s) => s.pushToken);

  const submit = async () => {
    if (!address) {
      Alert.alert('Missing address', 'Go back and enter delivery details.');
      return;
    }
    try {
      setLoading(true);
      if (method !== 'cod') {
        await new Promise((resolve) => setTimeout(resolve, 900));
      }
      const deliveryAddress = JSON.parse(address) as Address;
      const order = await checkout(deliveryAddress);
      await clear();
      await scheduleOrderNotification(order.id, order.orderNumber);
      if (pushToken) {
        await sendExpoPushToSelf(
          pushToken,
          'Order confirmed',
          `Order ${order.orderNumber ?? order.id} is placed.`,
          `grocery://order/${order.id}`,
        ).catch(() => undefined);
      }
      router.replace(`/order/${order.id}`);
    } catch (e) {
      Alert.alert('Checkout failed', e instanceof Error ? e.message : 'Try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen style={styles.page}>
      <ScreenHeader
        title="Payment"
        subtitle="Demo checkout only — no real money is charged"
      />
      <View style={styles.body}>
        {METHODS.map((item) => (
          <Pressable
            key={item.id}
            style={[styles.option, method === item.id && styles.selected]}
            onPress={() => setMethod(item.id)}
          >
            <Text style={styles.optionText}>
              {method === item.id ? '●' : '○'}  {item.label}
            </Text>
          </Pressable>
        ))}
        <View style={{ flex: 1 }} />
        <Button
          title={method === 'cod' ? 'Place order' : 'Pay securely (demo)'}
          onPress={submit}
          loading={loading}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  body: { flex: 1, padding: spacing.lg, gap: 14 },
  option: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selected: { borderColor: colors.forest, backgroundColor: '#E8F3D1' },
  optionText: { fontFamily: type.medium, color: colors.ink, fontSize: 16 },
});
