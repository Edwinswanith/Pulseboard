import React, { useEffect, useState } from "react";
import { Alert, Image, Platform, ScrollView, StyleSheet, useWindowDimensions } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Watch } from "lucide-react-native";
import { Text, XStack, YStack } from "tamagui";
import { PrimaryButton } from "../components/buttons/PrimaryButton";
import { FixedScreenHeader, useFixedHeaderHeight } from "../components/layout/FixedScreenHeader";
import { useAuthStore } from "../hooks/store/useAuthStore";
import { useHealthStore } from "../hooks/store/useHealthStore";
import { persistDeviceHealth } from "../services/deviceHealthSync";
import { healthProvider } from "../services/health";

const heartHero = require("../../assets/images/teal-heart-hero.png");

export function ConnectDeviceScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const headerHeight = useFixedHeaderHeight(true);
  const { width } = useWindowDimensions();
  const horizontalPadding = width < 420 ? 14 : 18;
  const token = useAuthStore((state) => state.token);
  const summary = useHealthStore((state) => state.summary);
  const status = useHealthStore((state) => state.status);
  const setSummary = useHealthStore((state) => state.setSummary);
  const setStatus = useHealthStore((state) => state.setStatus);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    healthProvider.getDeviceStatus().then(setStatus);
  }, [setStatus]);

  const connected = Boolean(status?.permissionStatus === "granted" && !status?.demoMode);
  const deviceName =
    Platform.OS === "ios"
      ? "Apple Health"
      : Platform.OS === "android"
        ? "Health Connect Band"
        : (status?.sourceName ?? "Demo Mode");
  const lastSync = summary?.syncedAt
    ? formatRelativeSync(summary.syncedAt)
    : status?.lastSyncAt
      ? formatRelativeSync(status.lastSyncAt)
      : "Not synced yet";

  async function connectDevice() {
    if (!token) {
      Alert.alert("Sign in required", "Please sign in before connecting a device.");
      return;
    }

    setConnecting(true);
    try {
      await healthProvider.requestPermissions();
      const deviceStatus = await healthProvider.getDeviceStatus();
      setStatus(deviceStatus);

      if (deviceStatus.permissionStatus === "granted" && !deviceStatus.demoMode) {
        const syncedSummary = await persistDeviceHealth(token);
        if (syncedSummary) {
          setSummary(syncedSummary);
        }
        setStatus(await healthProvider.getDeviceStatus());
        navigation.goBack();
        return;
      }

      const todaySummary = await healthProvider.getTodaySummary();
      setSummary(todaySummary);
    } catch (error) {
      Alert.alert(
        "Connection failed",
        error instanceof Error ? error.message : "Please try again."
      );
    } finally {
      setConnecting(false);
    }
  }

  async function syncNow() {
    if (!token) {
      Alert.alert("Sign in required", "Please sign in before syncing health data.");
      return;
    }

    setConnecting(true);
    try {
      const syncedSummary = await persistDeviceHealth(token);
      if (syncedSummary) {
        setSummary(syncedSummary);
      }
      setStatus(await healthProvider.getDeviceStatus());
    } catch (error) {
      Alert.alert("Sync failed", error instanceof Error ? error.message : "Please try again.");
    } finally {
      setConnecting(false);
    }
  }

  return (
    <YStack flex={1} backgroundColor="$background">
      <FixedScreenHeader
        title="Connect Device"
        subtitle={Platform.OS === "ios" ? "Connect Apple Health" : "Connect a health device or app"}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        contentContainerStyle={{
          paddingTop: headerHeight + 8,
          paddingHorizontal: horizontalPadding,
          paddingBottom: insets.bottom + 24,
          gap: 16
        }}
      >
        <YStack
          borderRadius="$5"
          borderWidth={1}
          borderColor="#c7f8f3"
          backgroundColor="#eafbfa"
          padding="$3"
          gap="$3"
        >
          <XStack gap="$3" alignItems="center">
            <YStack
              width={92}
              height={92}
              borderRadius={18}
              backgroundColor="white"
              alignItems="center"
              justifyContent="center"
              overflow="hidden"
            >
              {Platform.OS === "web" ? (
                <Image source={heartHero} style={styles.deviceImage} />
              ) : (
                <Watch color="#00afa5" size={42} />
              )}
            </YStack>
            <YStack flex={1} gap="$2">
              <XStack alignItems="center" gap="$2" flexWrap="wrap">
                <Text color="$color" fontSize="$4" fontWeight="900">
                  {deviceName}
                </Text>
                <XStack
                  backgroundColor={connected ? "#dcfce7" : "#fff4e8"}
                  borderRadius="$full"
                  paddingHorizontal="$2"
                  paddingVertical={3}
                >
                  <Text color={connected ? "#15803d" : "#b45309"} fontSize="$1" fontWeight="800">
                    {connected ? "Connected" : "Not connected"}
                  </Text>
                </XStack>
              </XStack>
              <Text color="$colorMuted" fontSize="$2">
                {connected
                  ? `Apple Health synced on connect. Last sync ${lastSync}.`
                  : Platform.OS === "ios"
                    ? "Grant Apple Health access to read Apple Watch and iPhone health data."
                    : `Grant access to sync your ${deviceName} data automatically when you connect.`}
              </Text>
            </YStack>
          </XStack>
          <YStack gap="$2" marginTop="$3">
            {connected ? (
              <>
                <YStack
                  backgroundColor="white"
                  borderColor="#c7f8f3"
                  borderWidth={1}
                  borderRadius="$4"
                  padding="$3"
                  gap="$2"
                >
                  <Text color="$color" fontSize="$3" fontWeight="900">
                    Last synced data
                  </Text>
                  <XStack flexWrap="wrap" gap="$2">
                    <SyncMetric label="Heart" value={summary?.heartRateLatest} unit="bpm" />
                    <SyncMetric label="Steps" value={summary?.steps} />
                    <SyncMetric label="Calories" value={summary?.activeCalories} unit="kcal" />
                    <SyncMetric label="Distance" value={summary?.distance} unit="km" />
                    <SyncMetric label="Sleep" value={summary?.sleepHours} unit="h" />
                    <SyncMetric label="SpO2" value={summary?.oxygenSaturation} unit="%" />
                  </XStack>
                  <Text color="$colorMuted" fontSize="$2" textAlign="center" fontWeight="700">
                    Last sync {lastSync}. If these are blank, the simulator Health store has no
                    samples for today.
                  </Text>
                </YStack>
                <PrimaryButton onPress={syncNow} disabled={connecting}>
                  {connecting ? "Syncing health data..." : "Sync now"}
                </PrimaryButton>
              </>
            ) : (
              <PrimaryButton onPress={connectDevice} disabled={connecting}>
                {connecting
                  ? Platform.OS === "web"
                    ? "Connecting..."
                    : "Syncing health data..."
                  : Platform.OS === "ios"
                    ? "Connect Apple Health"
                    : Platform.OS === "android"
                      ? "Connect band"
                      : "Enable demo source"}
              </PrimaryButton>
            )}
          </YStack>
        </YStack>
      </ScrollView>
    </YStack>
  );
}

function SyncMetric({ label, value, unit = "" }: { label: string; value?: number; unit?: string }) {
  const display =
    value === undefined || value === null || value === 0
      ? "--"
      : `${typeof value === "number" && value % 1 !== 0 ? value.toFixed(1) : value.toLocaleString()}${unit ? ` ${unit}` : ""}`;

  return (
    <YStack
      width="31%"
      minWidth={86}
      backgroundColor="#f8fbfc"
      borderRadius="$3"
      padding="$2"
      gap={2}
    >
      <Text color="$colorMuted" fontSize="$1" fontWeight="800">
        {label}
      </Text>
      <Text color="$color" fontSize="$3" fontWeight="900" numberOfLines={1}>
        {display}
      </Text>
    </YStack>
  );
}

function formatRelativeSync(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.max(1, Math.round(diffMs / 60000));
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

const styles = StyleSheet.create({
  deviceImage: {
    width: 92,
    height: 92,
    borderRadius: 18
  }
});
