import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { Text, XStack, YStack } from "tamagui";
import { FilterOptionList } from "./FilterOptionList";

type HistoryRange = "today" | "7d" | "30d";

type HistoryCalendarSheetProps = {
  range: HistoryRange;
  selectedDate: string;
  availableDates: string[];
  onRangeChange: (range: HistoryRange) => void;
  onSelectDate: (iso: string) => void;
};

const rangeOptions: { value: HistoryRange; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" }
];

const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function pad(value: number) {
  return value.toString().padStart(2, "0");
}

function toIso(year: number, month: number, day: number) {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

function buildMonthGrid(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [];

  for (let index = 0; index < firstDay; index += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(day);
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return cells;
}

export function HistoryCalendarSheet({
  range,
  selectedDate,
  availableDates,
  onRangeChange,
  onSelectDate
}: HistoryCalendarSheetProps) {
  const today = new Date();
  const initial = selectedDate ? new Date(`${selectedDate}T12:00:00`) : today;
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());
  const availableSet = useMemo(() => new Set(availableDates), [availableDates]);
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric"
  });
  const grid = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  function shiftMonth(delta: number) {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }

  return (
    <YStack gap="$3">
      <FilterOptionList title="Range" options={rangeOptions} value={range} onChange={onRangeChange} />
      <YStack gap="$2">
        <XStack alignItems="center" justifyContent="space-between">
          <Text color="$color" fontSize="$4" fontWeight="800">
            {monthLabel}
          </Text>
          <XStack gap="$1">
            <Pressable onPress={() => shiftMonth(-1)} style={styles.navButton} accessibilityLabel="Previous month">
              <ChevronLeft color="#526078" size={18} />
            </Pressable>
            <Pressable onPress={() => shiftMonth(1)} style={styles.navButton} accessibilityLabel="Next month">
              <ChevronRight color="#526078" size={18} />
            </Pressable>
          </XStack>
        </XStack>
        <View style={styles.weekdayRow}>
          {weekdayLabels.map((label) => (
            <Text key={label} color="$colorMuted" fontSize="$1" fontWeight="700" style={styles.weekdayCell}>
              {label}
            </Text>
          ))}
        </View>
        <View style={styles.grid}>
          {grid.map((day, index) => {
            if (!day) {
              return <View key={`empty-${index}`} style={styles.dayCell} />;
            }

            const iso = toIso(viewYear, viewMonth, day);
            const selected = iso === selectedDate;
            const hasData = availableSet.has(iso);
            const isFuture = iso > toIso(today.getFullYear(), today.getMonth(), today.getDate());

            return (
              <Pressable
                key={iso}
                disabled={isFuture}
                onPress={() => onSelectDate(iso)}
                style={[
                  styles.dayCell,
                  selected && styles.dayCellSelected,
                  hasData && !selected && styles.dayCellHasData,
                  isFuture && styles.dayCellDisabled
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Select ${iso}`}
              >
                <Text
                  color={selected ? "white" : isFuture ? "$colorMuted" : "$color"}
                  fontSize="$3"
                  fontWeight={selected ? "900" : "700"}
                >
                  {day}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </YStack>
    </YStack>
  );
}

const styles = StyleSheet.create({
  navButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f3f7f8"
  },
  weekdayRow: {
    flexDirection: "row"
  },
  weekdayCell: {
    width: `${100 / 7}%`,
    textAlign: "center"
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap"
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12
  },
  dayCellSelected: {
    backgroundColor: "#00afa5"
  },
  dayCellHasData: {
    backgroundColor: "#eafbfa"
  },
  dayCellDisabled: {
    opacity: 0.35
  }
});
