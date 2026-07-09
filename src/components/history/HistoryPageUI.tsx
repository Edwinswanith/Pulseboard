import React from "react";
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Activity, Calendar, ChevronRight, Droplets, Flame, Footprints, Heart, MapPin, Moon, Share2, Wind } from "lucide-react-native";
import { PlatformLineChart } from "../charts/PlatformLineChart";
import { Text, XStack, YStack, useTheme } from "tamagui";
import { GlassCard } from "../cards/GlassCard";
import { HeaderIconButton } from "../buttons/HeaderIconButton";
import { DayActivityEntry, DayHeartRateSample, DayReport } from "../../services/types";

const accent = "#00afa5";

export function HistoryCalendarButton({ onPress }: { onPress?: () => void }) {
  return (
    <HeaderIconButton onPress={onPress} accessibilityLabel="Choose date range">
      <Calendar color="#526078" size={18} />
    </HeaderIconButton>
  );
}

export function HistoryDateSelector({
  dates,
  selectedDate,
  onSelect
}: {
  dates: { iso: string; weekday: string; day: string }[];
  selectedDate: string;
  onSelect: (iso: string) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateRow}>
      {dates.map((item) => {
        const active = item.iso === selectedDate;
        return (
          <Pressable key={item.iso} onPress={() => onSelect(item.iso)} style={[styles.datePill, active && styles.datePillActive]}>
            <Text color={active ? "white" : "$colorMuted"} fontSize="$1" fontWeight="700">
              {item.weekday}
            </Text>
            <Text color={active ? "white" : "$color"} fontSize="$4" fontWeight="900">
              {item.day}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function DailySummaryCard({ report }: { report: DayReport }) {
  const { width } = useWindowDimensions();
  const tileWidth = Math.floor((Math.min(width, 680) - 88) / 2 - 4);

  const metrics = [
    {
      label: "Steps",
      value: report.steps.toLocaleString(),
      unit: "steps",
      icon: Footprints,
      accentColor: "#00afa5",
      gradient: ["#dff7f5", "#eefcfa", "#f8fffe"] as const
    },
    {
      label: "Calories",
      value: `${report.activeCalories}`,
      unit: "kcal",
      icon: Flame,
      accentColor: "#ff8a00",
      gradient: ["#fff1e3", "#fff6eb", "#fffcf8"] as const
    },
    {
      label: "Distance",
      value: `${report.distance}`,
      unit: "km",
      icon: MapPin,
      accentColor: "#8848f5",
      gradient: ["#f0ebff", "#f6f2ff", "#fbf9ff"] as const
    },
    {
      label: "HR Min",
      value: `${report.heartRateMin}`,
      unit: "bpm",
      icon: Heart,
      accentColor: "#6366f1",
      gradient: ["#ecebff", "#f3f2ff", "#faf9ff"] as const
    },
    {
      label: "HR Avg",
      value: `${report.heartRateAvg}`,
      unit: "bpm",
      icon: Heart,
      accentColor: "#ef4444",
      gradient: ["#ffe8ec", "#fff1f4", "#fff8fa"] as const
    },
    {
      label: "HR Max",
      value: `${report.heartRateMax}`,
      unit: "bpm",
      icon: Heart,
      accentColor: "#e11d48",
      gradient: ["#ffe4ea", "#fff0f4", "#fff8fa"] as const
    },
    {
      label: "SpO2",
      value: report.oxygenSaturation ? `${report.oxygenSaturation}` : "--",
      unit: "%",
      icon: Droplets,
      accentColor: "#2f8df3",
      gradient: ["#e7f2ff", "#f0f7ff", "#f8fbff"] as const
    },
    {
      label: "Sleep",
      value: report.sleepHours ? `${report.sleepHours}` : "--",
      unit: "hrs",
      icon: Moon,
      accentColor: "#6366f1",
      gradient: ["#ecebff", "#f4f3ff", "#faf9ff"] as const
    },
    {
      label: "Resp. Rate",
      value: report.respiratoryRate ? `${report.respiratoryRate}` : "--",
      unit: "br/min",
      icon: Wind,
      accentColor: "#14b8a6",
      gradient: ["#e2fbf7", "#eefcf9", "#f7fffd"] as const
    }
  ];

  return (
    <GlassCard>
      <XStack justifyContent="space-between" alignItems="center" marginBottom="$2">
        <Text color="$color" fontSize="$4" fontWeight="800">
          Daily summary
        </Text>
        <Share2 color="#526078" size={18} />
      </XStack>
      <View style={styles.metricGrid}>
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <LinearGradient
              key={metric.label}
              colors={[...metric.gradient]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[
                styles.metricTile,
                { width: tileWidth, borderColor: `${metric.accentColor}22` }
              ]}
            >
              <View
                style={[
                  styles.metricIconCol,
                  { backgroundColor: `${metric.accentColor}18` }
                ]}
              >
                <Icon
                  color={metric.accentColor}
                  size={34}
                  strokeWidth={2.2}
                  {...(metric.icon === Heart ? { fill: metric.accentColor } : {})}
                />
              </View>
              <View style={styles.metricInfoCol}>
                <Text color="$colorMuted" fontSize="$1" fontWeight="700">
                  {metric.label}
                </Text>
                <Text color="$color" fontSize="$4" fontWeight="900" numberOfLines={1}>
                  {metric.value}
                </Text>
                <Text color="$colorMuted" fontSize="$1" fontWeight="600">
                  {metric.unit}
                </Text>
              </View>
            </LinearGradient>
          );
        })}
      </View>
    </GlassCard>
  );
}

export function HistoryHeartRateTimelineCard({ samples }: { samples: DayHeartRateSample[] }) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const chartWidth = Math.max(240, Math.min(width - 88, 320));
  const data = samples.map((sample) => ({ value: sample.bpm, label: sample.time }));

  return (
    <GlassCard>
      <XStack justifyContent="space-between" alignItems="center" marginBottom="$2">
        <Text color="$color" fontSize="$4" fontWeight="800">
          Heart rate timeline
        </Text>
        <XStack backgroundColor="$surface" borderColor="$borderColor" borderWidth={1} borderRadius="$full" paddingHorizontal="$2" paddingVertical="$1">
          <Text color="$colorMuted" fontSize="$2" fontWeight="700">
            BPM
          </Text>
        </XStack>
      </XStack>
      <YStack overflow="hidden" width="100%">
        <PlatformLineChart
          data={data}
          width={chartWidth}
          height={160}
          color={accent}
          thickness={3}
          curved
          areaChart
          startFillColor={accent}
          endFillColor={theme.surface?.val ?? "#ffffff"}
          startOpacity={0.24}
          endOpacity={0.02}
          dataPointsColor={accent}
          dataPointsRadius={3}
          yAxisTextStyle={{ color: theme.colorMuted?.val, fontSize: 10 }}
          xAxisLabelTextStyle={{ color: theme.colorMuted?.val, fontSize: 10 }}
          yAxisColor="transparent"
          xAxisColor="transparent"
          rulesColor="rgba(82, 96, 120, 0.12)"
          noOfSections={4}
          maxValue={120}
          initialSpacing={8}
          endSpacing={8}
          disableScroll
          adjustToWidth
          isAnimated
        />
      </YStack>
    </GlassCard>
  );
}

