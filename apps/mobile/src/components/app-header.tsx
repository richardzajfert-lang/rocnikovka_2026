import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COMING_SOON } from "@/lib/navigation";
import { colors, spacing } from "@/theme/tokens";
import { AppText } from "./app-text";
import { IconButton } from "./icon-button";

/** Logo with favorites and the cart, which are only visual for now. */
export function AppHeader() {
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: top + 8 }]}>
      {/* The logo is a picture made of text, so it does not grow with the text of the phone. */}
      <AppText variant="logo" allowFontScaling={false}>
        ByHand
      </AppText>
      <View style={styles.actions}>
        <IconButton icon="heart" label="Oblíbené" onPress={() => router.push(COMING_SOON)} />
        <IconButton icon="bag" label="Košík" onPress={() => router.push(COMING_SOON)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: spacing.gutter,
    // The icons are smaller than their buttons; this aligns them with the content.
    paddingRight: spacing.gutter - 11,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.paper,
  },
  actions: { flexDirection: "row" },
});
