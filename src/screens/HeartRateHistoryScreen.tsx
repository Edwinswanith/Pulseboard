import React, { useEffect, useRef, useState } from "react";
import { RefreshControl, ScrollView, useWindowDimensions } from "react-native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { YStack } from "tamagui";
import { EmptyState } from "../components/feedback/EmptyState";
import { LoadingSkeleton } from "../components/feedback/LoadingSkeleton";
import { FixedScreenHeader, useFixedHeaderHeight } from "../components/layout/FixedScreenHeader";
import {
  HeartRateHero,
  HeartRateInfoButton,
  HeartRateRange,
  HeartRateRangeTabs,
  HeartRateStatsRow,
  HeartRateTrendCard,
  HeartRateZonesCard
} from "../components/history/HeartRatePageUI";
import { BottomSheetWrapper } from "../components/sheets/BottomSheetWrapper";
import { HealthPermissionInfoContent } from "../components/sheets/HealthPermissionInfoContent";
import { useAuthStore } from "../hooks/store/useAuthStore";
import { useHealthStore } from "../hooks/store/useHealthStore";
import { apiGetDayReport, apiGetHistory } from "../services/api";
import { buildHeartRateRangePoints } from "../services/heartRateChart";
import { HeartRatePoint } from "../services/health/types";
import { loadTodaySummary } from "../services/userHealth";
import { todayIso } from "../utils/dates";

export function HeartRateHistoryScreen() {
  const token = useAuthStore((state) => state.token);
  const summary = useHealthStore((state) => state.summary);
  const setSummary = useHealthStore((state) => state.setSummary);
  const tabBarHeight = useBottomTabBarHeight();
  const headerHeight = useFixedHeaderHeight(true);
  const { width } = useWindowDimensions();
  const horizontalPadding = width < 420 ? 14 : 18;
  const infoSheetRef = useRef<BottomSheetModal>(null);
  const [range, setRange] = useState<HeartRateRange>("today");
  const [points, setPoints] = useState<HeartRatePoint[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  async function load(selectedRange = range) {
    if (!token) {
      setPoints([]);
      return;
    }

    setPoints(null);
    try {
      if (selectedRange === "today") {
        const report = await apiGetDayReport(todayIso(), token);
        setPoints(
          report.heartRateSamples.map((sample) => ({ time: sample.time, bpm: sample.bpm }))
        );
        return;
      }

      const history = await apiGetHistory(selectedRange, token);
      setPoints(buildHeartRateRangePoints(history, selectedRange));
    } catch {
      setPoints([]);
    }
  }

  useEffect(() => {
    void load(range);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range, token]);

  async function refreshAll() {
    setRefreshing(true);
    const latest = await loadTodaySummary(token);
    if (latest) setSummary(latest);
    await load();
    setRefreshing(false);
  }

  const chartTitle =
    range === "today"
      ? "Heart rate today"
      : range === "7d"
        ? "Heart rate · 7 days"
        : range === "30d"
          ? "Heart rate · 30 days"
          : "Heart rate · 90 days";

  const updatedAt = summary?.syncedAt
    ? new Date(summary.syncedAt).toLocaleTimeString(undefined, {
        hour: "numeric",
        minute: "2-digit"
      })
    : "--";

  return (
    <YStack flex={1} backgroundColor="$background">
      <FixedScreenHeader
        title="Heart Rate"
        subtitle="Track your heart health"
        rightAction={<HeartRateInfoButton onPress={() => infoSheetRef.current?.present()} />}
      />
      <ScrollView
        contentContainerStyle={{
          paddingTop: headerHeight + 8,
          paddingHorizontal: horizontalPadding,
          paddingBottom: tabBarHeight + 24,
          gap: 12
        }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshAll} />}
      >
        <HeartRateHero
          bpm={summary?.heartRateLatest}
          updatedAt={updatedAt}
          onRefresh={() => void refreshAll()}
        />
        <HeartRateStatsRow
          min={summary?.heartRateMin}
          avg={summary?.heartRateAvg}
          max={summary?.heartRateMax}
        />
        <HeartRateRangeTabs range={range} onChange={setRange} />
        {points === null ? (
          <LoadingSkeleton height={220} />
        ) : points.length === 0 ? (
          <EmptyState message="No heart rate data for this range yet." />
        ) : (
          <HeartRateTrendCard points={points} title={chartTitle} range={range} />
        )}
        <HeartRateZonesCard points={points ?? []} />
      </ScrollView>

      <BottomSheetWrapper ref={infoSheetRef} snapPoints={["45%"]}>
        <HealthPermissionInfoContent />
      </BottomSheetWrapper>
    </YStack>
  );
}
