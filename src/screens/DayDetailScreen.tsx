import React, { useEffect, useState } from "react";
import { ScrollView, useWindowDimensions } from "react-native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { YStack } from "tamagui";
import { EmptyState } from "../components/feedback/EmptyState";
import { LoadingSkeleton } from "../components/feedback/LoadingSkeleton";
import { FixedScreenHeader, useFixedHeaderHeight } from "../components/layout/FixedScreenHeader";
import {
  DailySummaryCard,
  HistoryActivitiesCard,
  HistoryHeartRateTimelineCard
} from "../components/history/HistoryPageUI";
import { useAuthStore } from "../hooks/store/useAuthStore";
import { HistoryStackParamList } from "../navigation/types";
import { apiGetDayReport } from "../services/api";
import { formatDisplayDate } from "../utils/dates";
import { DayReport } from "../services/types";

export function DayDetailScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<HistoryStackParamList>>();
  const route = useRoute<RouteProp<HistoryStackParamList, "DayDetail">>();
  const token = useAuthStore((state) => state.token);
  const headerHeight = useFixedHeaderHeight(true);
  const tabBarHeight = useBottomTabBarHeight();
  const { width } = useWindowDimensions();
  const horizontalPadding = width < 420 ? 14 : 18;
  const [report, setReport] = useState<DayReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiGetDayReport(route.params.date, token)
      .then((result) => {
        if (active) setReport(result);
      })
      .catch(() => {
        if (active) setReport(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [route.params.date, token]);

  return (
    <YStack flex={1} backgroundColor="$background">
      <FixedScreenHeader
        title={formatDisplayDate(route.params.date)}
        subtitle="Full daily health report"
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        contentContainerStyle={{
          paddingTop: headerHeight + 8,
          paddingHorizontal: horizontalPadding,
          paddingBottom: tabBarHeight + 24,
          gap: 12
        }}
      >
        {loading ? (
          <LoadingSkeleton height={420} />
        ) : !report ? (
          <EmptyState message="No report found for this day." />
        ) : (
          <>
            <DailySummaryCard report={report} />
            <HistoryHeartRateTimelineCard samples={report.heartRateSamples} />
            <HistoryActivitiesCard activities={report.activities} />
          </>
        )}
      </ScrollView>
    </YStack>
  );
}
