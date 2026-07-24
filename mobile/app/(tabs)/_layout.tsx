import { useEffect } from 'react';
import { Text } from 'react-native';
import { Redirect, Tabs } from 'expo-router';
import { Loading } from '@/src/components/ui';
import { colors, type } from '@/src/theme';
import { useAuthStore } from '@/src/store/authStore';
import { useCartStore } from '@/src/store/cartStore';

const Icon = ({ children }: { children: string }) => (
  <Text style={{ fontSize: 18 }}>{children}</Text>
);

export default function TabLayout() {
  const user = useAuthStore((s) => s.user);
  const ready = useAuthStore((s) => s.ready);
  const count = useCartStore((s) => s.cart?.items.reduce((a, i) => a + i.quantity, 0) ?? 0);
  const fetchCart = useCartStore((s) => s.fetch);

  useEffect(() => {
    if (!user) return;
    fetchCart().catch(() => undefined);
  }, [user, fetchCart]);

  if (!ready) return <Loading />;
  if (!user) return <Redirect href="/(auth)/login" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'shift',
        tabBarActiveTintColor: colors.forest,
        tabBarLabelStyle: { fontFamily: type.medium },
        tabBarStyle: { borderTopColor: colors.border },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home', tabBarIcon: () => <Icon>⌂</Icon> }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: () => <Icon>⌕</Icon> }} />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Cart',
          tabBarBadge: count || undefined,
          tabBarBadgeStyle: { backgroundColor: colors.lime, color: colors.forest },
          tabBarIcon: () => <Icon>🛒</Icon>,
        }}
      />
      <Tabs.Screen name="orders" options={{ title: 'Orders', tabBarIcon: () => <Icon>☷</Icon> }} />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile', tabBarIcon: () => <Icon>○</Icon> }}
      />
    </Tabs>
  );
}
