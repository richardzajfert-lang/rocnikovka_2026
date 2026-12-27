import { ActivityIndicator, StyleSheet, View } from "react-native";
import { colors, spacing } from "@/theme/tokens";
import { AppText } from "./app-text";
import { Button } from "./button";

/** Shown until the first data come. */
export function Loading() {
  return (
    <View style={styles.box}>
      <ActivityIndicator color={colors.ink} accessibilityLabel="Načítání" />
    </View>
  );
}

interface LoadErrorProps {
  onRetry: () => void;
  isRetrying: boolean;
}

/** Failed load, on an empty screen or above older data. */
export function LoadError({ onRetry, isRetrying }: LoadErrorProps) {
  return (
    <View style={styles.box} accessibilityLiveRegion="polite">
      <AppText style={styles.text}>
        Nabídku se nepodařilo načíst. Zkontrolujte prosím připojení k internetu.
      </AppText>
      <Button
        label={isRetrying ? "Načítání…" : "Zkusit znovu"}
        disabled={isRetrying}
        onPress={onRetry}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", gap: 16, paddingHorizontal: spacing.gutter, paddingVertical: 40 },
  text: { textAlign: "center" },
});
