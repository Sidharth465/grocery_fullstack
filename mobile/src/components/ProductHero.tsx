import { StyleSheet, Text, View, type StyleProp, type ImageStyle, type TextStyle } from 'react-native';
import {
  Animated,
  productImageTag,
  productSharedTransition,
  productTitleTag,
} from '@/src/lib/sharedTransition';
import { colors, type } from '@/src/theme';

type HeroProps = {
  productId: string;
  uri?: string | null;
  name: string;
  size?: 'card' | 'detail';
  showTitle?: boolean;
  imageStyle?: StyleProp<ImageStyle>;
  titleStyle?: StyleProp<TextStyle>;
};

/**
 * Shared-element hero used on list cards and product detail.
 * Requires ENABLE_SHARED_ELEMENT_TRANSITIONS + a native Stack between screens.
 */
export function ProductHero({
  productId,
  uri,
  name,
  size = 'card',
  showTitle = false,
  imageStyle,
  titleStyle,
}: HeroProps) {
  const imageTag = productImageTag(productId);
  const titleTag = productTitleTag(productId);
  const isDetail = size === 'detail';

  return (
    <View>
      {uri ? (
        <Animated.Image
          sharedTransitionTag={imageTag}
          sharedTransitionStyle={productSharedTransition}
          source={{ uri }}
          style={[isDetail ? styles.detailImage : styles.cardImage, imageStyle]}
          resizeMode="cover"
        />
      ) : (
        <Animated.View
          sharedTransitionTag={imageTag}
          sharedTransitionStyle={productSharedTransition}
          style={[
            isDetail ? styles.detailImage : styles.cardImage,
            styles.placeholder,
            imageStyle,
          ]}
        >
          <Text style={[styles.placeholderText, isDetail && styles.placeholderTextLg]}>
            {name.slice(0, 1).toUpperCase()}
          </Text>
        </Animated.View>
      )}
      {showTitle ? (
        <Animated.Text
          sharedTransitionTag={titleTag}
          sharedTransitionStyle={productSharedTransition}
          style={[isDetail ? styles.detailTitle : styles.cardTitle, titleStyle]}
          numberOfLines={isDetail ? 3 : 1}
        >
          {name}
        </Animated.Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cardImage: { width: '100%', height: 115, borderRadius: 11 },
  detailImage: {
    height: 300,
    width: '100%',
    borderRadius: 20,
    backgroundColor: colors.border,
  },
  placeholder: {
    backgroundColor: '#E1EBDD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: { fontFamily: type.display, fontSize: 28, color: colors.forest },
  placeholderTextLg: { fontSize: 64 },
  cardTitle: { fontFamily: type.medium, color: colors.ink, marginTop: 5 },
  detailTitle: {
    fontFamily: type.display,
    fontSize: 34,
    color: colors.ink,
    marginTop: 16,
  },
});
