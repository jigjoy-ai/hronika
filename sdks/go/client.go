// Package hronika provides a client for the Hronika checkpoint API.
package hronika

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"
)

const DefaultEndpoint = "https://api.hronika.io"

type Options struct {
	APIKey     string
	ProjectID  string
	Endpoint   string
	HTTPClient *http.Client
}

// Client is safe for concurrent use. Configuration is fixed at construction.
type Client struct {
	endpoint, apiKey, projectID string
	httpClient                  *http.Client
}

// New resolves options, then environment variables, then the working directory's
// .env file. HTTPClient defaults to a client with a 30-second timeout.
func New(options Options) (*Client, error) {
	env := readDotEnv()
	resolve := func(value, key string) string {
		if value != "" {
			return value
		}
		if value = os.Getenv(key); value != "" {
			return value
		}
		return env[key]
	}
	key := resolve(options.APIKey, "HRONIKA_API_KEY")
	project := resolve(options.ProjectID, "HRONIKA_PROJECT_ID")
	endpoint := resolve(options.Endpoint, "HRONIKA_API")
	if key == "" {
		return nil, fmt.Errorf("missing HRONIKA_API_KEY: set the environment variable or Options.APIKey")
	}
	if project == "" {
		return nil, fmt.Errorf("missing HRONIKA_PROJECT_ID: set the environment variable or Options.ProjectID")
	}
	if endpoint == "" {
		endpoint = DefaultEndpoint
	}
	u, err := url.Parse(endpoint)
	if err != nil || u.Host == "" || (u.Scheme != "http" && u.Scheme != "https") || u.RawQuery != "" || u.Fragment != "" || u.User != nil {
		return nil, fmt.Errorf("invalid Hronika endpoint")
	}
	hc := options.HTTPClient
	if hc == nil {
		hc = &http.Client{Timeout: 30 * time.Second}
	}
	return &Client{strings.TrimRight(endpoint, "/"), key, project, hc}, nil
}

// APIError contains the HTTP status and decoded API response (or raw text).
type APIError struct {
	Status  int
	Message string
	Body    any
}

func (e *APIError) Error() string { return e.Message }

func (c *Client) request(ctx context.Context, method, path string, input, output any) error {
	var body io.Reader
	if input != nil {
		data, err := json.Marshal(input)
		if err != nil {
			return fmt.Errorf("encode Hronika request: %w", err)
		}
		body = bytes.NewReader(data)
	}
	req, err := http.NewRequestWithContext(ctx, method, c.endpoint+path, body)
	if err != nil {
		return err
	}
	req.Header.Set("Accept", "application/json")
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("x-api-key", c.apiKey)
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("Hronika request: %w", err)
	}
	defer resp.Body.Close()
	data, err := io.ReadAll(resp.Body)
	if err != nil {
		return fmt.Errorf("read Hronika response: %w", err)
	}
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		var decoded any
		if len(data) > 0 && json.Unmarshal(data, &decoded) != nil {
			decoded = string(data)
		}
		message := fmt.Sprintf("Request failed: %d", resp.StatusCode)
		if obj, ok := decoded.(map[string]any); ok {
			if msg, ok := obj["error"].(string); ok {
				message = msg
			}
		}
		return &APIError{Status: resp.StatusCode, Message: message, Body: decoded}
	}
	if len(data) == 0 || output == nil {
		return nil
	}
	if err := json.Unmarshal(data, output); err != nil {
		return fmt.Errorf("decode Hronika response: %w", err)
	}
	return nil
}

func agentPath(id string) string { return "/checkpoints/agents/" + url.PathEscape(id) }

