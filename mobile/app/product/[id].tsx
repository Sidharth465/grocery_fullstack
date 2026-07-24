import { useLocalSearchParams } from 'expo-router';
import { ProductDetailScreen } from '@/src/screens/ProductDetailScreen';

/** Deep-link / notification entry (no shared-element source). */
export default function ProductDeepLinkScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ProductDetailScreen id={id!} />;
}
