import { Text, type TextProps, type TextStyle } from "react-native";
import { colors, fonts, typeScale } from "@/theme/tokens";

const FONTS: Record<keyof typeof typeScale, string> = {
  logo: fonts.logo,
  section: fonts.heading,
  "card-title": fonts.heading,
  body: fonts.text,
  small: fonts.text,
  label: fonts.text,
  button: fonts.semibold,
};

function getStyle(variant: keyof typeof typeScale): TextStyle {
  const style: { size: number; lineHeight: number; letterSpacing?: number } = typeScale[variant];
  const { size, lineHeight, letterSpacing } = style;
  return {
    fontFamily: FONTS[variant],
    fontSize: size,
    lineHeight: size * lineHeight,
    ...(letterSpacing && { letterSpacing: size * letterSpacing, textTransform: "uppercase" }),
  };
}

interface AppTextProps extends TextProps {
  variant?: keyof typeof typeScale;
  color?: keyof typeof colors;
  bold?: boolean;
}

/** All text of the app. Weights are separate font files, so `fontWeight` must not be used. */
export function AppText({
  variant = "body",
  color = "ink",
  bold = false,
  style,
  ...props
}: AppTextProps) {
  return (
    <Text
      {...props}
      style={[
        getStyle(variant),
        { color: colors[color] },
        bold && { fontFamily: fonts.bold },
        style,
      ]}
    />
  );
}
