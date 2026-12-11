package hronika

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"os"
	"regexp"
	"testing"
)

func TestMethods(t *testing.T) {
	ctx := context.Background()
	cases := []struct {
		name, method, path, response string
		call                         func(*Client) error
	}{
		{"create", "POST", "/checkpoints/projects", `{"id":"p","name":"demo"}`, func(c *Client) error {
			v, e := c.CreateProject(ctx, "demo")
			if v.ID != "p" {
				t.Error(v)
			}
			return e
		}},
		{"projects", "GET", "/checkpoints/projects", `[{"id":"p"}]`, func(c *Client) error {
			v, e := c.ListProjects(ctx)
			if len(v) != 1 {
				t.Error(v)
			}
			return e
		}},
		{"agents", "GET", "/checkpoints/projects/p%2Fx/agents", `[{"id":"a","numberOfCheckpoints":2}]`, func(c *Client) error {
			v, e := c.ListAgents(ctx, "p/x")
			if len(v) != 1 || v[0].NumberOfCheckpoints != 2 {
				t.Error(v)
			}
			return e
		}},
		{"agent", "GET", "/checkpoints/agents/a%2Fx", `{"id":"a","checkpoints":[{"id":"cp"}]}`, func(c *Client) error {
			v, e := c.GetAgent(ctx, "a/x")
			if len(v.Checkpoints) != 1 {
				t.Error(v)
			}
			return e
		}},
		{"delete", "DELETE", "/checkpoints/agents/a%2Fx", `{"deleted":true}`, func(c *Client) error {
			v, e := c.DeleteAgent(ctx, "a/x")
			if !v.Deleted {
				t.Error(v)
			}
			return e
		}},
		{"current", "GET", "/checkpoints/agents/a%2Fx/checkpoints/current", `{"id":"cp"}`, func(c *Client) error {
			v, e := c.Current(ctx, "a/x")
			if v.ID != "cp" {
				t.Error(v)
			}
			return e
		}},
		{"get", "GET", "/checkpoints/agents/a%2Fx/checkpoints/c%3F%23%25", `{"id":"cp"}`, func(c *Client) error {
			v, e := c.Get(ctx, "a/x", "c?#%")
			if v.ID != "cp" {
				t.Error(v)
			}
			return e
		}},
		{"undo", "POST", "/checkpoints/agents/a%2Fx/undo", `{"id":"cp"}`, func(c *Client) error { _, e := c.Undo(ctx, "a/x"); return e }},
		{"redo", "POST", "/checkpoints/agents/a%2Fx/redo", `{"id":"cp"}`, func(c *Client) error { _, e := c.Redo(ctx, "a/x"); return e }},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				if r.Method != tc.method || r.URL.EscapedPath() != tc.path {
					t.Errorf("got %s %s", r.Method, r.URL.EscapedPath())
				}
				if r.Header.Get("x-api-key") != "key" || r.Header.Get("Accept") != "application/json" || r.Header.Get("Content-Type") != "application/json" {
					t.Error("missing headers")
				}
				if tc.name == "create" {
					var body map[string]string
					if json.NewDecoder(r.Body).Decode(&body) != nil || body["name"] != "demo" {
						t.Error(body)
					}
				}
				w.Write([]byte(tc.response))
			}))
			defer s.Close()
			c, e := New(Options{APIKey: "key", ProjectID: "p", Endpoint: s.URL + "/", HTTPClient: s.Client()})
			if e != nil {
				t.Fatal(e)
			}
			if e = tc.call(c); e != nil {
				t.Fatal(e)
			}
		})
	}
}

func TestSave(t *testing.T) {
	for _, typ := range []CheckpointType{InferenceRequest, ToolCallRequest, InferenceResult, ToolCallResult} {
		t.Run(string(typ), func(t *testing.T) {
			for _, id := range []string{"", "custom"} {
				s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
					var body map[string]any
					if e := json.NewDecoder(r.Body).Decode(&body); e != nil {
						t.Error(e)
					}
					if r.Method != "POST" || r.URL.Path != "/checkpoints/agents/a/checkpoints" || body["projectId"] != "p" || body["type"] != string(typ) {
						t.Error(body, r.URL)
					}
					if _, ok := body["agentId"]; ok {
						t.Error("agentId in body")
					}
					if id != "" {
						if body["id"] != id {
							t.Error(body)
						}
					} else if !regexp.MustCompile(`^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`).MatchString(body["id"].(string)) {
						t.Error(body)
					}
					field := "parameters"
					if typ == InferenceResult || typ == ToolCallResult {
						field = "result"
					}
					if body[field].(map[string]any)["value"] != "hello" {
						t.Error(body)
					}
					json.NewEncoder(w).Encode(body)
				}))
				c, _ := New(Options{APIKey: "key", ProjectID: "p", Endpoint: s.URL})
				input := CheckpointInput{ID: id, AgentID: "a", Type: typ}
				if typ == InferenceRequest || typ == ToolCallRequest {
					input.Parameters = map[string]any{"value": "hello"}
				} else {
					input.Result = map[string]any{"value": "hello"}
				}
				if _, e := c.Save(context.Background(), input); e != nil {
					t.Error(e)
				}
				s.Close()
			}
		})
	}
}

