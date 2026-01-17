import { McpServer } from "skybridge/server";
import { z } from "zod";

const server = new McpServer(
  {
    name: "fast-charts",
    version: "1.0.0",
  },
  { capabilities: {} }
).registerWidget(
  "chart",
  {
    description: "Fast Charts",
  },
  {
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      openWorldHint: false,
    },
    description: "Fast & interactive charts",
    inputSchema: {
      chartType: z
        .enum(["bar", "line", "area"])
        .describe("The type of chart to create."),
      data: z
        .array(
          z.object({
            name: z
              .string()
              .describe(
                "The X-axis label (e.g., '2014', '2015', 'January', 'Q1'). This is the category shown on the horizontal axis."
              ),
            values: z.array(
              z.object({
                name: z
                  .string()
                  .describe(
                    "The legend/series name (e.g., 'GDP', 'Revenue', 'Sales'). This appears in the chart legend and groups bars/lines of the same color."
                  ),
                value: z
                  .number()
                  .describe("The numeric Y-axis value for this data point."),
              })
            ),
          })
        )
        .describe(
          "Array of data points. Each object represents one X-axis position with one or more series values. For a single series like 'Italy GDP over time', each object should have the year as 'name' and the series name in 'values[].name'."
        ),
    },
  },
  async ({ chartType, data }) => {
    try {
      return {
        structuredContent: { chartType, data },
        content: [],
        isError: false,
      };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error: ${error}` }],
        isError: true,
      };
    }
  }
);

export default server;
export type AppType = typeof server;
