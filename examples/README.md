# Example

Saves one tool-call checkpoint with the [Hronika](https://app.hronika.io) SDK, then you can keep going or rewind to an earlier step.

## Setup

1. On [app.hronika.io](https://app.hronika.io), create an API key and a project.
2. Put them in `.env`:

```bash
HRONIKA_API_KEY=sk-your-key
HRONIKA_PROJECT_ID=your-project-id
```

## Run

```bash
npm install
npm run start
```

`npm run start` saves a `get_weather` tool call for the agent `weather-agent`. The first save creates the agent in your project.

## Checkpoints

Open the agent on [app.hronika.io](https://app.hronika.io). Each run adds a checkpoint. The cursor is the step the agent continues from.

![Checkpoints for weather-agent, with the latest step current](checkpoints.png)

Undo moves the cursor back to a past checkpoint. Redo brings it forward again. The next save continues from wherever the cursor is.
