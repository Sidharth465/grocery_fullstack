import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { orders } from '@/src/api/orders';
import type { Order } from '@/src/api/types';
import { EmptyState, Screen } from '@/src/components/ui';
import { colors, spacing, type } from '@/src/theme';

export default function OrdersScreen() {
  const [data, setData] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setData(await orders());
    } catch (e) {
      Alert.alert('Orders unavailable', e instanceof Error ? e.message : 'Try again');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Screen>
      <FlatList
        data={data}
        keyExtractor={(order) => order.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        ListHeaderComponent={<Text style={styles.title}>Your orders</Text>}
        ListEmptyComponent={
          !loading ? (
            <EmptyState title="No orders yet" detail="When you check out, you can follow it here." />
          ) : null
        }
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => router.push(`/order/${item.id}`)}>
            <Text style={styles.id}>{item.orderNumber ?? `Order #${item.id.slice(-6)}`}</Text>
            <Text style={styles.status}>{item.status.replace(/_/g, ' ')}</Text>
            <Text style={styles.meta}>
              ₹{Number(item.totals?.grandTotal ?? 0).toFixed(0)}
              {item.createdAt ? ` · ${new Date(item.createdAt).toLocaleDateString()}` : ''}
            </Text>
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.md, paddingTop: 50, gap: 10 },
  title: { fontFamily: type.display, fontSize: 32, color: colors.ink, marginBottom: 12 },
  card: { backgroundColor: colors.white, borderRadius: 16, padding: 18, gap: 5 },
  id: { fontFamily: type.bold, color: colors.ink },
  status: { fontFamily: type.medium, color: colors.forest, textTransform: 'capitalize' },
  meta: { fontFamily: type.body, color: colors.muted },
});
