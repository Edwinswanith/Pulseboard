import React from "react";
import { Image, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Heart, Info, RefreshCw } from "lucide-react-native";
import { PlatformLineChart } from "../charts/PlatformLineChart";
import { Text, XStack, YStack, useTheme } from "tamagui";
import { GlassCard } from "../cards/GlassCard";
import { HeaderIconButton } from "../buttons/HeaderIconButton";
import { SegmentedControl } from "./SegmentedControl";
import { HeartRatePoint } from "../../services/health/types";

const heartHero = require("../../../assets/images/teal-heart-hero.png");
const accent = "#00afa5";

type HeartRateRange = "today" | "7d" | "30d" | "90d";

const rangeOptions: { value: HeartRateRange; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "7d", label: "7 Days" },
  { value: "30d", label: "30 Days" },
  { value: "90d", label: "90 Days" }
];

type HeartRateZone = {
  name: string;
  range: string;
  color: string;
  samples: number;
  percent: number;
};

export function HeartRateHero({
  bpm,
  updatedAt,
  onRefresh
}: {
  bpm?: number;
  updatedAt: string;
  onRefresh?: () => void;
}) {
  return (
    <View style={styles.hero}>
      <LinearGradient
        colors={["#00958f", "#00afa5", "#13d5c9"]}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.heroRow}>
        <View style={styles.heroTextCol}>
          <YStack gap="$2">
            <XStack alignItems="center" gap="$3">
              <View style={styles.heroIconWrap}>
                <Heart color={accent} fill={accent} size={22} />
              </View>
              <YStack gap="$1" flex={1}>
                <Text color="white" fontSize="$8" fontWeight="900">
                  {bpm ? bpm : "--"} <Text fontSize="$4">bpm</Text>
                </Text>
                <XStack
                  alignItems="center"
                  gap="$2"
                  backgroundColor="rgba(255,255,255,0.16)"
                  paddingHorizontal="$2"
                  paddingVertical="$1"
                  borderRadius="$full"
                  alignSelf="flex-start"
                >
                  <View style={styles.statusDot} />
                  <Text color="white" fontSize="$2" fontWeight="800">
                    Normal
                  </Text>
                </XStack>
              </YStack>
            </XStack>
            <Text color="rgba(255,255,255,0.9)" fontSize="$2">
              Last updated {updatedAt}
            </Text>
          </YStack>
        </View>
        <View style={styles.heroImageCol}>
          <Image source={heartHero} style={styles.heroHeartImage} resizeMode="contain" />
          <Pressable onPress={onRefresh} hitSlop={8} style={styles.refreshOnImage}>
            <RefreshCw color="white" size={15} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export function HeartRateStatsRow({ min, avg, max }: { min?: number; avg?: number; max?: number }) {
  return (
    <GlassCard>
      <XStack justifyContent="space-around">
        {[
          { label: "Min", value: min },
          { label: "Avg", value: avg },
          { label: "Max", value: max }
        ].map((stat) => (
          <YStack key={stat.label} alignItems="center" gap="$1">
            <Text color="$colorMuted" fontSize="$2">
              {stat.label}
            </Text>
            <Text color={accent} fontSize="$5" fontWeight="900">
              {stat.value ?? "--"}{" "}
              <Text fontSize="$2" color="$colorMuted">
                bpm
              </Text>
            </Text>
          </YStack>
        ))}
      </XStack>
    </GlassCard>
  );
}

export function HeartRateRangeTabs({
  range,
  onChange
}: {
  range: HeartRateRange;
  onChange: (range: HeartRateRange) => void;
}) {
  return <SegmentedControl options={rangeOptions} value={range} onChange={onChange} />;
}

export function HeartRateTrendCard({
  points,
  title = "Heart rate today",
  range = "today"
}: {
  points: HeartRatePoint[];
  title?: string;
  range?: HeartRateRange;
}) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const chartWidth = Math.max(240, Math.min(width - 88, 320));
  const data = points.map((point) => ({ value: point.bpm, label: point.time }));
  const hidePoints = points.length > 12;
  const isBucketedRange = range === "30d" || range === "90d";

  return (
    <GlassCard>
      <XStack justifyContent="space-between" alignItems="center" marginBottom="$2">
        <Text color="$color" fontSize="$4" fontWeight="800">
          {title}
        </Text>
        <XStack
          backgroundColor="$surface"
          borderColor="$borderColor"
          borderWidth={1}
          borderRadius="$full"
          paddingHorizontal="$2"
          paddingVertical="$1"
        >
          <Text color="$colorMuted" fontSize="$2" fontWeight="700">
            BPM
          </Text>
        </XStack>
      </XStack>
      <YStack overflow="hidden" width="100%">
        <PlatformLineChart
          data={data}
          width={chartWidth}
          height={170}
          color={accent}
          thickness={3}
          curved
          areaChart
          startFillColor={accent}
          endFillColor={theme.surface?.val ?? "#ffffff"}
          startOpacity={0.28}
          endOpacity={0.02}
          hideDataPoints={hidePoints}
          dataPointsColor={accent}
          dataPointsRadius={4}
          yAxisTextStyle={{ color: theme.colorMuted?.val, fontSize: 10 }}
          xAxisLabelTextStyle={{
            color: theme.colorMuted?.val,
            fontSize: isBucketedRange ? 9 : 10,
            width: isBucketedRange ? 58 : 40
          }}
          rotateLabel={isBucketedRange}
          yAxisColor="transparent"
          xAxisColor="transparent"
          rulesColor="rgba(82, 96, 120, 0.12)"
          noOfSections={4}
          maxValue={120}
          initialSpacing={isBucketedRange ? 16 : 8}
          endSpacing={isBucketedRange ? 16 : 8}
          spacing={
            isBucketedRange
              ? Math.max(12, Math.floor((chartWidth - 56) / Math.max(points.length, 1)))
              : range === "today"
                ? undefined
                : Math.max(4, Math.floor((chartWidth - 48) / Math.max(points.length, 1)))
          }
          disableScroll
          adjustToWidth={range === "today" || isBucketedRange}
          isAnimated
        />
      </YStack>
    </GlassCard>
  );
}

