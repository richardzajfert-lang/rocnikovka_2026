import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { TOUCH_SIZE, colors, radii } from "@/theme/tokens";
import { Icon, type IconName } from "./icon";

interface IconButtonProps {
  icon: IconName;
  /** Name for screen readers. */
  label: string;
  onPress: () => void;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/** Round white button with an icon. */
export function IconButton({ icon, label, onPress, size, style }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, style]}
    >
      <Icon name={icon} size={size} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: TOUCH_SIZE,
    height: TOUCH_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.pill,
    backgroundColor: colors.paper,
  },
  pressed: { backgroundColor: colors.surface },
});
