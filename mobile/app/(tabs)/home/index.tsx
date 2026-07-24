import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { categories, products } from '@/src/api/products';
import type { Category, Product } from '@/src/api/types';
import { ProductCard, Screen } from '@/src/components/ui';
import { DeliveryLocationBar } from '@/src/components/DeliveryLocationBar';
import { useCartStore } from '@/src/store/cartStore';
import { colors, spacing, type } from '@/src/theme';

export default function HomeScreen() {
  const [items, setItems] = useState<Product[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [selected, setSelected] = useState<string>();
  const [loading, setLoading] = useState(true);
  const add = useCartStore((s) => s.add);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [p, c] = await Promise.all([
        products({ limit: 30, category: selected }),
        categories(),
      ]);
      setItems(p);
      setCats(c);
    } catch (e) {
      Alert.alert('Could not load groceries', e instanceof Error ? e.message : 'Try again');
    } finally {
      setLoading(false);
    }
  }, [selected]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Screen>
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        numColumns={2}
        columnWrapperStyle={styles.grid}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.forest} />
        }
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <View>
                <Text style={styles.brand}>FreshGo</Text>
                <Text style={styles.hello}>Good groceries, good day.</Text>
              </View>
              <Pressable onPress={() => router.push('/(tabs)/cart')}>
                <Text style={styles.cart}>🛒</Text>
              </Pressable>
            </View>
            <DeliveryLocationBar />
            <Text style={styles.section}>Shop by category</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chips}
            >
              <Pressable
                style={[styles.chip, !selected && styles.chipOn]}
                onPress={() => setSelected(undefined)}
              >
                <Text style={styles.chipText}>All</Text>
              </Pressable>
              {cats.map((c) => (
                <Pressable
                  key={c.id}
                  style={[styles.chip, selected === c.id && styles.chipOn]}
                  onPress={() => setSelected(c.id)}
                >
                  <Text style={styles.chipText}>{c.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <Text style={styles.section}>Picked for your pantry</Text>
          </>
        }
        renderItem={({ item }) => (
          <ProductCard
            item={item}
            onPress={() => router.push(`/(tabs)/home/${item.id}`)}
            onAdd={() =>
              add(item.id).catch((e) => Alert.alert('Cart update failed', e.message))
            }
          />
        )}
        ListEmptyComponent={
          !loading ? <Text style={styles.empty}>No products found just yet.</Text> : null
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.md, paddingBottom: 100 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 26,
    marginBottom: 26,
  },
  brand: { fontFamily: type.display, fontSize: 38, color: colors.forest },
  hello: { fontFamily: type.body, color: colors.muted, fontSize: 15 },
  cart: { fontSize: 25 },
  section: { fontFamily: type.display, fontSize: 23, color: colors.ink, marginBottom: 12 },
  chips: { gap: 8, marginBottom: 25 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 99,
    paddingHorizontal: 15,
    paddingVertical: 9,
    backgroundColor: colors.white,
  },
  chipOn: { backgroundColor: colors.lime, borderColor: colors.lime },
  chipText: { fontFamily: type.medium, color: colors.ink },
  grid: { justifyContent: 'space-between', marginBottom: 12 },
  empty: { fontFamily: type.body, color: colors.muted, textAlign: 'center', padding: 30 },
});
