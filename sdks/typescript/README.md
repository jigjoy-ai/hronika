# Hronika

Version control for AI agents. Save each inference and tool call, then move an agent back and forward through those checkpoints.

## Install

```bash
npm install hronika
```

Node.js 20 or newer.

## Quick start

Create an API key in the Hronika console, then:

```bash
export HRONIKA_API_KEY=sk-your-key
```

`createHronika()` reads `HRONIKA_API`. It throws `HRONIKA_API is not set` when that variable is missing.

```typescript
import { createHronika } from "hronika"

const hronika = createHronika()

await hronika.save({
	agentId: "checkout-agent",
	type: "inference_request",
	parameters: {
		model: "gpt-4o",
		prompt: "Hello, how are you?",
	},
})

await hronika.undo("checkout-agent")
await hronika.redo("checkout-agent")
```

`save` appends the checkpoint to that agent. When the agent does not exist yet, the API creates it in your oldest project, or in a project named `default` when you have none.

The SDK sends the key in the `x-api-key` header. You can also pass `{ apiKey, endpoint }` to the constructor.

A checkpoint is one of `inference_request`, `tool_call_request`, `inference_result`, or `tool_call_result`. Requests store `parameters`. Results store `result`. The SDK sets `id` when you leave it out.

Failed requests throw a `HronikaError` with the HTTP status and the API error message.

## Methods

| Method | Description |
| --- | --- |
| `createProject(name)` | Creates a project |
| `listProjects()` | Lists your projects |
| `listAgents(projectId)` | Lists agents in a project |
| `getAgent(agentId)` | Returns an agent and its checkpoints |
| `deleteAgent(agentId)` | Deletes an agent and its checkpoints |
| `save({ agentId, ...checkpoint })` | Appends a checkpoint, creating the agent when it is missing |
| `current(agentId)` | Returns the checkpoint at the cursor |
| `get(agentId, checkpointId)` | Returns one checkpoint |
| `undo(agentId)` | Moves the cursor back |
| `redo(agentId)` | Moves the cursor forward |

## License

MIT
