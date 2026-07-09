import React, { useMemo } from "react";
import { Platform, View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Stop, Text as SvgText } from "react-native-svg";
import { LineChart } from "react-native-gifted-charts";

type PlatformLineChartProps = React.ComponentProps<typeof LineChart>;

function WebLineChart({
  data = [],
  width = 280,
  height = 170,
  color = "#00afa5",
  maxValue: maxValueProp = 120,
  areaChart,
  startFillColor,
  startOpacity = 0.28,
  endOpacity = 0.02,
  yAxisTextStyle,
  xAxisLabelTextStyle,
  rotateLabel,
  initialSpacing = 8,
  endSpacing = 8,
  spacing,
  noOfSections = 4,
  adjustToWidth
}: PlatformLineChartProps) {
  const maxValue = maxValueProp ?? 120;
  const plotLeft = 34;
  const plotRight = 10;
  const plotTop = 8;
  const plotBottom = rotateLabel ? 34 : 22;
  const chartWidth = width;
  const chartHeight = height;
  const plotWidth = chartWidth - plotLeft - plotRight;
  const plotHeight = chartHeight - plotTop - plotBottom;
  const yLabelColor = (yAxisTextStyle as { color?: string } | undefined)?.color ?? "#64748b";
  const xLabelColor = (xAxisLabelTextStyle as { color?: string } | undefined)?.color ?? "#64748b";
  const xLabelSize = (xAxisLabelTextStyle as { fontSize?: number } | undefined)?.fontSize ?? 10;

  const coords = useMemo(() => {
    if (!data.length) return [];
    const step =
      spacing ??
      (adjustToWidth && data.length > 1
        ? (plotWidth - initialSpacing - endSpacing) / (data.length - 1)
        : plotWidth / Math.max(data.length, 1));
    return data.map((point, index) => {
      const x = plotLeft + initialSpacing + step * index;
      const value = point.value ?? 0;
      const clamped = Math.max(0, Math.min(value, maxValue));
      const y = plotTop + plotHeight - (clamped / maxValue) * plotHeight;
      return { x, y, label: point.label ?? "", value };
    });
  }, [
    adjustToWidth,
    data,
    endSpacing,
    initialSpacing,
    maxValue,
    plotHeight,
    plotLeft,
    plotWidth,
    spacing
  ]);

  const linePath = useMemo(() => {
    if (!coords.length) return "";
    return coords
      .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
      .join(" ");
  }, [coords]);

  const areaPath = useMemo(() => {
    if (!coords.length || !areaChart) return "";
    const baseY = plotTop + plotHeight;
    const first = coords[0];
    const last = coords[coords.length - 1];
    return `${linePath} L ${last.x} ${baseY} L ${first.x} ${baseY} Z`;
  }, [areaChart, coords, linePath, plotHeight, plotTop]);

  const yLabels = useMemo(() => {
    return Array.from({ length: noOfSections + 1 }, (_, index) => {
      const value = Math.round((maxValue / noOfSections) * (noOfSections - index));
      const y = plotTop + (plotHeight / noOfSections) * index;
      return { value, y };
    });
  }, [maxValue, noOfSections, plotHeight, plotTop]);

  const xLabelIndexes = useMemo(() => {
    if (coords.length <= 1) return coords.map((_, index) => index);
    if (coords.length <= 4) return coords.map((_, index) => index);
    const picks = new Set([0, coords.length - 1]);
    const middle = Math.floor(coords.length / 2);
    picks.add(middle);
    return [...picks].sort((a, b) => a - b);
  }, [coords.length]);

  return (
    <View style={{ width: chartWidth, height: chartHeight }}>
      <Svg width={chartWidth} height={chartHeight}>
        {areaChart ? (
          <Defs>
            <LinearGradient id="webAreaFill" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={startFillColor ?? color} stopOpacity={startOpacity} />
              <Stop offset="1" stopColor={startFillColor ?? color} stopOpacity={endOpacity} />
            </LinearGradient>
          </Defs>
        ) : null}
        {yLabels.map((tick) => (
          <SvgText
            key={tick.value}
            x={plotLeft - 6}
            y={tick.y + 4}
            fontSize={10}
            fill={yLabelColor}
            textAnchor="end"
          >
            {tick.value}
          </SvgText>
        ))}
        {areaPath ? <Path d={areaPath} fill="url(#webAreaFill)" /> : null}
        {linePath ? (
          <Path d={linePath} stroke={color} strokeWidth={3} fill="none" strokeLinejoin="round" />
        ) : null}
        {xLabelIndexes.map((index) => {
          const point = coords[index];
          if (!point?.label) return null;
          return (
            <SvgText
              key={`${point.label}-${index}`}
              x={point.x}
              y={chartHeight - 6}
              fontSize={xLabelSize}
              fill={xLabelColor}
              textAnchor="middle"
              transform={rotateLabel ? `rotate(-18, ${point.x}, ${chartHeight - 6})` : undefined}
            >
              {point.label}
            </SvgText>
          );
        })}
      </Svg>
    </View>
  );
}

export function PlatformLineChart(props: PlatformLineChartProps) {
  if (Platform.OS === "web") {
    return <WebLineChart {...props} />;
  }
  return <LineChart {...props} />;
}
