import React from "react";
import { Image, StyleSheet, useWindowDimensions, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  ChevronRight,
  Droplets,
  Flame,
  Footprints,
  Heart,
  MapPin,
  Moon,
  Watch,
  Wind,
  Zap
} from "lucide-react-native";
import Svg, { Circle } from "react-native-svg";
import { BarChart } from "react-native-gifted-charts";
import { Text, XStack, YStack, useTheme } from "tamagui";
import { PrimaryButton } from "../buttons/PrimaryButton";
import { HeaderIconButton } from "../buttons/HeaderIconButton";
import { GlassCard } from "../cards/GlassCard";
import { WellnessAssessment } from "../../services/wellnessScoring";

import { DayActivityEntry } from "../../services/types";

const avatar = require("../../../assets/images/alex-avatar.png");
const heartHero = require("../../../assets/images/teal-heart-hero.png");

const accent = "#00afa5";
const cyan = "#13d5c9";
const orange = "#ff8a00";
const blue = "#2f8df3";
const purple = "#8848f5";

type HeaderProps = {
  name?: string;
  onConnect?: () => void;
  connected?: boolean;
};

export function DashboardHeader({ name, onConnect, connected }: HeaderProps) {
  return (
    <XStack alignItems="center" justifyContent="space-between" gap="$2">
      <XStack alignItems="center" gap="$2" flex={1} minWidth={0}>
        <Image source={avatar} style={styles.avatar} />
        <YStack flex={1} minWidth={0}>
          <Text color="$colorMuted" fontSize="$3" fontWeight="600">
            Good Morning,
          </Text>
          <Text color="$color" fontSize="$5" fontWeight="800" numberOfLines={1}>
            {name || "there"} <Text>👋</Text>
          </Text>
          <Text color="$colorMuted" fontSize="$2">
            Let’s make today amazing!
          </Text>
        </YStack>
      </XStack>
      <HeaderIconButton onPress={onConnect} accessibilityLabel="Connect device">
        <Watch color="#526078" size={18} />
        {connected ? <View style={styles.connectionDot} /> : null}
      </HeaderIconButton>
    </XStack>
  );
}

export function SyncStatusCard({
  source,
  lastSync,
  onSync,
  syncing
}: {
  source: string;
  lastSync: string;
  onSync: () => void;
  syncing?: boolean;
}) {
  return (
    <GlassCard padding="$3">
      <XStack alignItems="center" justifyContent="space-between" gap="$2" flexWrap="wrap">
        <XStack alignItems="center" gap="$2" flex={1} minWidth={140}>
          <View style={styles.watchIcon}>
            <Watch color={accent} size={18} />
          </View>
          <YStack>
            <Text color="$colorMuted" fontSize="$2">
              Connected to
            </Text>
            <Text color="$color" fontWeight="800" fontSize="$3" numberOfLines={1}>
              {source}
            </Text>
          </YStack>
        </XStack>
        <YStack minWidth={120}>
          <Text color="$colorMuted" fontSize="$2">
            Last Sync
          </Text>
          <Text color="$color" fontWeight="800" fontSize="$3" numberOfLines={1}>
            {lastSync}
          </Text>
        </YStack>
        <PrimaryButton onPress={onSync} disabled={syncing} minWidth={120} minHeight={40}>
          {syncing ? "Syncing..." : "Sync Now"}
        </PrimaryButton>
      </XStack>
    </GlassCard>
  );
}

