import "@/index.css";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts";
import { mountWidget } from "skybridge/web";
import { z } from "zod";
import { generateDistinctColors, useToolInfo } from "../helpers";

const data = [
  {
    name: 'Page A',
    uv: 4000,
    pv: 2400,
  },
  {
    name: 'Page B',
    uv: 3000,
    pv: 1398,
  },
  {
    name: 'Page C',
    uv: 2000,
    pv: 9800,
  },
  {
    name: 'Page D',
    uv: 2780,
    pv: 3908,
  },
  {
    name: 'Page E',
    uv: 1890,
    pv: 4800,
  },
  {
    name: 'Page F',
    uv: 2390,
    pv: 3800,
  },
  {
    name: 'Page G',
    uv: 3490,
    pv: 4300,
  },
];

const schema = {
  chartType: z
    .enum(["bar", "line", "area"])
    .describe("The type of chart to create."),
  data: z
    .array(
      z.object({
        name: z.string().describe("Data label / label for the x axis."),
        values: z.array(z.object({
          name: z.string().describe("The name of the data point."),
          value: z.number().describe("The value of the data point."),
        }))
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
    } as Record<string, any>;

    for (const value of item.values) {
      element[value.name] = value.value;
    }

    chartData.push(element);
  }

  return chartData;
};

function Chart() {
  const { input, output } = useToolInfo<"gpt-chart">();
  if (!output) {
    return <div>Shaking...</div>;
  }

  const chartData = transformInputToChartData(input.data);

  const isAnimationActive = true;
  
  const dataSeriesKeys = Object.keys(chartData[0]).filter((key) => key !== 'name');

  const colors = generateDistinctColors(dataSeriesKeys.length);

  const dataSeries = dataSeriesKeys.map((key, index) => ({
    dataKey: key,
    color: colors[index],
  }));

  let ChartComponent: React.ComponentType<any> = BarChart;
  let DataSeriesComponent: React.ComponentType<any> = Bar;

  if (input.chartType === 'bar') {
    ChartComponent = BarChart;
    DataSeriesComponent = Bar;
  } else if (input.chartType === 'line') {
    ChartComponent = LineChart;
    DataSeriesComponent = Line;
  } else if (input.chartType === 'area') {
    ChartComponent = AreaChart;
    DataSeriesComponent = Area;
  }

  return (
    <div style={{ padding: '50px', height: '600px' }}>
      <ChartComponent style={{ width: '100%', maxWidth: '700px', maxHeight: '70vh', aspectRatio: 1.618 }} responsive data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis width="auto" tick={true} />
        <Tooltip />
        <Legend />
        {dataSeries.map((series) => (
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
    </ChartComponent>
    </div>
  );
}

export default Chart;

mountWidget(<Chart />);
