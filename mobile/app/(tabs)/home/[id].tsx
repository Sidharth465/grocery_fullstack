import { useLocalSearchParams } from 'expo-router';
import { ProductDetailScreen } from '@/src/screens/ProductDetailScreen';

export default function HomeProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ProductDetailScreen id={id!} />;
}
