import { createAnimations } from "@tamagui/animations-react-native";
import { createSystemFont, media, mediaQueryDefaultActive, shorthands } from "@tamagui/config/v4";
import { createFont, createTamagui, createTokens } from "tamagui";
import { cyan, fontSize, radius, slate, space, teal } from "./tokens";
import { darkTheme, lightTheme } from "./themes";

const animations = createAnimations({
  quick: { type: "timing", duration: 120 },
  medium: { type: "timing", duration: 220 },
  slow: { type: "timing", duration: 360 },
  bouncy: { type: "spring", damping: 12, mass: 0.9, stiffness: 160 },
  lazy: { type: "spring", damping: 20, mass: 1.2, stiffness: 90 }
});

const systemFont = createSystemFont({
  sizeSize: (size) => size,
  sizeLineHeight: (size) => Math.round(size * 1.35)
});

const bodyFont = createFont({
  ...systemFont,
  size: fontSize,
  weight: { 4: "400", 6: "600", 7: "700", 8: "800" }
});

const headingFont = createFont({
  ...systemFont,
  size: fontSize,
  weight: { 6: "700", 7: "800", 8: "800", 9: "900" }
});

const tokens = createTokens({
  color: {
    ...Object.fromEntries(Object.entries(teal).map(([key, value]) => [`teal${key}`, value])),
    ...Object.fromEntries(Object.entries(cyan).map(([key, value]) => [`cyan${key}`, value])),
    ...Object.fromEntries(Object.entries(slate).map(([key, value]) => [`slate${key}`, value]))
  },
  space,
  size: space,
  radius,
  zIndex: { 0: 0, 1: 100, 2: 200, 3: 300 }
});

export const tamaguiConfig = createTamagui({
  animations,
  defaultFont: "body",
  fonts: { body: bodyFont, heading: headingFont },
  tokens,
  themes: { light: lightTheme, dark: darkTheme },
  media,
  mediaQueryDefaultActive,
  shorthands,
  settings: {
    allowedStyleValues: "somewhat-strict-web",
    autocompleteSpecificTokens: true
  }
});

export type AppTamaguiConfig = typeof tamaguiConfig;

declare module "tamagui" {
  interface TamaguiCustomConfig extends AppTamaguiConfig {}
}

export default tamaguiConfig;
