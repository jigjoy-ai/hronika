import { randomUUID } from "node:crypto"
import { HronikaError } from "./errors"
import type { Agent, AgentSummary, Checkpoint, HronikaSDKOptions, Project, CheckpointInput } from "./types"

const DEFAULT_ENDPOINT = "https://api.hronika.io"

function readEnv(name: string): string | undefined {
	return (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.[name]
}

export class HronikaSDK {
	private readonly endpoint: string
	private readonly apiKey: string

	constructor(options: HronikaSDKOptions = {}) {
		const endpoint = options.endpoint ?? readEnv("HRONIKA_API") ?? DEFAULT_ENDPOINT
		const apiKey = options.apiKey ?? readEnv("HRONIKA_API_KEY")

		if (!apiKey) {
			throw new Error(
				"Missing HRONIKA_API_KEY. Set it in your environment or pass { apiKey } to the constructor.",
			)
		}

		this.endpoint = endpoint.replace(/\/+$/, "")
		this.apiKey = apiKey
	}

	private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
		const response = await fetch(`${this.endpoint}${path}`, {
			...init,
			headers: {
				accept: "application/json",
				"content-type": "application/json",
				"x-api-key": this.apiKey,
				...(init.headers ?? {}),
			},
		})

		const text = await response.text()
		const body = text ? safeJson(text) : undefined

		if (!response.ok) {
			throw new HronikaError(errorMessage(body, response.status), response.status, body)
		}

		return body as T
	}

	createProject(name: string): Promise<Project> {
		return this.request("/checkpoints/projects", {
			method: "POST",
			body: JSON.stringify({ name }),
		})
	}

	listProjects(): Promise<Project[]> {
		return this.request("/checkpoints/projects")
	}

	listAgents(projectId: string): Promise<AgentSummary[]> {
		return this.request(`/checkpoints/projects/${encodeURIComponent(projectId)}/agents`)
	}

	getAgent(agentId: string): Promise<Agent> {
		return this.request(`/checkpoints/agents/${encodeURIComponent(agentId)}`)
	}

	deleteAgent(agentId: string): Promise<{ deleted: boolean }> {
		return this.request(`/checkpoints/agents/${encodeURIComponent(agentId)}`, { method: "DELETE" })
	}

	save(input: CheckpointInput): Promise<Checkpoint> {
		const { agentId, ...checkpoint } = input
		const body = { ...checkpoint, id: checkpoint.id ?? randomUUID() }
		return this.request(`/checkpoints/agents/${encodeURIComponent(agentId)}/checkpoints`, {
			method: "POST",
			body: JSON.stringify(body),
		})
	}

	current(agentId: string): Promise<Checkpoint> {
		return this.request(`/checkpoints/agents/${encodeURIComponent(agentId)}/checkpoints/current`)
	}

	get(agentId: string, checkpointId: string): Promise<Checkpoint> {
		return this.request(
			`/checkpoints/agents/${encodeURIComponent(agentId)}/checkpoints/${encodeURIComponent(checkpointId)}`,
		)
	}

	undo(agentId: string): Promise<Checkpoint> {
		return this.request(`/checkpoints/agents/${encodeURIComponent(agentId)}/undo`, { method: "POST" })
	}

	redo(agentId: string): Promise<Checkpoint> {
		return this.request(`/checkpoints/agents/${encodeURIComponent(agentId)}/redo`, { method: "POST" })
	}
}

/** Reads the API URL from HRONIKA_API and the key from HRONIKA_API_KEY. */
export function createHronika(options: HronikaSDKOptions = {}): HronikaSDK {
	const endpoint = options.endpoint ?? readEnv("HRONIKA_API")
	if (!endpoint) {
		throw new Error("HRONIKA_API is not set")
	}

	return new HronikaSDK({ ...options, endpoint })
}

function safeJson(text: string): unknown {
	try {
		return JSON.parse(text)
	} catch {
		return text
	}
}

function errorMessage(body: unknown, status: number): string {
	if (body && typeof body === "object" && "error" in body && typeof body.error === "string") {
		return body.error
	}

	return `Request failed: ${status}`
}