export function HeartRateHeroCard({ bpm, min, max }: { bpm?: number; min?: number; max?: number }) {
  return (
    <View style={styles.heroCard}>
      <LinearGradient
        colors={["#00958f", "#00afa5", "#13d5c9"]}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.heroRow}>
        <View style={styles.heroTextCol}>
          <YStack gap="$2">
            <XStack alignItems="center" gap="$2">
              <View style={styles.heroIcon}>
                <Heart color={accent} fill={accent} size={16} />
              </View>
              <Text color="white" fontSize="$3" fontWeight="800">
                Heart Rate
              </Text>
            </XStack>
            <YStack gap="$1">
              <XStack alignItems="flex-end" gap="$1">
                <Text color="white" fontSize="$6" fontWeight="900" lineHeight={28}>
                  {bpm ?? "--"}
                </Text>
                <Text color="white" fontSize="$3" fontWeight="700" marginBottom={3}>
                  BPM
                </Text>
              </XStack>
              <XStack
                alignItems="center"
                gap="$2"
                backgroundColor="rgba(255,255,255,0.16)"
                paddingHorizontal="$2"
                paddingVertical={2}
                borderRadius="$full"
                alignSelf="flex-start"
              >
                <View style={styles.goodDot} />
                <Text color="white" fontWeight="800" fontSize="$2">
                  Normal
                </Text>
              </XStack>
            </YStack>
            <XStack gap="$4">
              <Text color="white" fontSize="$2">
                Min <Text fontWeight="800">{min ?? "--"}</Text> BPM
              </Text>
              <Text color="white" fontSize="$2">
                Max <Text fontWeight="800">{max ?? "--"}</Text> BPM
              </Text>
            </XStack>
          </YStack>
        </View>
        <View style={styles.heroImageCol}>
          <Image source={heartHero} style={styles.heroHeartImage} resizeMode="contain" />
        </View>
      </View>
    </View>
  );
}

export function WatchVitalsCard({
  oxygenSaturation,
  sleepHours,
  respiratoryRate,
  scores
}: {
  oxygenSaturation?: number;
  sleepHours?: number;
  respiratoryRate?: number;
  scores?: { oxygen: number; sleep: number; respiratory: number };
}) {
  const vitals = [
    {
      label: "SpO2",
      value: oxygenSaturation ? `${oxygenSaturation}%` : "--",
      score: scores?.oxygen,
      icon: Droplets,
      color: "#2f8df3"
    },
    {
      label: "Sleep",
      value: sleepHours ? `${sleepHours}h` : "--",
      score: scores?.sleep,
      icon: Moon,
      color: "#8848f5"
    },
    {
      label: "Resp. Rate",
      value: respiratoryRate ? `${respiratoryRate}` : "--",
      unit: "br/min",
      score: scores?.respiratory,
      icon: Wind,
      color: "#00afa5"
    }
  ];

  return (
    <GlassCard padding="$3">
      <Text color="$color" fontSize="$3" fontWeight="800" marginBottom="$2">
        Watch vitals
      </Text>
      <XStack justifyContent="space-between" gap="$2">
        {vitals.map((vital, index) => {
          const Icon = vital.icon;
          return (
            <React.Fragment key={vital.label}>
              {index > 0 ? <View style={styles.vitalDivider} /> : null}
              <YStack alignItems="center" gap={4} flex={1}>
                <View style={[styles.tileIcon, { backgroundColor: `${vital.color}18` }]}>
                  <Icon color={vital.color} size={16} />
                </View>
                <Text color="$colorMuted" fontSize="$1" fontWeight="700">
                  {vital.label}
                </Text>
                <Text color="$color" fontSize="$4" fontWeight="900">
                  {vital.value}
                </Text>
                {vital.unit ? (
                  <Text color="$colorMuted" fontSize="$1">
                    {vital.unit}
                  </Text>
                ) : null}
                {vital.score !== undefined ? (
                  <Text fontSize="$1" fontWeight="900" style={{ color: vital.color }}>
                    {vital.score}/100
                  </Text>
                ) : null}
              </YStack>
            </React.Fragment>
          );
        })}
      </XStack>
    </GlassCard>
  );
}

