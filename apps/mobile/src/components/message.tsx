import type { ReactNode } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { spacing } from "@/theme/tokens";
import { AppText } from "./app-text";

interface MessageProps {
  title: string;
  children: string;
  action?: ReactNode;
}

/** Screen with a short text only. */
export function Message({ title, children, action }: MessageProps) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <AppText variant="section" accessibilityRole="header">
        {title}
      </AppText>
      <AppText color="ink-2">{children}</AppText>
      {action}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: 16, paddingHorizontal: spacing.gutter, paddingVertical: 24 },
});
