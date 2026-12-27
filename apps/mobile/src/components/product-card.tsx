import { formatPrice, type Product } from "@marketplace/shared";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { COMING_SOON } from "@/lib/navigation";
import { radii } from "@/theme/tokens";
import { AppText } from "./app-text";
import { IconButton } from "./icon-button";
import { Photo } from "./photo";

interface ProductCardProps {
  product: Product;
  /** Shade of the photo placeholder. */
  tone?: number;
}

/** The card is one control for screen readers; the heart lies next to it, not inside. */
export function ProductCard({ product, tone = 0 }: ProductCardProps) {
  const router = useRouter();
  const photo = product.images[0];
  const price = formatPrice(product.priceCzk);
  return (
    <View>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${product.title}, ${product.seller.name}, ${price}`}
        // The detail of the product comes with part 2 of task 008.
        onPress={() => router.push(COMING_SOON)}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Photo
          path={photo?.path ?? null}
          alt={photo?.alt ?? product.title}
          tone={tone}
          style={styles.photo}
        />
        <View style={styles.texts}>
          <AppText variant="label" color="muted">
            {product.seller.name}
          </AppText>
          <AppText variant="card-title">{product.title}</AppText>
          <AppText bold>{price}</AppText>
        </View>
      </Pressable>
      <IconButton
        icon="heart"
        size={18}
        label={`Přidat do oblíbených: ${product.title}`}
        onPress={() => router.push(COMING_SOON)}
        style={styles.heart}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  photo: { aspectRatio: 4 / 5, borderRadius: radii.card },
  texts: { gap: 4, paddingTop: 12, paddingHorizontal: 4 },
  heart: { position: "absolute", top: 8, right: 8 },
});
