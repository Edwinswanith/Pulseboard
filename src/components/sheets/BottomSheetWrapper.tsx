import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { Platform, Pressable, StyleSheet } from "react-native";
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetView,
  useBottomSheet
} from "@gorhom/bottom-sheet";
import { X } from "lucide-react-native";
import Animated, { Extrapolate, interpolate, useAnimatedStyle } from "react-native-reanimated";
import { useTheme } from "tamagui";

type BottomSheetWrapperProps = {
  children: React.ReactNode;
  snapPoints?: (string | number)[];
};

function WebBackdrop({ animatedIndex, style }: BottomSheetBackdropProps) {
  const { close } = useBottomSheet();
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(animatedIndex.value, [-1, 0], [0, 0.55], Extrapolate.CLAMP)
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Close sheet"
      onPress={() => close()}
      style={[StyleSheet.absoluteFillObject, style]}
    >
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFillObject, styles.backdrop, backdropStyle]}
      />
    </Pressable>
  );
}

export const BottomSheetWrapper = forwardRef<BottomSheetModal, BottomSheetWrapperProps>(
  function BottomSheetWrapper({ children, snapPoints }, ref) {
    const theme = useTheme();
    const innerRef = useRef<BottomSheetModal>(null);
    const points = useMemo(() => snapPoints ?? ["50%"], [snapPoints]);

    useImperativeHandle(ref, () => innerRef.current as BottomSheetModal);

    const dismiss = useCallback(() => {
      innerRef.current?.dismiss();
    }, []);

    useEffect(() => {
      if (Platform.OS !== "web") return;
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") dismiss();
      };
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }, [dismiss]);

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => {
        if (Platform.OS === "web") {
          return <WebBackdrop {...props} />;
        }
        return (
          <BottomSheetBackdrop
            {...props}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
            opacity={0.55}
            pressBehavior="close"
          />
        );
      },
      []
    );

    return (
      <BottomSheetModal
        ref={innerRef}
        snapPoints={points}
        enablePanDownToClose
        enableDismissOnClose
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: theme.surfaceElevated?.val }}
        handleIndicatorStyle={{ backgroundColor: theme.borderColor?.val }}
      >
        <BottomSheetView style={styles.content}>
          <Pressable
            onPress={dismiss}
            style={styles.closeButton}
            accessibilityRole="button"
            accessibilityLabel="Close"
            hitSlop={8}
          >
            <X color="#526078" size={20} />
          </Pressable>
          {children}
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 4,
    gap: 12
  },
  closeButton: {
    alignSelf: "flex-end",
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(82, 96, 120, 0.08)"
  },
  backdrop: {
    backgroundColor: "#000000"
  }
});
