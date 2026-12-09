import "dotenv/config";
import { createHronika } from "hronika";

const hronika = createHronika();

await hronika.save({
  agentId: "weather-agent",
  type: "inference_request",
  parameters: {
    model: "claude-opus-5-5",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: "What is the weather in New York?",
      },
    ],
  },
});
console.log("inference request saved");

await hronika.save({
  agentId: "weather-agent",
  type: "tool_call_request",
  parameters: {
    tool_call_id: "123",
    tool_name: "get_weather",
    tool_input: {
      city: "New York",
    },
  },
});
console.log("tool call request saved");

await hronika.undo("weather-agent");

console.log("tool call request undone");
