import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput as NativeInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, spacing, type } from '@/src/theme';
import type { Product } from '@/src/api/types';
import { ProductHero } from '@/src/components/ProductHero';
import { setProductPreview } from '@/src/lib/productPreview';
import {
  Animated,
  productSharedTransition,
  productTitleTag,
} from '@/src/lib/sharedTransition';

export function Screen({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.screen, style]}>{children}</View>;
}

export function Button({
  title,
  onPress,
  loading,
  kind = 'primary',
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  kind?: 'primary' | 'ghost';
}) {
  return (
    <Pressable
      disabled={loading}
      onPress={onPress}
      style={[styles.button, kind === 'ghost' && styles.ghost]}
    >
      {loading ? (
        <ActivityIndicator color={kind === 'primary' ? colors.forest : colors.ink} />
      ) : (
        <Text style={[styles.buttonText, kind === 'ghost' && styles.ghostText]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function TextInput({ label, ...props }: TextInputProps & { label?: string }) {
  return (
    <View style={styles.field}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <NativeInput placeholderTextColor={colors.muted} style={styles.input} {...props} />
    </View>
  );
}

export function Loading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.forest} size="large" />
    </View>
  );
}

export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.muted}>{detail}</Text>
    </View>
  );
}

export function Badge({ value }: { value: number }) {
  return value ? (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{value > 99 ? '99+' : value}</Text>
    </View>
  ) : null;
}

export function QuantityStepper({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <View style={styles.stepper}>
      <Pressable onPress={() => onChange(Math.max(0, value - 1))}>
        <Text style={styles.step}>−</Text>
      </Pressable>
      <Text style={styles.quantity}>{value}</Text>
      <Pressable onPress={() => onChange(value + 1)}>
        <Text style={styles.step}>+</Text>
      </Pressable>
    </View>
  );
}

export function ProductCard({
  item,
  onPress,
  onAdd,
}: {
  item: Product;
  onPress: () => void;
  onAdd: () => void;
}) {
  const image = item.imageUrl ?? item.images?.[0];

  return (
    <Pressable
      style={styles.card}
      onPress={() => {
        setProductPreview(item);
        onPress();
      }}
    >
      <ProductHero productId={item.id} uri={image} name={item.name} size="card" />
      <Animated.Text
        sharedTransitionTag={productTitleTag(item.id)}
        sharedTransitionStyle={productSharedTransition}
        numberOfLines={1}
        style={styles.productName}
      >
        {item.name}
      </Animated.Text>
      <Text style={styles.price}>₹{Number(item.price).toFixed(0)}</Text>
      <Pressable
        style={styles.add}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onAdd();
        }}
      >
        <Text style={styles.addText}>Add</Text>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  button: {
    backgroundColor: colors.lime,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.forest },
  buttonText: { fontFamily: type.bold, color: colors.forest },
  ghostText: { color: colors.forest },
  field: { gap: 6 },
  label: { fontFamily: type.medium, color: colors.ink },
  input: {
    fontFamily: type.body,
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    color: colors.ink,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { padding: spacing.xl, alignItems: 'center', gap: 8 },
  emptyTitle: { fontFamily: type.display, fontSize: 24, color: colors.ink },
  muted: { fontFamily: type.body, color: colors.muted, textAlign: 'center' },
  badge: {
    position: 'absolute',
    right: -8,
    top: -5,
    backgroundColor: colors.lime,
    borderRadius: 10,
    minWidth: 19,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  badgeText: { fontSize: 11, fontFamily: type.bold, color: colors.forest },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  step: { fontFamily: type.bold, fontSize: 23, color: colors.forest },
  quantity: { fontFamily: type.bold, color: colors.ink },
  card: { width: '48%', backgroundColor: colors.white, borderRadius: 16, padding: 10, gap: 5 },
  productName: { fontFamily: type.medium, color: colors.ink },
  price: { fontFamily: type.bold, color: colors.forest },
  add: {
    backgroundColor: colors.forest,
    borderRadius: 9,
    paddingVertical: 8,
    alignItems: 'center',
    marginTop: 2,
  },
  addText: { fontFamily: type.bold, color: colors.white },
});
