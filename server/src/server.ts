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
        .enum(["bar", "line", "area", "pie"])
        .describe("The type of chart to create."),
      data: z
        .array(
          z.object({
            name: z
              .string()
              .describe(
                "For bar/line/area: The X-axis label (e.g., '2014', 'Q1'). For pie: The series name (e.g., 'Share (%)', 'Revenue') - pie charts have only ONE object in the data array."
              ),
            values: z.array(
              z.object({
                name: z
                  .string()
                  .describe(
                    "For bar/line/area: The legend/series name (e.g., 'GDP', 'Sales'). For pie: The slice label (e.g., 'Machinery', 'Vehicles', 'Pharmaceuticals')."
                  ),
                value: z
                  .number()
                  .describe("The numeric value for this data point."),
              })
            ),
          })
        )
        .describe(
          "For bar/line/area: Array with multiple objects, each representing one X-axis position. For pie: Array with ONE object where 'name' is the metric name and 'values' contains all slices."
        ),
    },
  },
  async ({ chartType, data }) => {
    console.log({ input: JSON.stringify({ chartType, data }, null, 2) });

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
