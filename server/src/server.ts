import { McpServer } from "skybridge/server";
import { z } from "zod";

const Answers = [
  "As I see it, yes",
  "Don't count on it",
  "It is certain",
  "It is decidedly so",
  "Most likely",
  "My reply is no",
  "My sources say no",
  "Outlook good",
  "Outlook not so good",
  "Signs point to yes",
  "Very doubtful",
  "Without a doubt",
  "Yes definitely",
  "Yes",
  "You may rely on it",
];

const server = new McpServer(
  {
    name: "alpic-openai-app",
    version: "0.0.1",
  },
  { capabilities: {} }
)
  .registerWidget(
    "magic-8-ball",
    {
      description: "Magic 8 Ball",
    },
    {
      description: "For fortune-telling or seeking advice.",
      inputSchema: {
        question: z.string().describe("The user question."),
      },
    },
    async ({ question }) => {
      try {
        // deterministic answer
        const hash = question
          .split("")
          .reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const answer = Answers[hash % Answers.length];
        return {
          structuredContent: { answer },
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
  )
  .registerWidget(
    "gpt-chart",
    {
      description: "GPT Chart",
    },
    {
      description: "For creating charts.",
      inputSchema: {
        chartType: z
          .enum(["bar", "line", "area"])
          .describe("The type of chart to create."),
        data: z
          .array(
            z.object({
              name: z.string().describe("The X-axis label (e.g., '2014', '2015', 'January', 'Q1'). This is the category shown on the horizontal axis."),
              values: z.array(z.object({
                name: z.string().describe("The legend/series name (e.g., 'GDP', 'Revenue', 'Sales'). This appears in the chart legend and groups bars/lines of the same color."),
                value: z.number().describe("The numeric Y-axis value for this data point."),
              }))
            })
          )
          .describe("Array of data points. Each object represents one X-axis position with one or more series values. For a single series like 'Italy GDP over time', each object should have the year as 'name' and the series name in 'values[].name'."),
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
