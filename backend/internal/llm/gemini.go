package llm

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"time"
)

type GeminiProvider struct {
	APIKey string
	Model  string
}

func NewGeminiProvider(apiKey, model string) *GeminiProvider {
	if model == "" {
		model = "gemini-1.5-flash"
	}
	return &GeminiProvider{
		APIKey: apiKey,
		Model:  model,
	}
}

// Gemini API Request/Response Types
type geminiContent struct {
	Role  string       `json:"role"`
	Parts []geminiPart `json:"parts"`
}

type geminiPart struct {
	Text string `json:"text"`
}

type geminiRequest struct {
	Contents          []geminiContent        `json:"contents"`
	SystemInstruction *geminiContent         `json:"system_instruction,omitempty"`
	GenerationConfig  map[string]interface{} `json:"generation_config,omitempty"`
}

type geminiResponse struct {
	Candidates []struct {
		Content struct {
			Parts []struct {
				Text string `json:"text"`
			} `json:"parts"`
		} `json:"content"`
	} `json:"candidates"`
}

func (p *GeminiProvider) GenerateResponse(ctx context.Context, messages []Message, pageContext Context) (*AgentResponse, error) {
	url := fmt.Sprintf("https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s", p.Model, p.APIKey)

	systemPrompt := fmt.Sprintf(`
You are an AI Assistant integrated into a Todo Application.
Your goal is to help the user manage tasks by proposing specific ACTIONS based on their request and the current screen context.

CURRENT CONTEXT:
- Route: %s
- Page Title: %s
- Available Actions: %v

RESPONSE FORMAT:
You must return a strictly valid JSON object. Do not include markdown formatting (like `+"```json"+`).
The JSON object must match this schema:
{
  "assistant_message": "A polite, helpful message to the user (Japanese)",
  "proposed_actions": [
    {
      "type": "ActionType (must be one of Available Actions)",
      "description": "Short description of what this action does",
      "payload": { ... specific fields for the action ... }
    }
  ]
}

PAYLOAD SCHEMAS:
- create_task: { "title": "string", "status": "string (未着手/進行中/完了/保留)", "description": "markdown string" }
- update_task: { "title"?: "string", "status"?: "string", "description"?: "string" }
- navigate: { "path": "string" }
- summarize_page: {} 

If the user's request is unclear or off-topic, return an empty "proposed_actions" list.
`, pageContext.Route, pageContext.UITitle, pageContext.AvailableActions)

	geminiContents := []geminiContent{}
	for _, m := range messages {
		role := "user"
		if m.Role == "assistant" {
			role = "model"
		}
		geminiContents = append(geminiContents, geminiContent{
			Role:  role,
			Parts: []geminiPart{{Text: m.Content}},
		})
	}

	reqBody := geminiRequest{
		Contents: geminiContents,
		SystemInstruction: &geminiContent{
			Role:  "user", // System instructions are passed as 'user' or dedicated field depending on API version, v1beta allows system_instruction
			Parts: []geminiPart{{Text: systemPrompt}},
		},
		GenerationConfig: map[string]interface{}{
			"response_mime_type": "application/json",
		},
	}

	jsonBody, err := json.Marshal(reqBody)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal request: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, "POST", url, bytes.NewBuffer(jsonBody))
	if err != nil {
		return nil, fmt.Errorf("failed to create request: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")

	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("gemini api call failed: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		bodyBytes, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("gemini api error (status %d): %s", resp.StatusCode, string(bodyBytes))
	}

	var geminiResp geminiResponse
	if err := json.NewDecoder(resp.Body).Decode(&geminiResp); err != nil {
		return nil, fmt.Errorf("failed to decode response: %w", err)
	}

	if len(geminiResp.Candidates) == 0 || len(geminiResp.Candidates[0].Content.Parts) == 0 {
		return nil, fmt.Errorf("empty response from gemini")
	}

	rawJSON := geminiResp.Candidates[0].Content.Parts[0].Text

	// Clean up potential markdown formatting just in case
	// rawJSON = strings.TrimPrefix(rawJSON, "```json")
	// rawJSON = strings.TrimSuffix(rawJSON, "```")

	var agentResp AgentResponse
	if err := json.Unmarshal([]byte(rawJSON), &agentResp); err != nil {
		log.Printf("Failed to unmarshal JSON from LLM: %s", rawJSON)
		// Fallback for parsing error
		return &AgentResponse{
			AssistantMessage: "申し訳ありません、AIの応答を処理できませんでした。",
			ProposedActions:  []Action{},
		}, nil
	}

	return &agentResp, nil
}
