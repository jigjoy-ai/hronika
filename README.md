<p align="center">
  <img src="brand/svg/hronika-banner.svg" alt="hronika" width="100%" />
</p>

<h2 align="center">Version control for AI agents.</h2>

<p align="center">English · <a href="README.ar.md">العربية</a></p>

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

`createHronika()` reads that file. The first save creates the agent in that project.

TypeScript Example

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
