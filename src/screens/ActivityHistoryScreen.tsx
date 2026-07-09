import React, { useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, useWindowDimensions } from "react-native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { YStack } from "tamagui";
import { EmptyState } from "../components/feedback/EmptyState";
import { LoadingSkeleton } from "../components/feedback/LoadingSkeleton";
import { FixedScreenHeader, useFixedHeaderHeight } from "../components/layout/FixedScreenHeader";
import {
  DailySummaryCard,
  HistoryActivitiesCard,
  HistoryCalendarButton,
  HistoryDateSelector,
  HistoryHeartRateTimelineCard
} from "../components/history/HistoryPageUI";
import { BottomSheetWrapper } from "../components/sheets/BottomSheetWrapper";
import { HistoryCalendarSheet } from "../components/sheets/HistoryCalendarSheet";
import { useAuthStore } from "../hooks/store/useAuthStore";
import { HistoryStackParamList } from "../navigation/types";
import { apiGetDayReport, apiGetHistory } from "../services/api";
import { DayReport, DaySummary } from "../services/types";

type Range = "today" | "7d" | "30d";

function toDatePill(iso: string) {
  const date = new Date(`${iso}T12:00:00`);
  return {
    iso,
    weekday: date.toLocaleDateString(undefined, { weekday: "short" }),
    day: date.getDate().toString()
  };
}

export function ActivityHistoryScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<HistoryStackParamList>>();
  const token = useAuthStore((state) => state.token);
  const tabBarHeight = useBottomTabBarHeight();
  const headerHeight = useFixedHeaderHeight(true);
  const { width } = useWindowDimensions();
  const horizontalPadding = width < 420 ? 14 : 18;
  const sheetRef = useRef<BottomSheetModal>(null);
  const [range, setRange] = useState<Range>("7d");
  const [days, setDays] = useState<DaySummary[] | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [report, setReport] = useState<DayReport | null>(null);
  const [reportLoading, setReportLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setDays(null);
    apiGetHistory(range, token)
      .then((items) => {
        if (!active) return;
        setDays(items);
        setSelectedDate(items[0]?.date || "");
      })
      .catch(() => {
        if (!active) return;
        setDays([]);
        setSelectedDate("");
      });
    return () => {
      active = false;
    };
  }, [range, token]);

  useEffect(() => {
    if (!selectedDate) return;
    let active = true;
    setReportLoading(true);
    apiGetDayReport(selectedDate, token)
      .then((result) => {
        if (active) setReport(result);
      })
      .catch(() => {
        if (active) setReport(null);
      })
      .finally(() => {
        if (active) setReportLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDate, token]);

  const datePills = useMemo(() => {
    const pills = (days ?? []).map((day) => toDatePill(day.date)).reverse();
    if (selectedDate && !pills.some((pill) => pill.iso === selectedDate)) {
      pills.unshift(toDatePill(selectedDate));
    }
    return pills;
  }, [days, selectedDate]);
  const availableDates = useMemo(() => (days ?? []).map((day) => day.date), [days]);

  function handleCalendarDate(iso: string) {
    setSelectedDate(iso);
    sheetRef.current?.dismiss();
  }

  return (
    <YStack flex={1} backgroundColor="$background">
      <FixedScreenHeader
        title="History"
        subtitle="Your daily health reports"
        rightAction={<HistoryCalendarButton onPress={() => sheetRef.current?.present()} />}
      />
      <ScrollView
        contentContainerStyle={{
          paddingTop: headerHeight + 8,
          paddingHorizontal: horizontalPadding,
          paddingBottom: tabBarHeight + 24,
          gap: 12
        }}
      >
        {days === null ? (
          <LoadingSkeleton height={120} />
        ) : days.length === 0 ? (
          <EmptyState message="No activity data for this range yet." />
        ) : (
          <>
            <HistoryDateSelector
              dates={datePills}
              selectedDate={selectedDate}
              onSelect={setSelectedDate}
            />
            {reportLoading || !report ? (
              <LoadingSkeleton height={420} />
            ) : (
              <>
                <DailySummaryCard report={report} />
                <HistoryHeartRateTimelineCard samples={report.heartRateSamples} />
                <HistoryActivitiesCard
                  activities={report.activities}
                  onViewAll={() => navigation.navigate("DayDetail", { date: selectedDate })}
                />
              </>
            )}
          </>
        )}
      </ScrollView>

      <BottomSheetWrapper ref={sheetRef} snapPoints={["72%"]}>
        <HistoryCalendarSheet
          range={range}
          selectedDate={selectedDate}
          availableDates={availableDates}
          onRangeChange={setRange}
          onSelectDate={handleCalendarDate}
        />
      </BottomSheetWrapper>
    </YStack>
  );
}