export function WellnessScoreCard({ assessment }: { assessment: WellnessAssessment }) {
  return (
    <GlassCard padding="$3">
      <XStack justifyContent="space-between" gap="$3" flexWrap="wrap">
        <YStack flex={1} minWidth={130}>
          <Text color="$colorMuted" fontSize="$2" fontWeight="700">
            Health Score
          </Text>
          <XStack alignItems="flex-end" gap="$1">
            <Text color="$color" fontSize="$8" fontWeight="900">
              {assessment.scores.health}
            </Text>
            <Text color="$colorMuted" fontSize="$3" marginBottom={5}>
              /100
            </Text>
          </XStack>
          <Text color="$accent" fontSize="$3" fontWeight="900">
            {assessment.scores.rating}
          </Text>
        </YStack>
        <YStack flex={1} minWidth={130}>
          <Text color="$colorMuted" fontSize="$2" fontWeight="700">
            Recovery
          </Text>
          <XStack alignItems="flex-end" gap="$1">
            <Text color="$color" fontSize="$8" fontWeight="900">
              {assessment.scores.recovery}
            </Text>
            <Text color="$colorMuted" fontSize="$3" marginBottom={5}>
              /100
            </Text>
          </XStack>
          <Text color="$colorMuted" fontSize="$2">
            BMI {assessment.profile.bmi} · {assessment.profile.bmiStatus}
          </Text>
        </YStack>
      </XStack>
    </GlassCard>
  );
}

export function WellnessInsightsCard({ insights }: { insights: string[] }) {
  return (
    <GlassCard padding="$3">
      <Text color="$color" fontSize="$4" fontWeight="800" marginBottom="$2">
        Daily Insights
      </Text>
      <YStack gap="$2">
        {insights.length === 0 ? (
          <Text color="$colorMuted" fontSize="$3" lineHeight={20}>
            No insights yet.
          </Text>
        ) : (
          insights.slice(0, 3).map((insight) => (
            <XStack key={insight} gap="$2" alignItems="flex-start">
              <View style={styles.insightDot} />
              <Text color="$colorMuted" fontSize="$3" lineHeight={20} flex={1}>
                {insight}
              </Text>
            </XStack>
          ))
        )}
      </YStack>
    </GlassCard>
  );
}