export function buildHeartRateZones(points: HeartRatePoint[]): HeartRateZone[] {
  const zones = [
    { name: "Light", range: "60-100 bpm", color: "#00afa5", samples: 0 },
    { name: "Moderate", range: "101-140 bpm", color: "#ff8a00", samples: 0 },
    { name: "Intense", range: "141+ bpm", color: "#ef4444", samples: 0 }
  ];
  const validPoints = points.filter((point) => point.bpm > 0);

  for (const point of validPoints) {
    if (point.bpm <= 100) zones[0].samples += 1;
    else if (point.bpm <= 140) zones[1].samples += 1;
    else zones[2].samples += 1;
  }

  return zones.map((zone) => ({
    ...zone,
    percent: validPoints.length ? Math.round((zone.samples / validPoints.length) * 100) : 0
  }));
}

export function HeartRateZonesCard({ points = [] }: { points?: HeartRatePoint[] }) {
  const zones = buildHeartRateZones(points);
  const hasZoneData = zones.some((zone) => zone.samples > 0);

  return (
    <GlassCard>
      <XStack justifyContent="space-between" alignItems="center" marginBottom="$2">
        <Text color="$color" fontSize="$4" fontWeight="800">
          Heart rate zones
        </Text>
        <Text color={accent} fontSize="$2" fontWeight="800">
          Learn more
        </Text>
      </XStack>
      {hasZoneData ? (
        <YStack gap="$3">
          {zones.map((zone) => (
            <YStack key={zone.name} gap="$1">
              <XStack justifyContent="space-between" alignItems="center">
                <XStack alignItems="center" gap="$2">
                  <View style={[styles.zoneDot, { backgroundColor: zone.color }]} />
                  <YStack>
                    <Text color="$color" fontSize="$3" fontWeight="800">
                      {zone.name}
                    </Text>
                    <Text color="$colorMuted" fontSize="$1">
                      {zone.range}
                    </Text>
                  </YStack>
                </XStack>
                <YStack alignItems="flex-end">
                  <Text color="$color" fontSize="$2" fontWeight="800">
                    {zone.samples} sample{zone.samples === 1 ? "" : "s"}
                  </Text>
                  <Text color="$colorMuted" fontSize="$1">
                    {zone.percent}%
                  </Text>
                </YStack>
              </XStack>
              <View style={styles.zoneTrack}>
                <View
                  style={[
                    styles.zoneFill,
                    { width: `${zone.percent}%`, backgroundColor: zone.color }
                  ]}
                />
              </View>
            </YStack>
          ))}
        </YStack>
      ) : (
        <Text color="$colorMuted" fontSize="$3" paddingVertical="$3" textAlign="center">
          No heart rate zone data yet.
        </Text>
      )}
    </GlassCard>
  );
}

export function HeartRateInfoButton({ onPress }: { onPress?: () => void }) {
  return (
    <HeaderIconButton onPress={onPress} accessibilityLabel="Heart rate info">
      <Info color="#526078" size={19} />
    </HeaderIconButton>
  );
}

export type { HeartRateRange };

const styles = StyleSheet.create({
  hero: {
    borderRadius: 18,
    padding: 16,
    overflow: "hidden",
    position: "relative"
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
    zIndex: 1
  },
  heroTextCol: {
    flex: 1,
    minWidth: 0
  },
  heroImageCol: {
    width: 124,
    position: "relative",
    justifyContent: "center",
    alignItems: "flex-end",
    paddingLeft: 4
  },
  heroHeartImage: {
    width: 124,
    height: 132
  },
  refreshOnImage: {
    position: "absolute",
    right: 2,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center"
  },
  heroIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center"
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#23ec73"
  },
  zoneDot: {
    width: 10,
    height: 10,
    borderRadius: 5
  },
  zoneTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: "#e7f2f2",
    overflow: "hidden"
  },
  zoneFill: {
    height: "100%",
    borderRadius: 999
  }
});
