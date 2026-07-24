import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function routeFromUrl(url: string) {
  const parsed = Linking.parse(url);
  const host = parsed.hostname ?? '';
  const path = (parsed.path ?? '').replace(/^\//, '');
  if (host === 'product' || path.startsWith('product/')) {
    const id = host === 'product' ? path : path.replace('product/', '');
    if (id) router.push(`/product/${id}`);
    return;
  }
  if (host === 'order' || path.startsWith('order/')) {
    const id = host === 'order' ? path : path.replace('order/', '');
    if (id) router.push(`/order/${id}`);
    return;
  }
  if (host === 'cart' || path === 'cart') {
    router.push('/(tabs)/cart');
    return;
  }
  if (host === 'orders' || path === 'orders') {
    router.push('/(tabs)/orders');
  }
}

export async function registerNotifications(): Promise<string | null> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('orders', {
      name: 'Order updates',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  let status = existing.status;
  if (status !== 'granted') {
    status = (await Notifications.requestPermissionsAsync()).status;
  }
  if (status !== 'granted') return null;

  // Expo Go / simulator may not always return a remote push token
  if (!Device.isDevice) return null;

  try {
    const projectId =
      Constants.easConfig?.projectId ??
      Constants.expoConfig?.extra?.eas?.projectId ??
      undefined;
    const token = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );
    return token.data;
  } catch {
    return null;
  }
}

export function listenForNotificationLinks() {
  return Notifications.addNotificationResponseReceivedListener((response) => {
    const url = response.notification.request.content.data?.url;
    if (typeof url === 'string') routeFromUrl(url);
  });
}

export function scheduleOrderNotification(orderId: string, orderNumber?: string) {
  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Order confirmed',
      body: orderNumber
        ? `${orderNumber} is placed. Fresh groceries are on the way.`
        : 'Fresh groceries are on their way.',
      data: { url: `grocery://order/${orderId}` },
    },
    trigger: null,
  });
}

export async function sendExpoPushToSelf(
  token: string,
  title: string,
  body: string,
  url?: string,
) {
  await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: token,
      sound: 'default',
      title,
      body,
      data: { url },
    }),
  });
}
