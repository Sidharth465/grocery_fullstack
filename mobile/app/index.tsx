import { Redirect } from 'expo-router';
import { Loading } from '@/src/components/ui';
import { useAuthStore } from '@/src/store/authStore';

export default function Index() {
  const { user, ready } = useAuthStore();
  if (!ready) return <Loading />;
  return <Redirect href={user ? '/(tabs)/home' : '/(auth)/login'} />;
}
