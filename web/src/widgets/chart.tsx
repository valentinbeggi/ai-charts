import "@/index.css";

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

function Chart() {
  const { input, output } = useToolInfo<"chart">();
  if (!output) {
    return <div>Shaking...</div>;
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
          <Tooltip />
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
