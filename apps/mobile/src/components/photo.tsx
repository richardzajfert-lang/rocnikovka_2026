import { Image } from "expo-image";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { getMediaUrl } from "@/lib/supabase";
import { photoCaptionColor, photoColors } from "@/theme/tokens";
import { AppText } from "./app-text";

interface PhotoProps {
  /** Path in the `media` bucket; `null` renders the grey placeholder. */
  path: string | null;
  alt: string;
  /** Shade of the placeholder, e.g. the position in a list. */
  tone?: number;
  /** Shape: aspect ratio and radius. */
  style?: StyleProp<ViewStyle>;
}

/** Catalog photo filling its box. */
export function Photo({ path, alt, tone = 0, style }: PhotoProps) {
  const backgroundColor = photoColors[tone % photoColors.length];
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={alt}
      style={[styles.box, { backgroundColor }, style]}
    >
      {path === null ? (
        <AppText variant="label" style={styles.caption}>
          {alt}
        </AppText>
      ) : (
        <Image source={getMediaUrl(path)} contentFit="cover" style={StyleSheet.absoluteFill} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: "hidden", justifyContent: "flex-end" },
  caption: { margin: 12, color: photoCaptionColor, letterSpacing: 0, textTransform: "none" },
});
