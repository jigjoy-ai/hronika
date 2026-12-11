package hronika

// CheckpointType identifies a request or result in an agent's history.
type CheckpointType string

const (
	InferenceRequest CheckpointType = "inference_request"
	InferenceResult  CheckpointType = "inference_result"
	ToolCallRequest  CheckpointType = "tool_call_request"
	ToolCallResult   CheckpointType = "tool_call_result"
)

type Project struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	OwnerID   string `json:"ownerId"`
	CreatedAt string `json:"createdAt"`
}

type AgentSummary struct {
	ID                  string `json:"id"`
	ProjectID           string `json:"projectId"`
	OwnerID             string `json:"ownerId"`
	Cursor              int    `json:"cursor"`
	NumberOfCheckpoints int    `json:"numberOfCheckpoints"`
}

type Agent struct {
	ID          string       `json:"id"`
	ProjectID   string       `json:"projectId"`
	OwnerID     string       `json:"ownerId"`
	Cursor      int          `json:"cursor"`
	Checkpoints []Checkpoint `json:"checkpoints"`
}

type Checkpoint struct {
	ID         string         `json:"id"`
	Type       CheckpointType `json:"type"`
	Parameters any            `json:"parameters,omitempty"`
	Result     any            `json:"result,omitempty"`
}

// CheckpointInput appends a checkpoint to AgentID. An empty ID generates a UUID.
type CheckpointInput struct {
	ID         string         `json:"id,omitempty"`
	AgentID    string         `json:"-"`
	Type       CheckpointType `json:"type"`
	Parameters any            `json:"parameters,omitempty"`
	Result     any            `json:"result,omitempty"`
}

type DeleteAgentResult struct {
	Deleted bool `json:"deleted"`
}
