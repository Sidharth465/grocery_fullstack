import { useEffect } from 'react';
import { Alert, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, EmptyState, Loading, QuantityStepper, Screen } from '@/src/components/ui';
import { useCartStore } from '@/src/store/cartStore';
import { colors, spacing, type } from '@/src/theme';

export default function CartScreen() {
  const { cart, loading, fetch, update, remove } = useCartStore();

  useEffect(() => {
    fetch().catch((e) => Alert.alert('Cart unavailable', e.message));
  }, [fetch]);

  if (loading && !cart) return <Loading />;

  const items = cart?.items ?? [];
  const total =
    cart?.subtotal ??
    items.reduce((sum, item) => sum + (item.lineTotal ?? (item.unitPrice ?? 0) * item.quantity), 0);

  if (!items.length) {
    return (
      <Screen>
        <EmptyState
          title="Your cart is waiting"
          detail="Add a few fresh finds and they’ll show up here."
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        data={items}
        keyExtractor={(item) => item.productId}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const image = item.imageUrl ?? item.images?.[0];
          return (
            <View style={styles.item}>
              <View style={styles.thumb}>
                {image ? (
                  <Image source={{ uri: image }} style={styles.thumbImage} resizeMode="cover" />
                ) : (
                  <Text style={styles.thumbText}>{(item.name ?? 'G').slice(0, 1)}</Text>
                )}
              </View>
              <View style={styles.info}>
                <Text style={styles.name}>{item.name ?? item.sku}</Text>
                <Text style={styles.price}>₹{Number(item.unitPrice ?? 0).toFixed(0)}</Text>
                <QuantityStepper
                  value={item.quantity}
                  onChange={(qty) =>
                    (qty
                      ? update(item.productId, qty)
                      : remove(item.productId)
                    ).catch((e) => Alert.alert('Cart update failed', e.message))
                  }
                />
              </View>
              <Pressable onPress={() => remove(item.productId).catch(() => undefined)}>
                <Text style={styles.remove}>×</Text>
              </Pressable>
            </View>
          );
        }}
        ListFooterComponent={
          <View style={styles.footer}>
            <View style={styles.total}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>₹{Number(total).toFixed(0)}</Text>
            </View>
            <Button title="Continue to checkout" onPress={() => router.push('/checkout')} />
          </View>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.md, paddingTop: 45, gap: 12 },
  item: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 10,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: '#E1EBDD',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumbImage: { width: '100%', height: '100%' },
  thumbText: { fontFamily: type.display, fontSize: 28, color: colors.forest },
  info: { flex: 1, gap: 5 },
  name: { fontFamily: type.medium, color: colors.ink, fontSize: 16 },
  price: { fontFamily: type.bold, color: colors.forest },
  remove: { fontSize: 28, color: colors.muted, paddingHorizontal: 6 },
  footer: { paddingVertical: 25, gap: 16 },
  total: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontFamily: type.display, fontSize: 24, color: colors.ink },
  totalValue: { fontFamily: type.display, fontSize: 24, color: colors.forest },
});
