<p align="center">
  <img src="brand/svg/hronika-banner.svg" alt="hronika" width="100%" />
</p>

<h2 align="center">Version control for AI agents.</h2>

Hronika saves each inference and tool call in an agent loop as a checkpoint, and lets you move the loop back to an earlier checkpoint, or forward again.

```bash
npm install hronika
export HRONIKA_API=https://api.hronika.io
export HRONIKA_API_KEY=hk_...
```

```ts
import { createHronika } from "hronika"

const hronika = createHronika()
const { loopId } = await hronika.init({ agentId: "support-bot" })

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

## Repository

| Folder             | What                                               | Run                                     |
| ------------------ | -------------------------------------------------- | --------------------------------------- |
| `sdks/typescript/` | TypeScript SDK, published to npm as `hronika`      | `cd sdks/typescript && npm run build`   |
| `docs/`            | Documentation (Fumadocs)                           | `cd docs && npm run dev` → :4001        |
| `website/`         | Website (Next.js + Tailwind)                       | `cd website && npm run dev` → :4000     |
| `brand/`           | Logos, icons and colors                            | see [`brand/README.md`](brand/README.md) |

Each folder is its own project with its own `package.json`. A Python SDK will live in `sdks/python/`.

The API Reference in the docs is generated from [`docs/openapi.yaml`](docs/openapi.yaml). After changing it, run `cd docs && npm run generate:api` and commit the regenerated pages.

The website needs `NEXT_PUBLIC_DOCS_URL`: copy `website/.env.example` to `website/.env.local` for local development, and set it in the Vercel project as a **Config** variable (`https://docs.hronika.io`) for production.

## License

[MIT](LICENSE)