export function MetricProgressTile({
  icon,
  label,
  value,
  unit,
  goal,
  progress,
  color,
  width
}: {
  icon: "steps" | "calories" | "distance" | "time";
  label: string;
  value: string;
  unit?: string;
  goal?: string;
  progress: number;
  color: string;
  width?: number;
}) {
  const Icon =
    icon === "steps"
      ? Footprints
      : icon === "calories"
        ? Flame
        : icon === "distance"
          ? MapPin
          : Zap;
  const soft = `${color}1f`;
  const hasProgress = Number.isFinite(progress) && progress > 0;
  const percent = hasProgress ? Math.round(progress * 100) : 0;

  return (
    <GlassCard width={width} flex={width ? undefined : 1} minWidth={0}>
      <YStack gap="$2">
        <XStack alignItems="center" gap="$2">
          <View style={[styles.tileIcon, { backgroundColor: soft }]}>
            <Icon color={color} size={18} />
          </View>
          <Text color="$color" fontSize="$3" fontWeight="800">
            {label}
          </Text>
        </XStack>
        <XStack alignItems="flex-end" gap="$1">
          <Text color="$color" fontSize="$6" fontWeight="900">
            {value}
          </Text>
          {unit ? (
            <Text color="$colorMuted" fontSize="$2" marginBottom={3}>
              {unit}
            </Text>
          ) : null}
        </XStack>
        {goal ? (
          <Text color="$colorMuted" fontSize="$2">
            Goal {goal}
          </Text>
        ) : null}
        <XStack alignItems="center" gap="$2">
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(percent, 100)}%`, backgroundColor: color }
              ]}
            />
          </View>
          <Text fontSize="$2" fontWeight="800" style={{ color }}>
            {hasProgress ? `${percent}%` : "--"}
          </Text>
        </XStack>
      </YStack>
    </GlassCard>
  );
}

export function ActivityOverviewCard({ data = [] }: { data?: { value: number; label: string }[] }) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const chartWidth = Math.max(240, Math.min(width - 88, 320));
  const maxValue = Math.max(12000, ...data.map((item) => item.value), 1);

  return (
    <GlassCard flex={1} minWidth={280}>
      <XStack justifyContent="space-between" alignItems="center" marginBottom="$2">
        <Text color="$color" fontSize="$4" fontWeight="800">
          Activity Overview
        </Text>
        <XStack
          backgroundColor="$surface"
          borderColor="$borderColor"
          borderWidth={1}
          borderRadius="$full"
          paddingHorizontal="$2"
          paddingVertical="$1"
        >
          <Text color="$colorMuted" fontWeight="700" fontSize="$2">
            7 Days
          </Text>
        </XStack>
      </XStack>
      {data.length === 0 ? (
        <Text color="$colorMuted" fontSize="$3" paddingVertical="$4" textAlign="center">
          No weekly activity yet.
        </Text>
      ) : (
        <YStack overflow="hidden" width="100%">
          <BarChart
            data={data}
            width={chartWidth}
            height={120}
            frontColor={accent}
            gradientColor={cyan}
            showGradient
            barBorderRadius={8}
            barWidth={14}
            spacing={Math.max(6, Math.floor((chartWidth - 56) / Math.max(data.length, 1) - 14))}
            initialSpacing={6}
            endSpacing={6}
            disableScroll
            adjustToWidth
            yAxisTextStyle={{ color: theme.colorMuted?.val, fontSize: 10 }}
            xAxisLabelTextStyle={{ color: theme.colorMuted?.val, fontSize: 10 }}
            yAxisColor="transparent"
            xAxisColor="transparent"
            rulesColor="rgba(82, 96, 120, 0.12)"
            noOfSections={3}
            maxValue={maxValue}
            isAnimated
          />
        </YStack>
      )}
    </GlassCard>
  );
}

export function ActivityRingsCard({ values }: { values: number[] }) {
  const hasActivity = values.some((value) => Number.isFinite(value) && value > 0);

  return (
    <GlassCard flex={1} minWidth={280}>
      <Text color="$color" fontSize="$4" fontWeight="800" marginBottom="$2">
        Activity Rings
      </Text>
      {hasActivity ? (
        <XStack alignItems="center" justifyContent="space-around" gap="$2" flexWrap="wrap">
          <YStack gap="$2">
            <SmallLegend color={accent} icon={<Footprints color={accent} size={17} />} />
            <SmallLegend color={orange} icon={<Flame color={orange} size={17} />} />
            <SmallLegend color={blue} icon={<MapPin color={blue} size={17} />} />
            <SmallLegend color={purple} icon={<Zap color={purple} size={17} />} />
          </YStack>
          <RingChart values={values} />
        </XStack>
      ) : (
        <Text color="$colorMuted" fontSize="$3" paddingVertical="$4" textAlign="center">
          No activity data yet.
        </Text>
      )}
    </GlassCard>
  );
}

export function RecentActivityCard({ activities = [] }: { activities?: DayActivityEntry[] }) {
  const colors = [accent, orange, blue, purple];

  return (
    <GlassCard flex={1} minWidth={280}>
      <XStack justifyContent="space-between" alignItems="center" marginBottom="$1">
        <Text color="$color" fontSize="$4" fontWeight="800">
          Recent Activity
        </Text>
        <Text color="$accent" fontWeight="800" fontSize="$3">
          See All
        </Text>
      </XStack>
      {activities.length === 0 ? (
        <Text color="$colorMuted" fontSize="$3" paddingVertical="$3">
          No activities recorded yet.
        </Text>
      ) : (
        activities
          .slice(0, 2)
          .map((activity, index) => (
            <RecentRow
              key={activity.id}
              color={colors[index % colors.length]}
              icon={
                index % 2 === 0 ? (
                  <Footprints color="white" size={18} />
                ) : (
                  <Zap color="white" size={18} />
                )
              }
              title={activity.title}
              meta={`${activity.distanceKm ? `${activity.distanceKm} km · ` : ""}${activity.durationMin} min${activity.calories ? ` · ${activity.calories} kcal` : ""}`}
              time={activity.time}
            />
          ))
      )}
    </GlassCard>
  );
}

function SmallLegend({ color, icon }: { color: string; icon: React.ReactNode }) {
  return <View style={[styles.legendIcon, { backgroundColor: `${color}18` }]}>{icon}</View>;
}

function RingChart({ values }: { values: number[] }) {
  const colors = [accent, orange, blue, purple];
  const size = 168;
  const center = size / 2;
  const radii = [70, 56, 42, 28];
  const stroke = 10;
  const percent = Math.round(
    (values.reduce((sum, value) => sum + Math.min(value, 1), 0) / values.length) * 100
  );

  return (
    <YStack alignItems="center" gap="$1">
      <View style={styles.ringWrap}>
        <Svg width={size} height={size}>
          {radii.map((radius, index) => {
            const circumference = 2 * Math.PI * radius;
            return (
              <React.Fragment key={radius}>
                <Circle
                  cx={center}
                  cy={center}
                  r={radius}
                  stroke="#eef5f8"
                  strokeWidth={stroke}
                  fill="none"
                />
                <Circle
                  cx={center}
                  cy={center}
                  r={radius}
                  stroke={colors[index]}
                  strokeWidth={stroke}
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${circumference} ${circumference}`}
                  strokeDashoffset={circumference * (1 - Math.min(values[index], 1))}
                  rotation="-90"
                  origin={`${center}, ${center}`}
                />
              </React.Fragment>
            );
          })}
        </Svg>
        <View style={styles.ringCenter}>
          <Text color="$color" fontSize="$6" fontWeight="900">
            {percent}%
          </Text>
        </View>
      </View>
      <Text color="$colorMuted" fontSize="$2" fontWeight="700">
        Daily Goal
      </Text>
    </YStack>
  );
}

