<p align="center">
  <img src="../../brand/svg/hronika-banner.svg" alt="hronika" width="100%" />
</p>

<h2 align="center">Version control for AI agents.</h2>

Hronika keeps the steps an agent takes, so you can go back to an earlier one.

An **agent** is a list of checkpoints and a cursor. The cursor is the step the agent continues from.

A **checkpoint** is one step: an inference or a tool call, either the request or the result.

A **project** groups agents. You do not have to create the agent first. The first `save` creates it in the project from `HRONIKA_PROJECT_ID`.

## Install

```bash
npm install hronika
```

Node.js 20 or newer.

## Quick start

In the [Hronika console](https://app.hronika.io), create an API key and a project. Save both in `.env`:

```bash
HRONIKA_API_KEY=sk-your-key
HRONIKA_PROJECT_ID=your-project-id
```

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

`createHronika()` reads `HRONIKA_API_KEY` and `HRONIKA_PROJECT_ID` from the environment, or from a `.env` file in the working directory. It talks to `https://api.hronika.io`. Pass `{ apiKey, projectId, endpoint }` to override any of them. `HRONIKA_API` overrides the endpoint when you do not pass one.

`save` sends the project id. The first save creates the agent in that project.

The key is sent in the `x-api-key` header.

## Checkpoints

Each checkpoint has a `type`:

| Type | You send |
| --- | --- |
| `inference_request` | `parameters` |
| `tool_call_request` | `parameters` |
| `inference_result` | `result` |
| `tool_call_result` | `result` |

`save` adds the checkpoint to the end of that agent. Leave out `id` and the SDK fills one in.

Undo moves the cursor back. Redo moves it forward. The checkpoints stay where they are.

A failed request throws `HronikaError`. It carries the HTTP status and the API error message.

## Methods

| Method | What it does |
| --- | --- |
| `createProject(name)` | Creates a project |
| `listProjects()` | Lists your projects |
| `listAgents(projectId)` | Lists agents in a project |
| `getAgent(agentId)` | Returns an agent and its checkpoints |
| `deleteAgent(agentId)` | Deletes an agent and its checkpoints |
| `save({ agentId, type, parameters \| result })` | Appends a checkpoint. Creates the agent in `HRONIKA_PROJECT_ID` when it is missing |
| `current(agentId)` | Returns the checkpoint at the cursor |
| `get(agentId, checkpointId)` | Returns one checkpoint |
| `undo(agentId)` | Moves the cursor back |
| `redo(agentId)` | Moves the cursor forward |

## License

MIT
