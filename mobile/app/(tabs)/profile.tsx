import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Screen } from '@/src/components/ui';
import { useAuthStore } from '@/src/store/authStore';
import { useCartStore } from '@/src/store/cartStore';
import { useAddressStore } from '@/src/store/addressStore';
import { colors, spacing, type } from '@/src/theme';

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const pushToken = useAuthStore((s) => s.pushToken);
  const logout = useAuthStore((s) => s.logout);
  const resetCart = useCartStore((s) => s.resetLocal);
  const addressCount = useAddressStore((s) => s.addresses.length);
  const [loading, setLoading] = useState(false);

  const onSignOut = async () => {
    try {
      setLoading(true);
      await logout();
      resetCart();
      router.dismissTo('/(auth)/login');
    } catch (e) {
      Alert.alert('Sign out failed', e instanceof Error ? e.message : 'Try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen style={styles.page}>
      <Text style={styles.title}>Hello, {user?.firstName}</Text>
      <View style={styles.card}>
        <Text style={styles.name}>
          {user?.firstName} {user?.lastName}
        </Text>
        <Text style={styles.email}>{user?.email}</Text>
        {user?.phone ? <Text style={styles.email}>{user.phone}</Text> : null}
      </View>

      <Pressable style={styles.card} onPress={() => router.push('/addresses')}>
        <Text style={styles.label}>Saved addresses</Text>
        <Text style={styles.email}>
          {addressCount
            ? `${addressCount} saved · tap to manage`
            : 'Add Home / Work for faster checkout'}
        </Text>
      </Pressable>

      <View style={styles.card}>
        <Text style={styles.label}>Order notifications</Text>
        <Text style={styles.email}>
          {pushToken
            ? 'Enabled on this device'
            : 'Not enabled — allow notifications in settings'}
        </Text>
      </View>
      <Button title="Sign out" kind="ghost" onPress={onSignOut} loading={loading} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { padding: spacing.lg, paddingTop: 65, gap: 16 },
  title: { fontFamily: type.display, fontSize: 32, color: colors.ink, marginBottom: 8 },
  card: { backgroundColor: colors.white, borderRadius: 16, padding: 18, gap: 5 },
  name: { fontFamily: type.bold, fontSize: 18, color: colors.ink },
  label: { fontFamily: type.bold, color: colors.ink },
  email: { fontFamily: type.body, color: colors.muted },
});