function RecentRow({
  color,
  icon,
  title,
  meta,
  time
}: {
  color: string;
  icon: React.ReactNode;
  title: string;
  meta: string;
  time: string;
}) {
  return (
    <XStack alignItems="center" gap="$2" paddingVertical="$1">
      <View style={[styles.activityIcon, { backgroundColor: color }]}>{icon}</View>
      <YStack flex={1}>
        <Text color="$color" fontSize="$3" fontWeight="800">
          {title}
        </Text>
        <Text color="$colorMuted" fontSize="$2">
          {meta}
        </Text>
      </YStack>
      <Text color="$colorMuted" fontSize="$1">
        {time}
      </Text>
      <ChevronRight color="#9aa7b8" size={16} />
    </XStack>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26
  },
  connectionDot: {
    position: "absolute",
    bottom: 4,
    right: 5,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#23ec73",
    borderWidth: 2,
    borderColor: "#ffffff"
  },
  watchIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "rgba(13, 60, 72, 0.1)",
    shadowOpacity: 1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2
  },
  heroCard: {
    borderRadius: 16,
    padding: 12,
    overflow: "hidden",
    position: "relative",
    shadowColor: "rgba(0, 175, 165, 0.22)",
    shadowOpacity: 1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4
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
    width: 118,
    justifyContent: "center",
    alignItems: "flex-end",
    paddingLeft: 4
  },
  heroHeartImage: {
    width: 118,
    height: 120
  },
  heroIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center"
  },
  goodDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#23ec73"
  },
  tileIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center"
  },
  progressTrack: {
    flex: 1,
    height: 8,
    borderRadius: 999,
    backgroundColor: "#e7f2f2",
    overflow: "hidden"
  },
  progressFill: {
    height: "100%",
    borderRadius: 999
  },
  legendIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center"
  },
  ringWrap: {
    width: 168,
    height: 168,
    alignItems: "center",
    justifyContent: "center"
  },
  ringCenter: {
    position: "absolute",
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center"
  },
  activityIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center"
  },
  vitalDivider: {
    width: 1,
    height: 56,
    backgroundColor: "#e7f2f2"
  },
  insightDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: accent,
    marginTop: 6
  }
});
