import "dotenv/config";
import { createHronika } from "hronika";

const hronika = createHronika();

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
