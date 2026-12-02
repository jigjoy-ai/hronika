export type Instruction =
	| {
			type: "inference_request" | "tool_call_request"
			parameters: unknown
	  }
	| {
			type: "inference_result" | "tool_call_result"
			result: unknown
	  }

export type Checkpoint = Instruction & {
	id: string
	agentState?: unknown
	createdAt: string
}

export type CheckpointInput = Instruction & {
	loopId: string
	agentState?: unknown
}

export type Loop = {
	loopId: string
}

export type CreateHronikaOptions = {
	fetch?: typeof fetch
}

export class HronikaError extends Error {
	readonly status: number

	constructor(message: string, status: number) {
		super(message)
		this.name = "HronikaError"
		this.status = status
	}
}

export function createHronika(options: CreateHronikaOptions = {}) {
	const baseUrl = process.env.HRONIKA_API
	if (!baseUrl) {
		throw new Error("HRONIKA_API is not set")
	}

	const root = baseUrl.replace(/\/$/, "")
	const fetchImpl = options.fetch ?? fetch

	async function request<T>(path: string, init?: RequestInit): Promise<T> {
		const response = await fetchImpl(`${root}${path}`, {
			...init,
			headers: {
				accept: "application/json",
				...(init?.body ? { "content-type": "application/json" } : {}),
			},
		})

		const body = await readBody(response)
		if (!response.ok) {
			throw new HronikaError(errorMessage(body, response.statusText), response.status)
		}

		return body as T
	}

	return {
		init(): Promise<Loop> {
			return request("/loops", { method: "POST" })
		},

		save(input: CheckpointInput): Promise<Checkpoint> {
			const { loopId, ...checkpoint } = input
			return request(`/loops/${encodeURIComponent(loopId)}/checkpoints`, {
				method: "POST",
				body: JSON.stringify(checkpoint),
			})
		},

		get(input: { loopId: string; checkpointId: string }): Promise<Checkpoint> {
			return request(
				`/loops/${encodeURIComponent(input.loopId)}/checkpoints/${encodeURIComponent(input.checkpointId)}`,
			)
		},

		current(loopId: string): Promise<Checkpoint> {
			return request(`/loops/${encodeURIComponent(loopId)}/checkpoints/current`)
		},

		undo(loopId: string): Promise<Checkpoint> {
			return request(`/loops/${encodeURIComponent(loopId)}/undo`, { method: "POST" })
		},

		redo(loopId: string): Promise<Checkpoint> {
			return request(`/loops/${encodeURIComponent(loopId)}/redo`, { method: "POST" })
		},
	}
}

async function readBody(response: Response): Promise<unknown> {
	const text = await response.text()
	if (!text) return null

	try {
		return JSON.parse(text)
	} catch {
		return null
	}
}

function errorMessage(body: unknown, fallback: string): string {
	if (body && typeof body === "object" && "error" in body && typeof body.error === "string") {
		return body.error
	}

	return fallback
}
