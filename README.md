# Hronika

Version control for AI agents. Hronika persists each inference and tool call in a loop, and lets you return that loop to a past checkpoint.

Set `HRONIKA_API` to the API origin. `createHronika()` reads it from the environment.

```ts
import { createHronika } from "hronika"

const hronika = createHronika()
const { loopId } = await hronika.init()

await hronika.save({
	loopId,
	type: "inference_request",
	parameters: {
		model: "gpt-5.4",
		input: "What is the capital of France?",
	},
})

await hronika.save({
	loopId,
	type: "inference_result",
	result: { output_text: "Paris." },
})

const request = await hronika.undo(loopId) // back to the inference request
const result = await hronika.redo(loopId) // forward to the recorded result
```

A checkpoint is one of `inference_request`, `tool_call_request`, `inference_result`, or `tool_call_result`. Requests store `parameters`. Results store `result`.
