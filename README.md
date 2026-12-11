<p align="center">
  <img src="brand/svg/hronika-banner.svg" alt="hronika" width="100%" />
</p>

<h2 align="center">Version control for AI agents.</h2>

Hronika saves every inference and tool call as a checkpoint. If your agent's context gets messy or too long, you can step back to an earlier checkpoint.

## Contents

- [Quick start](#quick-start)
- [TypeScript SDK](#typescript-sdk)
- [Go SDK](#go-sdk)
- [API reference](#api-reference)

## Install

```bash
npm install hronika
```

Node.js 20 or newer.

## Quick start

In the [Hronika platform](https://app.hronika.io), create an API key and a project. Save both in `.env`:

```bash
HRONIKA_API_KEY=sk-your-key
HRONIKA_PROJECT_ID=your-project-id
```

Both SDKs read that file. The first save creates the agent in that project.

### TypeScript example

```ts
import { createHronika } from "hronika";

const hronika = createHronika();

await hronika.save({
  agentId: "super-bot",
  type: "inference_request",
  parameters: {
    model: "claude-opus-5-5",
    max_tokens: 1024,
    messages: [{ role: "user", content: "What is the capital of France?" }],
  },
});

await hronika.save({
  agentId: "super-bot",
  type: "inference_result",
  result: { content: [{ type: "text", text: "Paris." }] },
});

await hronika.undo("super-bot");
await hronika.redo("super-bot");
```

### Go example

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

## TypeScript SDK

[TypeScript SDK](sdks/typescript/README.md) · [Quickstart](https://docs.hronika.io/docs/quickstart)

## Go SDK

[Go SDK](sdks/go/README.md) · Go 1.22 or newer, with no external dependencies.

```bash
go get github.com/jigjoy-ai/hronika/sdks/go
```

## API reference

Use the HTTP API from any language: [API reference](https://docs.hronika.io/docs/api-reference).

Guides: [docs.hronika.io](https://docs.hronika.io/docs)

## License

[MIT](LICENSE)
