import { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { products } from '@/src/api/products';
import type { Product } from '@/src/api/types';
import { ProductCard, Screen, TextInput } from '@/src/components/ui';
import { useCartStore } from '@/src/store/cartStore';
import { colors, spacing, type } from '@/src/theme';

export default function SearchScreen() {
  const [q, setQ] = useState('');
  const [items, setItems] = useState<Product[]>([]);
  const add = useCartStore((s) => s.add);

  useEffect(() => {
    const t = setTimeout(() => {
      products({ q, limit: 30 })
        .then(setItems)
        .catch((e) => Alert.alert('Search failed', e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <Screen>
      <FlatList
        data={items}
        keyExtractor={(x) => x.id}
        numColumns={2}
        columnWrapperStyle={styles.grid}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            <Text style={styles.title}>Find fresh things</Text>
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Search apples, pasta, herbs…"
            />
            <Text style={styles.results}>{q ? 'Results' : 'Browse all products'}</Text>
          </>
        }
        renderItem={({ item }) => (
          <ProductCard
            item={item}
            onPress={() => router.push(`/(tabs)/search/${item.id}`)}
            onAdd={() =>
              add(item.id).catch((e) => Alert.alert('Cart update failed', e.message))
            }
          />
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.md, paddingTop: 50, paddingBottom: 100 },
  title: { fontFamily: type.display, color: colors.ink, fontSize: 31, marginBottom: 20 },
  results: { fontFamily: type.medium, color: colors.muted, marginVertical: 20 },
  grid: { justifyContent: 'space-between', marginBottom: 12 },
});
