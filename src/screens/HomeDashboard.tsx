import React, { useEffect, useMemo, useState } from "react";
import { RefreshControl, useWindowDimensions } from "react-native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { CompositeNavigationProp, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import Animated, { useAnimatedScrollHandler, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { XStack, YStack } from "tamagui";
import { DashboardSection } from "../components/layout/DashboardSection";
import { useFixedHeaderHeight } from "../components/layout/FixedScreenHeader";
import {
  ActivityOverviewCard,
  ActivityRingsCard,
  DashboardHeader,
  HeartRateHeroCard,
  MetricProgressTile,
  RecentActivityCard,
  WatchVitalsCard,
  WellnessInsightsCard,
  WellnessScoreCard
} from "../components/dashboard/ReferenceDashboardCards";
import { ErrorState } from "../components/feedback/ErrorState";
import { useAuthStore } from "../hooks/store/useAuthStore";
import { useHealthStore } from "../hooks/store/useHealthStore";
import { apiGetDayReport, apiGetHistory } from "../services/api";
import { healthProvider } from "../services/health";
import { DayActivityEntry, DaySummary } from "../services/types";
import { loadTodaySummary } from "../services/userHealth";
import { buildWellnessAssessment } from "../services/wellnessScoring";
import { todayIso } from "../utils/dates";
import { MainStackParamList, MainTabParamList } from "../navigation/types";

type DashboardNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, "Home">,
  NativeStackNavigationProp<MainStackParamList>
>;

