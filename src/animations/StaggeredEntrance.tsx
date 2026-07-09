import React from "react";
import Animated from "react-native-reanimated";
import { useEntranceAnimation } from "./useEntranceAnimation";

export function StaggeredEntrance({
  index,
  children
}: {
  index: number;
  children: React.ReactNode;
}) {
  const style = useEntranceAnimation({ delay: index * 60 });
  return <Animated.View style={style}>{children}</Animated.View>;
}
