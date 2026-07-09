import React from "react";
import { useWindowDimensions } from "react-native";
import { BarChart } from "react-native-gifted-charts";
import { PlatformLineChart } from "../charts/PlatformLineChart";
import { useTheme } from "tamagui";
import { SectionHeader } from "../header/SectionHeader";
import { GlassCard } from "./GlassCard";

type ChartPoint = { value: number; label: string };

type ChartCardProps = {
  title: string;
  data: ChartPoint[];
  type?: "line" | "bar";
  suffix?: string;
};

export function ChartCard({ title, data, type = "line", suffix }: ChartCardProps) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const chartWidth = Math.min(width - 96, 760);
  const accent = theme.accent?.val ?? "#00afa5";
  const cyan = theme.accentSecondary?.val ?? "#13d5c9";
  const muted = theme.colorMuted?.val;
  const border = theme.borderColor?.val;

  return (
    <GlassCard>
      <SectionHeader title={title} />
      {type === "line" ? (
        <PlatformLineChart
          data={data}
          width={chartWidth}
          height={200}
          color={accent}
          thickness={3}
          curved
          areaChart
          startFillColor={accent}
          endFillColor={theme.surface?.val ?? "#ffffff"}
          startOpacity={0.3}
          endOpacity={0.02}
          yAxisTextStyle={{ color: muted }}
          xAxisLabelTextStyle={{ color: muted }}
          yAxisColor={border}
          xAxisColor={border}
          rulesColor={border}
          dataPointsColor={accent}
          noOfSections={4}
          yAxisLabelSuffix={suffix}
          initialSpacing={16}
          isAnimated
        />
      ) : (
        <BarChart
          data={data}
          width={chartWidth}
          height={200}
          frontColor={accent}
          gradientColor={cyan}
          showGradient
          barBorderRadius={8}
          yAxisTextStyle={{ color: muted }}
          xAxisLabelTextStyle={{ color: muted }}
          yAxisColor={border}
          xAxisColor={border}
          rulesColor={border}
          noOfSections={4}
          isAnimated
        />
      )}
    </GlassCard>
  );
}
