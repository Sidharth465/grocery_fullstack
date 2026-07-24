import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { product } from '@/src/api/products';
import type { Product } from '@/src/api/types';
import { Button, Loading, Screen } from '@/src/components/ui';
import { ProductHero } from '@/src/components/ProductHero';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import { getProductPreview } from '@/src/lib/productPreview';
import { useCartStore } from '@/src/store/cartStore';
import { colors, spacing, type } from '@/src/theme';

type Props = {
  id: string;
};

export function ProductDetailScreen({ id }: Props) {
  const [item, setItem] = useState<Product | undefined>(() =>
    id ? getProductPreview(id) : undefined,
  );
  const add = useCartStore((s) => s.add);

  useEffect(() => {
    if (!id) return;
    const cached = getProductPreview(id);
    if (cached) setItem(cached);

    let cancelled = false;
    product(id)
      .then((p) => {
        if (!cancelled) setItem(p);
      })
      .catch((e) => {
        if (!cancelled && !cached) {
          Alert.alert('Product unavailable', e.message);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Shared elements must exist on first paint — never block the whole screen on fetch.
  if (!item) {
    return (
      <Screen>
        <ScreenHeader title="Product" />
        <Loading />
      </Screen>
    );
  }

  const img = item.imageUrl ?? item.images?.[0];

  return (
    <Screen>
      <ScreenHeader title="Product" />
      <ScrollView contentContainerStyle={styles.page}>
        <ProductHero
          productId={item.id}
          uri={img}
          name={item.name}
          size="detail"
          showTitle
        />
        <View style={styles.meta}>
          <Text style={styles.price}>
            ₹{Number(item.price).toFixed(0)}
            {item.unit ? ` / ${item.unit}` : ''}
          </Text>
          <Text style={styles.stock}>
            {item.stock != null
              ? item.stock > 0
                ? `${item.stock} in stock`
                : 'Out of stock'
              : ' '}
          </Text>
          <Text style={styles.desc}>
            {item.description || 'Freshly selected and ready for your kitchen.'}
          </Text>
          <Button
            title="Add to cart"
            onPress={() =>
              add(item.id)
                .then(() => router.push('/(tabs)/cart'))
                .catch((e) => Alert.alert('Cart update failed', e.message))
            }
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { padding: spacing.md, gap: 12, paddingBottom: 40 },
  meta: { gap: 12 },
  price: { fontFamily: type.bold, fontSize: 21, color: colors.forest, marginTop: 4 },
  stock: { fontFamily: type.medium, color: colors.muted },
  desc: {
    fontFamily: type.body,
    color: colors.muted,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 12,
  },
});