export function HistoryActivitiesCard({
  activities,
  onViewAll
}: {
  activities: DayActivityEntry[];
  onViewAll?: () => void;
}) {
  const colors = [accent, "#ff8a00", "#2f8df3", "#8848f5"];

  return (
    <GlassCard>
      <Text color="$color" fontSize="$4" fontWeight="800" marginBottom="$2">
        Activities
      </Text>
      <YStack gap="$1">
        {activities.map((activity, index) => (
          <XStack
            key={activity.id}
            alignItems="center"
            gap="$2"
            paddingVertical="$2"
            borderBottomWidth={index === activities.length - 1 ? 0 : 1}
            borderBottomColor="$borderColor"
          >
            <View style={[styles.activityIcon, { backgroundColor: colors[index % colors.length] }]}>
              {index % 2 === 0 ? (
                <Footprints color="white" size={16} />
              ) : (
                <Activity color="white" size={16} />
              )}
            </View>
            <YStack flex={1}>
              <Text color="$color" fontSize="$3" fontWeight="800">
                {activity.title}
              </Text>
              <Text color="$colorMuted" fontSize="$1">
                {activity.time} · {activity.durationMin} min
                {activity.distanceKm ? ` · ${activity.distanceKm} km` : ""}
                {activity.calories ? ` · ${activity.calories} kcal` : ""}
              </Text>
            </YStack>
            <ChevronRight color="#9aa7b8" size={16} />
          </XStack>
        ))}
      </YStack>
      {onViewAll ? (
        <Pressable onPress={onViewAll} style={styles.viewAll}>
          <Text color={accent} fontSize="$3" fontWeight="800">
            View all activities
          </Text>
          <ChevronRight color={accent} size={16} />
        </Pressable>
      ) : null}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  dateRow: {
    gap: 8,
    paddingVertical: 2
  },
  datePill: {
    width: 58,
    paddingVertical: 8,
    borderRadius: 16,
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e7f2f2"
  },
  datePillActive: {
    backgroundColor: accent,
    borderColor: accent
  },
  metricGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "space-between"
  },
  metricTile: {
    flexDirection: "row",
    alignItems: "stretch",
    minHeight: 84,
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 8,
    overflow: "hidden",
    borderWidth: 1
  },
  metricIconCol: {
    width: 58,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch",
    borderRadius: 14,
    marginRight: 10
  },
  metricInfoCol: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
    gap: 2
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center"
  },
  viewAll: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4
  }
});
