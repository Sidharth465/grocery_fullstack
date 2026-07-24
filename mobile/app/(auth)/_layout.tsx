import { Redirect, Stack } from 'expo-router';
import { Loading } from '@/src/components/ui';
import { useAuthStore } from '@/src/store/authStore';

export default function AuthLayout() {
  const user = useAuthStore((s) => s.user);
  const ready = useAuthStore((s) => s.ready);

  if (!ready) return <Loading />;
  if (user) return <Redirect href="/(tabs)/home" />;

  return <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />;
}
