import Animated, {
  SharedTransition,
  getStaticFeatureFlag,
} from 'react-native-reanimated';

/** Matching tags between ProductCard and Product detail */
export function productImageTag(productId: string) {
  return `product-image-${productId}`;
}

export function productTitleTag(productId: string) {
  return `product-title-${productId}`;
}

/** Shared transition used on both screens */
export const productSharedTransition = SharedTransition.duration(420).springify();

if (__DEV__ && !getStaticFeatureFlag('ENABLE_SHARED_ELEMENT_TRANSITIONS')) {
  console.warn(
    '[FreshGo] Shared element transitions are OFF in this native binary. ' +
      'Expo Go cannot enable them — run `npx expo run:ios` or `npx expo run:android` after setting ' +
      'reanimated.staticFeatureFlags.ENABLE_SHARED_ELEMENT_TRANSITIONS in package.json.',
  );
}

export { Animated };