func TestErrors(t *testing.T) {
	for _, body := range []string{`{"error":"denied"}`, "upstream unavailable", ""} {
		s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(403); w.Write([]byte(body)) }))
		c, _ := New(Options{APIKey: "key", ProjectID: "p", Endpoint: s.URL})
		_, err := c.ListProjects(context.Background())
		var apiErr *APIError
		if !errors.As(err, &apiErr) || apiErr.Status != 403 {
			t.Fatal(err)
		}
		if body == `{"error":"denied"}` && apiErr.Error() != "denied" {
			t.Error(apiErr)
		}
		ctx, cancel := context.WithCancel(context.Background())
		cancel()
		if _, err = c.ListProjects(ctx); !errors.Is(err, context.Canceled) {
			t.Error(err)
		}
		s.Close()
	}
	s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { w.Write([]byte("invalid json")) }))
	defer s.Close()
	c, _ := New(Options{APIKey: "key", ProjectID: "p", Endpoint: s.URL})
	if _, err := c.ListProjects(context.Background()); err == nil {
		t.Error("expected decode error")
	}
	if _, err := c.Save(context.Background(), CheckpointInput{AgentID: "a", Type: InferenceRequest, Parameters: make(chan int)}); err == nil {
		t.Error("expected encoding error")
	}
}

func TestSaveValidation(t *testing.T) {
	s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		t.Error("invalid checkpoint reached server")
	}))
	defer s.Close()
	c, err := New(Options{APIKey: "key", ProjectID: "p", Endpoint: s.URL})
	if err != nil {
		t.Fatal(err)
	}
	for _, input := range []CheckpointInput{
		{Type: InferenceRequest},
		{AgentID: "  ", Type: InferenceRequest},
		{AgentID: "a"},
		{AgentID: "a", Type: "unknown"},
		{AgentID: "a", Type: InferenceRequest, Result: false},
		{AgentID: "a", Type: ToolCallRequest, Result: 0},
		{AgentID: "a", Type: InferenceResult, Parameters: ""},
		{AgentID: "a", Type: ToolCallResult, Parameters: map[string]any{}},
	} {
		if _, err := c.Save(context.Background(), input); err == nil {
			t.Errorf("accepted invalid checkpoint: %+v", input)
		}
	}
}

func TestSaveJSONValues(t *testing.T) {
	// False, zero, and empty strings must survive omitempty on interface fields.
	for _, value := range []any{false, float64(0), "", []any{}, map[string]any{}} {
		for _, typ := range []CheckpointType{InferenceRequest, InferenceResult} {
			s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				var body map[string]json.RawMessage
				if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
					t.Error(err)
				}
				field := "parameters"
				if typ == InferenceResult {
					field = "result"
				}
				want, _ := json.Marshal(value)
				if string(body[field]) != string(want) {
					t.Errorf("%s: got %s, want %s", field, body[field], want)
				}
				w.Write([]byte(`{"id":"cp"}`))
			}))
			c, err := New(Options{APIKey: "key", ProjectID: "p", Endpoint: s.URL})
			if err != nil {
				t.Fatal(err)
			}
			input := CheckpointInput{AgentID: "a", Type: typ}
			if typ == InferenceRequest {
				input.Parameters = value
			} else {
				input.Result = value
			}
			if _, err := c.Save(context.Background(), input); err != nil {
				t.Error(err)
			}
			s.Close()
		}
	}
}

func TestConfiguration(t *testing.T) {
	dir := t.TempDir()
	old, err := os.Getwd()
	if err != nil {
		t.Fatal(err)
	}
	if err = os.Chdir(dir); err != nil {
		t.Fatal(err)
	}
	defer os.Chdir(old)
	for _, key := range []string{"HRONIKA_API_KEY", "HRONIKA_PROJECT_ID", "HRONIKA_API"} {
		t.Setenv(key, "")
	}
	if _, err = New(Options{}); err == nil {
		t.Fatal("expected missing key")
	}
	if _, err = New(Options{APIKey: "key"}); err == nil {
		t.Fatal("expected missing project")
	}
	if err = os.WriteFile(".env", []byte("# config\nexport HRONIKA_API_KEY='file-key'\nHRONIKA_PROJECT_ID=\"file-project\"\nHRONIKA_API=https://example.com/\n"), 0600); err != nil {
		t.Fatal(err)
	}
	c, err := New(Options{})
	if err != nil {
		t.Fatal(err)
	}
	if c.apiKey != "file-key" || c.projectID != "file-project" || c.endpoint != "https://example.com" {
		t.Fatal(c)
	}
	t.Setenv("HRONIKA_API_KEY", "env-key")
	c, _ = New(Options{})
	if c.apiKey != "env-key" {
		t.Fatal("environment precedence")
	}
	c, _ = New(Options{APIKey: "option-key"})
	if c.apiKey != "option-key" {
		t.Fatal("option precedence")
	}
	if _, err = New(Options{Endpoint: "://bad"}); err == nil {
		t.Fatal("expected invalid endpoint")
	}
}
