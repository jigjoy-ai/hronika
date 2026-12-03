# Hronika

Version control for AI agents. Hronika persists each inference and tool call in a loop, and lets you return that loop to a past checkpoint.

## Install

```bash
npm install hronika
```

Set `HRONIKA_API` to the Hronika API URL. `createHronika()` reads it from the environment.

```bash
export HRONIKA_API=https://your-hronika-api.example.com
```

## Usage

```ts
import { createHronika } from "hronika"

const hronika = createHronika()
const { loopId } = await hronika.init()

await hronika.save({
  loopId,
  type: "inference_request",
  parameters: {
    model: "claude-opus-5-5",
    max_tokens: 1024,
    messages: [
      { role: "user", content: "What is the capital of France?" },
    ],
  },
})

await hronika.save({
  loopId,
  type: "inference_result",
  result: { content: [{ type: "text", text: "Paris." }] },
})

await hronika.undo(loopId) // back to the inference request
await hronika.redo(loopId) // forward to the result
```

A checkpoint is one of `inference_request`, `tool_call_request`, `inference_result`, or `tool_call_result`. Requests store `parameters`. Results store `result`.

Failed requests throw a `HronikaError` with the HTTP `status` and the API's error message.

## License

MIT
