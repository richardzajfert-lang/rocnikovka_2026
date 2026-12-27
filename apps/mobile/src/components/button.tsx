import { Pressable, StyleSheet } from "react-native";
import { colors, radii } from "@/theme/tokens";
import { AppText } from "./app-text";

interface ButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

export function Button({ label, onPress, disabled = false }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, (pressed || disabled) && styles.dimmed]}
    >
      <AppText variant="button" color="paper">
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.ink,
  },
  dimmed: { opacity: 0.6 },
});