func (c *Client) CreateProject(ctx context.Context, name string) (Project, error) {
	var out Project
	err := c.request(ctx, http.MethodPost, "/checkpoints/projects", map[string]string{"name": name}, &out)
	return out, err
}
func (c *Client) ListProjects(ctx context.Context) ([]Project, error) {
	var out []Project
	err := c.request(ctx, http.MethodGet, "/checkpoints/projects", nil, &out)
	return out, err
}
func (c *Client) ListAgents(ctx context.Context, projectID string) ([]AgentSummary, error) {
	var out []AgentSummary
	err := c.request(ctx, http.MethodGet, "/checkpoints/projects/"+url.PathEscape(projectID)+"/agents", nil, &out)
	return out, err
}
func (c *Client) GetAgent(ctx context.Context, agentID string) (Agent, error) {
	var out Agent
	err := c.request(ctx, http.MethodGet, agentPath(agentID), nil, &out)
	return out, err
}
func (c *Client) DeleteAgent(ctx context.Context, agentID string) (DeleteAgentResult, error) {
	var out DeleteAgentResult
	err := c.request(ctx, http.MethodDelete, agentPath(agentID), nil, &out)
	return out, err
}
func (c *Client) Save(ctx context.Context, input CheckpointInput) (Checkpoint, error) {
	var out Checkpoint
	if strings.TrimSpace(input.AgentID) == "" {
		return out, fmt.Errorf("checkpoint AgentID is required")
	}
	switch input.Type {
	case InferenceRequest, ToolCallRequest:
		if input.Result != nil {
			return out, fmt.Errorf("request checkpoints use Parameters, not Result")
		}
	case InferenceResult, ToolCallResult:
		if input.Parameters != nil {
			return out, fmt.Errorf("result checkpoints use Result, not Parameters")
		}
	default:
		return out, fmt.Errorf("invalid checkpoint type %q", input.Type)
	}
	if input.ID == "" {
		var id [16]byte
		if _, err := rand.Read(id[:]); err != nil {
			return out, fmt.Errorf("generate checkpoint ID: %w", err)
		}
		id[6] = (id[6] & 0x0f) | 0x40
		id[8] = (id[8] & 0x3f) | 0x80
		input.ID = fmt.Sprintf("%x-%x-%x-%x-%x", id[:4], id[4:6], id[6:8], id[8:10], id[10:])
	}
	body := struct {
		CheckpointInput
		ProjectID string `json:"projectId"`
	}{input, c.projectID}
	err := c.request(ctx, http.MethodPost, agentPath(input.AgentID)+"/checkpoints", body, &out)
	return out, err
}
func (c *Client) Current(ctx context.Context, agentID string) (Checkpoint, error) {
	var out Checkpoint
	err := c.request(ctx, http.MethodGet, agentPath(agentID)+"/checkpoints/current", nil, &out)
	return out, err
}
func (c *Client) Get(ctx context.Context, agentID, checkpointID string) (Checkpoint, error) {
	var out Checkpoint
	err := c.request(ctx, http.MethodGet, agentPath(agentID)+"/checkpoints/"+url.PathEscape(checkpointID), nil, &out)
	return out, err
}
func (c *Client) Undo(ctx context.Context, agentID string) (Checkpoint, error) {
	var out Checkpoint
	err := c.request(ctx, http.MethodPost, agentPath(agentID)+"/undo", nil, &out)
	return out, err
}
func (c *Client) Redo(ctx context.Context, agentID string) (Checkpoint, error) {
	var out Checkpoint
	err := c.request(ctx, http.MethodPost, agentPath(agentID)+"/redo", nil, &out)
	return out, err
}

func readDotEnv() map[string]string {
	values := make(map[string]string)
	data, err := os.ReadFile(".env")
	if err != nil {
		return values
	}
	for _, line := range strings.Split(string(data), "\n") {
		line = strings.TrimSpace(line)
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		key, value, ok := strings.Cut(line, "=")
		if !ok {
			continue
		}
		key = strings.TrimSpace(strings.TrimPrefix(strings.TrimSpace(key), "export "))
		value = strings.TrimSpace(value)
		if len(value) >= 2 && ((value[0] == '"' && value[len(value)-1] == '"') || (value[0] == '\'' && value[len(value)-1] == '\'')) {
			value = value[1 : len(value)-1]
		}
		if key != "" {
			values[key] = value
		}
	}
	return values
}
