<p align="center">
  <img src="../../brand/svg/hronika-banner.svg" alt="hronika" width="100%" />
</p>

<h2 align="center">Version control for AI agents.</h2>

Hronika saves every inference and tool call as a checkpoint. If your agent's context gets messy or too long, you can step back to an earlier checkpoint.

## Install

```bash
npm install hronika
```

Node.js 20 or newer.

## Quick start

Create an API key in the [Hronika platform](https://app.hronika.io), then:

```bash
export HRONIKA_API_KEY=sk-your-key
```

## Example

```ts
import { createHronika } from "hronika"

const hronika = createHronika()

await hronika.save({
	agentId: "super-bot",
	type: "inference_request",
	parameters: {
		model: "claude-opus-5-5",
		max_tokens: 1024,
		messages: [{ role: "user", content: "What is the capital of France?" }],
	},
})

await hronika.save({
	agentId: "super-bot",
	type: "inference_result",
	result: { content: [{ type: "text", text: "Paris." }] },
})

await hronika.undo("super-bot")
await hronika.redo("super-bot")
```

`save` appends the checkpoint to that agent. When the agent does not exist yet, the API creates it in your oldest project, or in a project named `default` when you have none.

A checkpoint is one of `inference_request`, `tool_call_request`, `inference_result`, or `tool_call_result`. Requests store `parameters`. Results store `result`. The SDK sets `id` when you leave it out.

Failed requests throw a `HronikaError` with the HTTP status and the API error message.

## Methods

| Method                             | Description                                                 |
| ---------------------------------- | ----------------------------------------------------------- |
| `createProject(name)`              | Creates a project                                           |
| `listProjects()`                   | Lists your projects                                         |
| `listAgents(projectId)`            | Lists agents in a project                                   |
| `getAgent(agentId)`                | Returns an agent and its checkpoints                        |
| `deleteAgent(agentId)`             | Deletes an agent and its checkpoints                        |
| `save({ agentId, ...checkpoint })` | Appends a checkpoint, creating the agent when it is missing |
| `current(agentId)`                 | Returns the checkpoint at the cursor                        |
| `get(agentId, checkpointId)`       | Returns one checkpoint                                      |
| `undo(agentId)`                    | Moves the cursor back                                       |
| `redo(agentId)`                    | Moves the cursor forward                                    |

## License

MIT
