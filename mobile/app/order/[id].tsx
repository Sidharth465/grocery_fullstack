import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { cancelOrder, order } from '@/src/api/orders';
import type { Order } from '@/src/api/types';
import { Button, Loading, Screen } from '@/src/components/ui';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import { colors, spacing, type } from '@/src/theme';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [data, setData] = useState<Order>();

  useEffect(() => {
    if (!id) return;
    order(id)
      .then(setData)
      .catch((e) => Alert.alert('Order unavailable', e.message));
  }, [id]);

  if (!data) {
    return (
      <Screen>
        <ScreenHeader title="Order details" />
        <Loading />
      </Screen>
    );
  }

  const canCancel = ['PLACED', 'CONFIRMED'].includes(data.status);

  return (
    <Screen>
      <ScreenHeader
        title="Order details"
        subtitle={data.orderNumber ?? data.id}
      />
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.status}>
          <Text style={styles.statusText}>{data.status.replace(/_/g, ' ')}</Text>
          <Text style={styles.id}>{data.orderNumber ?? data.id}</Text>
        </View>

        <Text style={styles.heading}>Items</Text>
        {data.items.map((item) => (
          <View key={`${item.productId}-${item.sku}`} style={styles.row}>
            <Text style={styles.item}>
              {item.quantity} × {item.name}
            </Text>
            <Text style={styles.item}>₹{Number(item.lineTotal).toFixed(0)}</Text>
          </View>
        ))}

        <View style={styles.row}>
          <Text style={styles.heading}>Total</Text>
          <Text style={styles.heading}>₹{Number(data.totals?.grandTotal ?? 0).toFixed(0)}</Text>
        </View>

        <Text style={styles.heading}>Delivery address</Text>
        <Text style={styles.address}>
          {data.deliveryAddress?.name}
          {'\n'}
          {data.deliveryAddress?.line1}
          {data.deliveryAddress?.line2 ? `\n${data.deliveryAddress.line2}` : ''}
          {'\n'}
          {data.deliveryAddress?.city}, {data.deliveryAddress?.state}{' '}
          {data.deliveryAddress?.postalCode}
        </Text>

        {canCancel ? (
          <Button
            title="Cancel order"
            kind="ghost"
            onPress={() =>
              cancelOrder(data.id)
                .then(setData)
                .catch((e) => Alert.alert('Unable to cancel', e.message))
            }
          />
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { padding: spacing.lg, gap: 15 },
  status: { backgroundColor: '#E8F3D1', borderRadius: 16, padding: 18, gap: 5 },
  statusText: { fontFamily: type.bold, textTransform: 'capitalize', color: colors.forest },
  id: { fontFamily: type.body, color: colors.muted },
  heading: { fontFamily: type.display, fontSize: 21, color: colors.ink, marginTop: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  item: { fontFamily: type.body, color: colors.ink },
  address: { fontFamily: type.body, color: colors.muted, lineHeight: 22 },
});
