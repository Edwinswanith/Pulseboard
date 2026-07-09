import React from "react";
import { Text, TextProps } from "tamagui";

export function ScreenTitle(props: TextProps) {
  return <Text fontSize="$8" fontWeight="900" color="$color" {...props} />;
}

export function ScreenBody(props: TextProps) {
  return <Text fontSize="$4" color="$colorMuted" lineHeight={24} {...props} />;
}
