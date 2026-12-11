# Hronika Go SDK

Version control for AI agents. Save inference and tool call checkpoints, then move the agent's cursor with undo and redo.

## Install

Requires Go 1.22 or newer. From your Go module:

```sh
go get github.com/jigjoy-ai/hronika/sdks/go
```

## Quick start

Create an API key and a project in the [Hronika console](https://app.hronika.io). Set `HRONIKA_API_KEY` and `HRONIKA_PROJECT_ID` in your environment or a `.env` file in the working directory.

```go
package main

import (
    "context"
    "log"

    hronika "github.com/jigjoy-ai/hronika/sdks/go"
)

func main() {
    client, err := hronika.New(hronika.Options{})
    if err != nil {
        log.Fatal(err)
    }
    ctx := context.Background()
    _, err = client.Save(ctx, hronika.CheckpointInput{
        AgentID: "super-bot",
        Type: hronika.InferenceRequest,
        Parameters: map[string]any{
            "model": "your-model",
            "messages": []map[string]string{
                {"role": "user", "content": "What is the capital of France?"},
            },
        },
    })
    if err != nil {
        log.Fatal(err)
    }
    _, err = client.Save(ctx, hronika.CheckpointInput{
        AgentID: "super-bot",
        Type: hronika.InferenceResult,
        Result: map[string]any{"text": "Paris."},
    })
    if err != nil {
        log.Fatal(err)
    }
    if _, err = client.Undo(ctx, "super-bot"); err != nil {
        log.Fatal(err)
    }
    if _, err = client.Redo(ctx, "super-bot"); err != nil {
        log.Fatal(err)
    }
}
```

The first save creates the agent in the configured project. Empty checkpoint IDs receive a UUID v4. Use `Parameters` for `InferenceRequest` and `ToolCallRequest`, and `Result` for `InferenceResult` and `ToolCallResult`. Payloads accept any JSON-serializable Go value; decoded payloads use standard `encoding/json` representations.

`Save` rejects empty agent IDs, unknown checkpoint types, and payloads in the wrong field before sending a request. Payloads are optional. A nil payload is omitted; use `json.RawMessage("null")` to send an explicit JSON null.

## Configuration

`Options{APIKey, ProjectID, Endpoint}` overrides environment variables, which override `.env` values. The endpoint defaults to `https://api.hronika.io`; `HRONIKA_API` overrides it. The API key is sent in `x-api-key`. Both API key and project ID are required, matching the TypeScript SDK.

Supply `Options.HTTPClient` for a custom transport or timeout. The default timeout is 30 seconds. Every method accepts a `context.Context` for cancellation and deadlines. The client can be shared across goroutines.

## Methods

| Method | Purpose |
| --- | --- |
| `CreateProject(ctx, name)` | Create a project |
| `ListProjects(ctx)` | List projects |
| `ListAgents(ctx, projectID)` | List agents in a project |
| `GetAgent(ctx, agentID)` | Get an agent and its checkpoints |
| `DeleteAgent(ctx, agentID)` | Delete an agent and its checkpoints |
| `Save(ctx, input)` | Append a checkpoint |
| `Current(ctx, agentID)` | Get the checkpoint at the cursor |
| `Get(ctx, agentID, checkpointID)` | Get a checkpoint |
| `Undo(ctx, agentID)` | Move the cursor back |
| `Redo(ctx, agentID)` | Move the cursor forward |

Methods return a typed result and an error. Use `errors.As(err, &apiErr)` with `var apiErr *hronika.APIError` to inspect an HTTP failure's `Status`, `Message`, and `Body`. Transport and context errors are wrapped and support `errors.Is`. Undo and redo preserve saved checkpoints.

## Development

```sh
go test -race ./...
go vet ./...
```

MIT license. Installation from GitHub becomes available once this module is pushed; version tags for this nested module use the `sdks/go/vX.Y.Z` prefix.
