import { randomUUID } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { HronikaError } from "./errors"
import type { Agent, AgentSummary, Checkpoint, HronikaSDKOptions, Project, CheckpointInput } from "./types"

const DEFAULT_ENDPOINT = "https://api.hronika.io"

function readEnv(name: string): string | undefined {
	const fromProcess = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.[name]
	if (fromProcess) return fromProcess
	return readDotEnv()[name]
}

let dotEnv: Record<string, string> | undefined

function readDotEnv(): Record<string, string> {
	if (dotEnv) return dotEnv
	dotEnv = {}
	try {
		const text = readFileSync(join(process.cwd(), ".env"), "utf8")
		for (const line of text.split("\n")) {
			const trimmed = line.trim()
			if (!trimmed || trimmed.startsWith("#")) continue
			const eq = trimmed.indexOf("=")
			if (eq <= 0) continue
			const key = trimmed.slice(0, eq).trim().replace(/^export\s+/, "")
			let value = trimmed.slice(eq + 1).trim()
			if (
				(value.startsWith('"') && value.endsWith('"')) ||
				(value.startsWith("'") && value.endsWith("'"))
			) {
				value = value.slice(1, -1)
			}
			dotEnv[key] = value
		}
	} catch {
		// No .env file. The process environment is enough.
	}
	return dotEnv
}

export class HronikaSDK {
	private readonly endpoint: string
	private readonly apiKey: string
	private readonly projectId: string

	constructor(options: HronikaSDKOptions = {}) {
		const endpoint = options.endpoint ?? readEnv("HRONIKA_API") ?? DEFAULT_ENDPOINT
		const apiKey = options.apiKey ?? readEnv("HRONIKA_API_KEY")
		const projectId = options.projectId ?? readEnv("HRONIKA_PROJECT_ID")

		if (!apiKey) {
			throw new Error(
				"Missing HRONIKA_API_KEY. Set it in your environment or pass { apiKey } to the constructor.",
			)
		}
		if (!projectId) {
			throw new Error(
				"Missing HRONIKA_PROJECT_ID. Set it in your environment or pass { projectId } to the constructor.",
			)
		}

		this.endpoint = endpoint.replace(/\/+$/, "")
		this.apiKey = apiKey
		this.projectId = projectId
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

	async listAgents(projectId: string): Promise<AgentSummary[]> {
		const agents = await this.request<AgentSummary[]>(
			`/checkpoints/projects/${encodeURIComponent(projectId)}/agents`,
		)
		return agents.map(decodeAgentId)
	}

	async getAgent(agentId: string): Promise<Agent> {
		const agent = await this.request<Agent>(`/checkpoints/agents/${encodeURIComponent(agentId)}`)
		return decodeAgentId(agent)
	}

	deleteAgent(agentId: string): Promise<{ deleted: boolean }> {
		return this.request(`/checkpoints/agents/${encodeURIComponent(agentId)}`, { method: "DELETE" })
	}

	save(input: CheckpointInput): Promise<Checkpoint> {
		const { agentId, ...checkpoint } = input
		const body = { ...checkpoint, id: checkpoint.id ?? randomUUID(), projectId: this.projectId }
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

export function createHronika(options: HronikaSDKOptions = {}): HronikaSDK {
	return new HronikaSDK(options)
}

// Workaround for a server-side issue: the API echoes back agentId already
// percent-encoded (e.g. "demo%20%C3%A9" for "demo é") instead of decoding it.
// Decode defensively here so SDK consumers see the original id. See #34.
function decodeAgentId<T extends { id: string }>(agent: T): T {
	try {
		return { ...agent, id: decodeURIComponent(agent.id) }
	} catch {
		return agent // id wasn't percent-encoded / isn't a valid sequence — leave it alone
	}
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
