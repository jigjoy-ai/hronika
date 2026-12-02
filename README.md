<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/svg/hronika-horizontal-color-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="brand/svg/hronika-horizontal-color.svg" />
    <img src="brand/svg/hronika-horizontal-color.svg" alt="hronika" width="280" />
  </picture>
</p>

<p align="center">Version control for AI agents.</p>

Hronika saves each inference and tool call in an agent loop as a checkpoint, and lets you move the loop back to an earlier checkpoint, or forward again.

```bash
npm install hronika
export HRONIKA_API=https://your-hronika-api.example.com
```

```ts
import { createHronika } from "hronika"

const hronika = createHronika()
const { loopId } = await hronika.init()

await hronika.save({ loopId, type: "inference_request", parameters: { input: "What is the capital of France?" } })
await hronika.save({ loopId, type: "inference_result", result: { output_text: "Paris." } })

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

## License

[MIT](LICENSE)
