import "@/index.css";

import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { mountWidget } from "skybridge/web";
import { z } from "zod";
import { generateDistinctColors, useToolInfo } from "../helpers";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const schema = {
  chartType: z
    .enum(["bar", "line", "area", "pie"])
    .describe("The type of chart to create."),
  data: z
    .array(
      z.object({
        name: z.string().describe("Data label / label for the x axis."),
        values: z.array(
          z.object({
            name: z.string().describe("The name of the data point."),
            value: z.number().describe("The value of the data point."),
          })
        ),
      })
    )
    .describe("The data to create the chart from."),
};

type DataType = z.infer<typeof schema.data>;

const transformInputToChartData = (input: DataType) => {
  const chartData = [];

  for (const item of input) {
    const element = {
      name: item.name,
    } as Record<string, string | number>;

    for (const value of item.values) {
      element[value.name] = value.value;
    }

    chartData.push(element);
  }

  return chartData;
};

const transformInputIntoPieData = (input: DataType) => {
  const pieData = [];

  for (const item of input[0].values) {
    pieData.push({ name: item.name, value: item.value });
  }

  return pieData;
};

const funnyMessages = [
  "Drawing chart...",
  "Counting pixels...",
  "Herding data points...",
  "Teaching bars to stand straight...",
  "Convincing pie slices to share...",
  "Aligning the legends...",
  "Calibrating the awesome meter...",
  "Sharpening the data points...",
  "Waking up the chart gnomes...",
  "Polishing the bars...",
  "Stretching the axes...",
  "Summoning the tooltip spirits...",
  "Mixing colors in the lab...",
  "Bribing the rendering engine...",
  "Almost there... probably...",
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const sortedPayload = [...payload].sort((a, b) => b.value - a.value);

    return (
      <div style={{
        backgroundColor: 'white',
        padding: '12px',
        border: '1px solid #ccc',
        borderRadius: '4px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
      }}>
        <p style={{ fontWeight: 'bold', marginBottom: '8px', color: '#333' }}>{label}</p>
        {sortedPayload.map((entry, index) => (
          <p key={index} style={{ margin: '4px 0', color: entry.color, fontSize: '14px' }}>
            {entry.name}: {entry.value.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

function Chart() {
  const { input, output } = useToolInfo<"chart">();
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    if (!output) {
      const interval = setInterval(() => {
        setMessageIndex((prev) => (prev + 1) % funnyMessages.length);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [output]);

  if (!output) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '400px',
        gap: '20px'
      }}>
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"
          style={{
            animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
          }}>
          <style>{`
            @keyframes pulse {
              0%, 100% { opacity: 1; transform: scale(1); }
              50% { opacity: 0.7; transform: scale(1.05); }
            }
            @keyframes slideUp {
              0% { transform: translateY(0); }
              50% { transform: translateY(-4px); }
              100% { transform: translateY(0); }
            }
          `}</style>
          <rect width="64" height="64" rx="14" fill="url(#bgGradient)" />
          <rect x="12" y="36" width="8" height="16" rx="2" fill="white" fillOpacity="0.9" style={{ animation: 'slideUp 1.5s ease-in-out infinite' }} />
          <rect x="24" y="24" width="8" height="28" rx="2" fill="white" style={{ animation: 'slideUp 1.5s ease-in-out 0.2s infinite' }} />
          <rect x="36" y="30" width="8" height="22" rx="2" fill="white" fillOpacity="0.9" style={{ animation: 'slideUp 1.5s ease-in-out 0.4s infinite' }} />
          <rect x="48" y="18" width="8" height="34" rx="2" fill="white" style={{ animation: 'slideUp 1.5s ease-in-out 0.6s infinite' }} />
          <path d="M16 32 L28 22 L40 26 L52 14" stroke="url(#lineGradient)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="16" cy="32" r="3" fill="#fff" />
          <circle cx="28" cy="22" r="3" fill="#fff" />
          <circle cx="40" cy="26" r="3" fill="#fff" />
          <circle cx="52" cy="14" r="3" fill="#fff" />
          <defs>
            <linearGradient id="bgGradient" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
              <stop stopColor="#EF4444" />
              <stop offset="1" stopColor="#DC2626" />
            </linearGradient>
            <linearGradient id="lineGradient" x1="16" y1="32" x2="52" y2="14" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FCD34D" />
              <stop offset="1" stopColor="#FBBF24" />
            </linearGradient>
          </defs>
        </svg>
        <div style={{ color: '#666', fontSize: '14px' }}>{funnyMessages[messageIndex]}</div>
      </div>
    );
  }

  const chartData = input.chartType === "pie" ?
    transformInputIntoPieData(input.data) :
    transformInputToChartData(input.data);

  const isAnimationActive = true;

  const dataSeriesKeys = Object.keys(chartData[0]).filter(
    (key) => key !== "name"
  );

  const numColors = input.chartType === "pie" ? chartData.length : dataSeriesKeys.length;

  const colors = generateDistinctColors(numColors);

  const dataSeries = dataSeriesKeys.map((key, index) => ({
    dataKey: key,
    color: colors[index],
  }));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let ChartComponent: React.ComponentType<any> = BarChart;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let DataSeriesComponent: React.ComponentType<any> = Bar;

  if (input.chartType === "bar") {
    ChartComponent = BarChart;
    DataSeriesComponent = Bar;
  } else if (input.chartType === "line") {
    ChartComponent = LineChart;
    DataSeriesComponent = Line;
  } else if (input.chartType === "area") {
    ChartComponent = AreaChart;
    DataSeriesComponent = Area;
  } else if (input.chartType === "pie") {
    ChartComponent = PieChart;
    DataSeriesComponent = Pie;
  }

  return (
    <div style={{ height: "400px" }}>
      <ResponsiveContainer width="100%" height={400}>
        <ChartComponent data={chartData}>
          {input.chartType !== "pie" && <CartesianGrid strokeDasharray="3 3" />}
          {input.chartType !== "pie" && <XAxis dataKey="name" />}
          {input.chartType !== "pie" && <YAxis />}
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          {input.chartType !== "pie" &&
            dataSeries.map((series) => (
              <DataSeriesComponent
                key={series.dataKey}
                dataKey={series.dataKey}
                color={series.color}
                isAnimationActive={isAnimationActive}
                fill={series.color}
                stroke={series.color}
                fillOpacity={0.3}
              />
            ))}

          {input.chartType === "pie" && (
            <Pie data={chartData} dataKey="value">
              {chartData.map((_, index) => (
                <Cell key={index} fill={colors[index]} />
              ))}
            </Pie>
          )}
        </ChartComponent>
      </ResponsiveContainer>
    </div>
  );
}

export default Chart;

mountWidget(<Chart />);
