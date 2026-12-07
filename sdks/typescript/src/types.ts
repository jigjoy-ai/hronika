export type HronikaSDKOptions = {
	apiKey?: string
	endpoint?: string
	projectId?: string
}

export type Project = {
	id: string
	name: string
	ownerId: string
	createdAt: string
}

export type AgentSummary = {
	id: string
	projectId: string
	ownerId: string
	cursor: number
	numberOfCheckpoints: number
}

export type Checkpoint =
	| {
			id: string
			type: "inference_request" | "tool_call_request"
			parameters?: unknown
	  }
	| {
			id: string
			type: "inference_result" | "tool_call_result"
			result?: unknown
	  }

export type CheckpointInput =
	| {
			id?: string
			agentId: string
			type: "inference_request" | "tool_call_request"
			parameters?: unknown
	  }
	| {
			id?: string
			agentId: string
			type: "inference_result" | "tool_call_result"
			result?: unknown
	  }

export type Agent = {
	id: string
	projectId: string
	ownerId: string
	cursor: number
	checkpoints: Checkpoint[]
}