export function HomeDashboard() {
  const navigation = useNavigation<DashboardNavigation>();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const summary = useHealthStore((state) => state.summary);
  const status = useHealthStore((state) => state.status);
  const setSummary = useHealthStore((state) => state.setSummary);
  const setStatus = useHealthStore((state) => state.setStatus);
  const [loadError, setLoadError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [weeklySteps, setWeeklySteps] = useState<{ value: number; label: string }[]>([]);
  const [history, setHistory] = useState<DaySummary[]>([]);
  const [recentActivities, setRecentActivities] = useState<DayActivityEntry[]>([]);
  const scrollY = useSharedValue(0);
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const headerHeight = useFixedHeaderHeight(true);
  const { width } = useWindowDimensions();
  const isWide = width >= 860;
  const horizontalPadding = width < 420 ? 14 : 18;
  const metricTileWidth = Math.floor((width - horizontalPadding * 2 - 8) / 2);

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function load() {
    try {
      setLoadError(false);
      const [todaySummary, deviceStatus, history, todayReport] = await Promise.all([
        loadTodaySummary(token),
        healthProvider.getDeviceStatus(),
        token ? apiGetHistory("7d", token).catch(() => []) : Promise.resolve([]),
        token ? apiGetDayReport(todayIso(), token).catch(() => null) : Promise.resolve(null)
      ]);
      if (todaySummary) setSummary(todaySummary);
      setStatus(deviceStatus);
      setHistory(history);
      setWeeklySteps(
        [...history].reverse().map((day) => ({
          value: day.steps,
          label: new Date(`${day.date}T12:00:00`).toLocaleDateString(undefined, {
            weekday: "short"
          })
        }))
      );
      setRecentActivities(todayReport?.activities ?? []);
    } catch {
      setLoadError(true);
    }
  }

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    }
  });

  const steps = summary?.steps ?? 0;
  const calories = summary?.activeCalories ?? 0;
  const distance = summary?.distance ?? 0;
  const activeMinutes = recentActivities.reduce(
    (total, activity) => total + activity.durationMin,
    0
  );
  const hasHealthData = Boolean(
    summary &&
    [
      summary.heartRateLatest,
      summary.heartRateAvg,
      summary.steps,
      summary.activeCalories,
      summary.distance,
      summary.oxygenSaturation,
      summary.sleepHours,
      summary.respiratoryRate,
      activeMinutes
    ].some((value) => Number(value) > 0)
  );
  const sevenDayHeartRateAvg = average(history.map((day) => day.heartRateAvg).filter(Boolean));
  const thirtyDayHeartRateAvg = sevenDayHeartRateAvg;
  const assessment = useMemo(
    () =>
      buildWellnessAssessment({
        user,
        summary,
        activeMinutes,
        sevenDayHeartRateAvg,
        thirtyDayHeartRateAvg
      }),
    [activeMinutes, sevenDayHeartRateAvg, thirtyDayHeartRateAvg, summary, user]
  );
  const isDeviceConnected = Boolean(
    status && status.permissionStatus === "granted" && !status.demoMode
  );

  if (loadError) {
    return (
      <YStack flex={1} backgroundColor="$background" padding="$5">
        <ErrorState message="Couldn't load your health dashboard." onRetry={load} />
      </YStack>
    );
  }

  return (
    <YStack flex={1} backgroundColor="$background">
      <YStack
        position="absolute"
        top={0}
        left={0}
        right={0}
        zIndex={20}
        paddingTop={insets.top + 8}
        paddingBottom="$2"
        paddingHorizontal={horizontalPadding}
        backgroundColor="$background"
        borderBottomWidth={1}
        borderBottomColor="$borderColor"
        maxWidth={isWide ? 960 : 680}
        alignSelf="center"
        width="100%"
      >
        <DashboardHeader
          name={user?.name || "there"}
          onConnect={() => navigation.navigate("ConnectDevice")}
          connected={isDeviceConnected}
        />
      </YStack>
      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={{
          flexGrow: 1,
          width: "100%",
          maxWidth: isWide ? 960 : 680,
          alignSelf: "center",
          paddingTop: headerHeight + 8,
          paddingHorizontal: horizontalPadding,
          paddingBottom: tabBarHeight + 16,
          gap: 12
        }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <DashboardSection tag="Heart Rate">
          <HeartRateHeroCard
            bpm={summary?.heartRateLatest}
            min={summary?.heartRateMin}
            max={summary?.heartRateMax}
          />
        </DashboardSection>
        <DashboardSection tag="Watch Vitals">
          <WatchVitalsCard
            oxygenSaturation={summary?.oxygenSaturation}
            sleepHours={summary?.sleepHours}
            respiratoryRate={summary?.respiratoryRate}
            scores={
              hasHealthData
                ? {
                    oxygen: assessment.scores.oxygen,
                    sleep: assessment.scores.sleep,
                    respiratory: assessment.scores.respiratory
                  }
                : undefined
            }
          />
        </DashboardSection>
        {hasHealthData ? (
          <DashboardSection tag="Wellness Score">
            <WellnessScoreCard assessment={assessment} />
          </DashboardSection>
        ) : null}
        <DashboardSection tag="Daily Metrics">
          <XStack flexWrap="wrap" gap="$2" justifyContent="space-between">
            <MetricProgressTile
              icon="steps"
              label="Steps"
              value={steps ? steps.toLocaleString() : "--"}
              goal={hasHealthData ? assessment.targets.steps.toLocaleString() : undefined}
              progress={hasHealthData ? steps / assessment.targets.steps : 0}
              color="#10c878"
              width={isWide ? undefined : metricTileWidth}
            />
            <MetricProgressTile
              icon="calories"
              label="Calories"
              value={calories ? calories.toLocaleString() : "--"}
              unit="kcal"
              goal={hasHealthData ? `${assessment.targets.calories} kcal` : undefined}
              progress={hasHealthData ? calories / assessment.targets.calories : 0}
              color="#ff8a00"
              width={isWide ? undefined : metricTileWidth}
            />
            <MetricProgressTile
              icon="distance"
              label="Distance"
              value={distance ? distance.toFixed(2) : "--"}
              unit="km"
              goal={hasHealthData ? `${assessment.targets.distanceKm} km` : undefined}
              progress={hasHealthData ? distance / assessment.targets.distanceKm : 0}
              color="#2f8df3"
              width={isWide ? undefined : metricTileWidth}
            />
            <MetricProgressTile
              icon="time"
              label="Active Time"
              value={activeMinutes ? `${activeMinutes}` : "--"}
              unit="min"
              goal={hasHealthData ? `${assessment.targets.activeMinutes} min` : undefined}
              progress={hasHealthData ? activeMinutes / assessment.targets.activeMinutes : 0}
              color="#8848f5"
              width={isWide ? undefined : metricTileWidth}
            />
          </XStack>
        </DashboardSection>
        <DashboardSection tag="Weekly Overview">
          <XStack flexWrap="wrap" gap="$2" alignItems="stretch">
            <ActivityOverviewCard data={weeklySteps} />
            <ActivityRingsCard
              values={
                hasHealthData
                  ? [
                      steps / assessment.targets.steps,
                      calories / assessment.targets.calories,
                      distance / assessment.targets.distanceKm,
                      activeMinutes / assessment.targets.activeMinutes
                    ]
                  : [0, 0, 0, 0]
              }
            />
          </XStack>
        </DashboardSection>
        <DashboardSection tag="Insights">
          <WellnessInsightsCard insights={hasHealthData ? assessment.insights : []} />
        </DashboardSection>
        <DashboardSection tag="Recent">
          <RecentActivityCard activities={recentActivities} />
        </DashboardSection>
      </Animated.ScrollView>
    </YStack>
  );
}

function average(values: number[]) {
  if (!values.length) return undefined;
  return values.reduce((total, value) => total + value, 0) / values.length;
}
