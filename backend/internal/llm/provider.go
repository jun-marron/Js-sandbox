package llm

import (
	"context"
)

type Message struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

type Context struct {
	Route            string      `json:"route"`
	UITitle          string      `json:"ui_title"`
	Entity           interface{} `json:"entity"`
	AvailableActions []string    `json:"available_actions"`
}

type Action struct {
	Type        string      `json:"type"`
	Description string      `json:"description"`
	Payload     interface{} `json:"payload"`
}

type AgentResponse struct {
	AssistantMessage string   `json:"assistant_message"`
	ProposedActions  []Action `json:"proposed_actions"`
}

type Provider interface {
	GenerateResponse(ctx context.Context, messages []Message, pageContext Context) (*AgentResponse, error)
}
